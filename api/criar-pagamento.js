const Stripe = require('stripe');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ erro: 'Método não permitido' });
  }

  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const { valor, metodo } = req.body;

    // valor chega em reais, a Stripe quer centavos
    const centavos = Math.round(Number(valor) * 100);

    if (!centavos || centavos < 50) {
      return res.status(400).json({ erro: 'Valor mínimo é R$ 0,50' });
    }
    if (!['card', 'pix'].includes(metodo)) {
      return res.status(400).json({ erro: 'Método inválido' });
    }

    const dados = {
      amount: centavos,
      currency: 'brl',
      payment_method_types: [metodo],
    };

    if (metodo === 'pix') {
      dados.payment_method_options = {
        pix: { expires_after_seconds: 3600 },
      };
    }

    const pagamento = await stripe.paymentIntents.create(dados);
    res.status(200).json({ clientSecret: pagamento.client_secret });
  } catch (e) {
    res.status(500).json({ erro: e.message });
  }
};
