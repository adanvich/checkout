const crypto = require('crypto');
const Stripe = require('stripe');
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

function tokenValido(token) {
  try {
    const partes = String(token || '').split('.');
    if (partes.length !== 2) return false;
    if (Number(partes[0]) < Date.now()) return false;
    const esperado = crypto.createHmac('sha256', process.env.ADMIN_SEGREDO).update(partes[0]).digest('hex');
    const a = Buffer.from(partes[1]);
    const b = Buffer.from(esperado);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch (e) { return false; }
}

module.exports = async function (req, res) {
  const token = String(req.headers.authorization || '').replace('Bearer ', '');
  if (!tokenValido(token)) return res.status(401).json({ erro: 'Sessão inválida ou expirada' });
  try {
    if (req.method === 'GET') {
      const lista = await stripe.paymentIntents.list({ limit: 40, expand: ['data.latest_charge'] });
      const itens = lista.data.map(function (p) {
        const c = p.latest_charge || {};
        const det = c.payment_method_details || {};
        const cartao = det.card || {};
        const meta = p.metadata || {};
        const checks = cartao.checks || {};
        return {
          id: p.id,
          valor: p.amount / 100,
          status: p.status,
          criado: p.created * 1000,
          forma: det.type || (p.payment_method_types || [])[0] || '',
          bandeira: cartao.brand || '',
          final: cartao.last4 || '',
          carteira: (cartao.wallet && cartao.wallet.type) || '',
          cepChecado: checks.address_postal_code_check || '',
          reembolsado: c.amount_refunded ? c.amount_refunded / 100 : 0,
          motivo: c.failure_message || '',
          ip: meta.ip || '',
          local: meta.local || '',
          cep: meta.cep || '',
          bin: meta.bin || ''
        };
      });
      return res.status(200).json({ itens: itens });
    }
    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      if (!body.id) return res.status(400).json({ erro: 'Falta o id do pagamento' });
      const dados = { payment_intent: body.id };
      if (body.valor) dados.amount = Math.round(Number(body.valor) * 100);
      const reembolso = await stripe.refunds.create(dados);
      return res.status(200).json({ status: reembolso.status });
    }
    res.status(405).json({ erro: 'Método não permitido' });
  } catch (e) {
    res.status(500).json({ erro: e.message });
  }
};
