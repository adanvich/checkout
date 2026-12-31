const Stripe = require('stripe');

function limparMeta(v, max) {
  return String(v || '').replace(/[\r\n]+/g, ' ').trim().slice(0, max || 100);
}

// Limite de cada unidade, que a Stripe aceita (no máximo 1 ano)
const LIMITES = { day: 365, week: 52, month: 12, year: 1 };

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ erro: 'Método não permitido' });
  }

  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const { valor, unidade, intervalo, extrato, ip, local, dispositivo, cep, bin, banco, bancoLogo } = req.body;

    const centavos = Math.round(Number(valor) * 100);
    if (!centavos || centavos < 50) {
      return res.status(400).json({ erro: 'Valor mínimo é R$ 0,50' });
    }
    if (!LIMITES[unidade]) {
      return res.status(400).json({ erro: 'Unidade inválida' });
    }
    const n = Math.floor(Number(intervalo));
    if (!n || n < 1 || n > LIMITES[unidade]) {
      return res.status(400).json({ erro: 'Intervalo inválido. O máximo para essa unidade é ' + LIMITES[unidade] });
    }

    // Confere a conta antes de criar qualquer coisa
    try {
      const conta = await stripe.accounts.retrieve();
      const rq = conta.requirements || {};
      const razao = rq.disabled_reason || '';
      const restrita = (razao && razao.indexOf('requirements') !== 0) || conta.charges_enabled === false;
      if (restrita) {
        return res.status(403).json({ erro: 'conta_restrita' });
      }
    } catch (e) {}

    const meta = {
      tipo: 'assinatura',
      ip: limparMeta(ip, 60),
      local: limparMeta(local, 120),
      dispositivo: limparMeta(dispositivo, 120),
      cep: limparMeta(String(cep || '').replace(/\D/g, ''), 8),
      bin: limparMeta(String(bin || '').replace(/\D/g, ''), 6),
      banco: limparMeta(banco, 150),
      banco_logo: limparMeta(bancoLogo, 300),
    };

    const cliente = await stripe.customers.create({ description: 'Assinante da página de pagamento', metadata: meta });

    // Produto e preço criados na hora, com a recorrência que o cliente escolheu
    const preco = await stripe.prices.create({
      currency: 'brl',
      unit_amount: centavos,
      recurring: { interval: unidade, interval_count: n },
      product_data: { name: 'Assinatura' },
    });

    const dados = {
      customer: cliente.id,
      items: [{ price: preco.id }],
      payment_behavior: 'default_incomplete',
      payment_settings: { save_default_payment_method: 'on_subscription' },
      expand: ['latest_invoice.payment_intent'],
      metadata: meta,
    };

    const assinatura = await stripe.subscriptions.create(dados);
    const pi = assinatura.latest_invoice && assinatura.latest_invoice.payment_intent;
    if (!pi || !pi.client_secret) {
      return res.status(500).json({ erro: 'Não foi possível iniciar a assinatura' });
    }

    // Texto do extrato (só letras e números, até 15 caracteres)
    if (extrato) {
      const limpo = String(extrato)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9 ]/g, '')
        .trim()
        .slice(0, 15);
      if (limpo.length > 0 && /[a-zA-Z]/.test(limpo)) {
        try {
          await stripe.paymentIntents.update(pi.id, { statement_descriptor_suffix: limpo.toUpperCase() });
        } catch (e) {}
      }
    }

    res.status(200).json({ clientSecret: pi.client_secret, assinaturaId: assinatura.id });
  } catch (e) {
    res.status(500).json({ erro: e.message });
  }
};
