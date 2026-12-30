const Stripe = require('stripe');

module.exports = async (req, res) => {
  try {
    const id = String((req.query && req.query.id) || '');
    if (!/^pi_[A-Za-z0-9]+$/.test(id)) {
      return res.status(400).json({ erro: 'Id inválido' });
    }

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const pagamento = await stripe.paymentIntents.retrieve(id, { expand: ['latest_charge'] });
    const cobranca = pagamento.latest_charge;
    const saida = cobranca && cobranca.outcome ? cobranca.outcome : null;

    res.setHeader('Cache-Control', 'no-store');
    if (!saida || !saida.risk_level) {
      return res.status(200).json({ nivel: null });
    }

    const detalhes = (cobranca.payment_method_details && cobranca.payment_method_details.card) || {};
    const checks = detalhes.checks || {};
    const carteira = detalhes.wallet && detalhes.wallet.type ? detalhes.wallet.type : null;
    const endereco = (cobranca.billing_details && cobranca.billing_details.address) || {};

    res.status(200).json({
      nivel: saida.risk_level,
      score: typeof saida.risk_score === 'number' ? saida.risk_score : null,
      cep: checks.address_postal_code_check || null,
      cepInformado: endereco.postal_code || null,
      final: detalhes.last4 || null,
      bandeira: detalhes.brand || null,
      carteira: carteira,
    });
  } catch (e) {
    res.status(500).json({ erro: 'Erro ao consultar o risco' });
  }
};
