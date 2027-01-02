const Stripe = require('stripe');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ erro: 'Método não permitido' });
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const piId = String(body.pagamento || '').split('_secret')[0];
    if (!/^pi_/.test(piId)) return res.status(400).json({ erro: 'Pagamento inválido' });
    const espera = Math.min(Math.max(Number(body.espera) || 60, 5), 60);
    const centavos = Math.round(Number(body.valor) * 100);
    if (!centavos || centavos < 50) return res.status(400).json({ erro: 'Valor mínimo é R$ 0,50' });

    const original = await stripe.paymentIntents.retrieve(piId);
    if (original.status !== 'succeeded' && original.status !== 'requires_capture') {
      return res.status(400).json({ erro: 'A primeira cobrança não foi aprovada' });
    }
    if (original.metadata && original.metadata.repeticao_feita === '1') {
      return res.status(400).json({ erro: 'A repetição já foi feita' });
    }
    if (!original.customer || !original.payment_method) {
      return res.status(400).json({ erro: 'Cartão não foi guardado' });
    }
    await stripe.paymentIntents.update(piId, { metadata: Object.assign({}, original.metadata, { repeticao_feita: '1' }) });

    await new Promise(function (ok) { setTimeout(ok, espera * 1000); });

    const novoPi = await stripe.paymentIntents.create({
      amount: centavos,
      currency: 'brl',
      customer: original.customer,
      payment_method: original.payment_method,
      payment_method_types: ['card'],
      off_session: true,
      confirm: true,
      metadata: Object.assign({}, original.metadata, { repeticao_de: piId }),
      statement_descriptor_suffix: original.statement_descriptor_suffix || undefined
    });
    return res.status(200).json({ status: novoPi.status, id: novoPi.id });
  } catch (e) {
    return res.status(500).json({ erro: e.message });
  }
};

module.exports.config = { maxDuration: 70 };
