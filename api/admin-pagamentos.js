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
      let todos = [];
      let depois;
      while (true) {
        const pedido = { limit: 100, expand: ['data.latest_charge', 'data.latest_charge.dispute', 'data.payment_method'] };
        if (depois) pedido.starting_after = depois;
        const pagina = await stripe.paymentIntents.list(pedido);
        todos = todos.concat(pagina.data);
