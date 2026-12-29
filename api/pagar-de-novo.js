const Stripe = require('stripe');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ erro: 'Método não permitido' });
  try {
    const { clientSecret, autorizo } = req.body || {};
    if (autorizo !== true) return res.status(400).json({ erro: 'Falta a autorização do pagamento' });

    const id = String(clientSecret || '').split('_secret')[0];
    if (!/^pi_[A-Za-z0-9]+$/.test(id)) return res.status(400).json({ erro: 'Pagamento inválido' });

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const antigo = await stripe.paymentIntents.retrieve(id);
    if (antigo.client_secret !== clientSecret) return res.status(403).json({ erro: 'Pagamento inválido' });
    if (!antigo.customer || !antigo.payment_method) return res.status(400).json({ erro: 'Este cartão não ficou salvo' });

    const dados = {
      amount: antigo.amount,
      currency: antigo.currency,
      customer: antigo.customer,
      payment_method: antigo.payment_method,
      payment_method_types: ['card'],
      capture_method: antigo.capture_method,
      // cobrança do titular já autorizado: o banco quase sempre dispensa o 3DS
      off_session: true,
      confirm: true,
    };
    if (antigo.statement_descriptor_suffix) dados.statement_descriptor_suffix = antigo.statement_descriptor_suffix;

    try {
      const novo = await stripe.paymentIntents.create(dados);
      return res.status(200).json({ id: novo.id, status: novo.status, clientSecret: novo.client_secret });
    } catch (e) {
      const raw = e.raw || {};
      const pi = raw.payment_intent || null;
      // o banco exigiu 3DS: devolve o pagamento para o navegador abrir a tela de autenticação
      if ((e.code === 'authentication_required' || raw.code === 'authentication_required') && pi) {
        const pm = (pi.last_payment_error && pi.last_payment_error.payment_method && pi.last_payment_error.payment_method.id) || antigo.payment_method;
        return res.status(200).json({ id: pi.id, status: 'precisa_autenticar', clientSecret: pi.client_secret, paymentMethod: pm });
      }
      return res.status(402).json({ erro: e.message, id: pi ? pi.id : null });
    }
  } catch (e) {
    res.status(500).json({ erro: e.message });
  }
};
