const Stripe = require('stripe');

function limparMeta(v, max) {
  return String(v || '').replace(/[\r\n]+/g, ' ').trim().slice(0, max || 100);
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ erro: 'Método não permitido' });
  }

  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const { valor, metodo, extrato, preautorizar, pedir3ds, ip, local, dispositivo, cep, bin, banco, bancoLogo, assinar, intervalo, unidade, repetir, valorRepetir } = req.body;

    // valor chega em reais, a Stripe quer centavos
    const centavos = Math.round(Number(valor) * 100);

    if (!centavos || centavos < 50) {
      return res.status(400).json({ erro: 'Valor mínimo é R$ 0,50' });
    }
    if (!['card', 'pix'].includes(metodo)) {
      return res.status(400).json({ erro: 'Método inválido' });
    }

    // Confere a conta antes de criar qualquer pagamento
    try {
      const conta = await stripe.accounts.retrieve();
      const rq = conta.requirements || {};
      const razao = rq.disabled_reason || '';
      const restrita = (razao && razao.indexOf('requirements') !== 0) || conta.charges_enabled === false;
      if (restrita) {
        return res.status(403).json({ erro: 'conta_restrita' });
      }
    } catch (e) {}

    const dados = {
      amount: centavos,
      currency: 'brl',
      payment_method_types: [metodo],
      metadata: {
        ip: limparMeta(ip, 60),
        local: limparMeta(local, 120),
        dispositivo: limparMeta(dispositivo, 120),
        cep: limparMeta(String(cep || '').replace(/\D/g, ''), 8),
        bin: limparMeta(String(bin || '').replace(/\D/g, ''), 6),
        banco: limparMeta(banco, 150),
        banco_logo: limparMeta(bancoLogo, 300),
      },
    };

    if (metodo === 'pix') {
      dados.payment_method_options = {
        pix: { expires_after_seconds: 3600 },
      };
    }

    // Texto do extrato (só vale para cartão).
    // O prefixo DL fica configurado na conta Stripe.
    // Aqui limpamos o texto do cliente: só letras, números e espaço, até 15 caracteres.
    if (metodo === 'card' && extrato) {
      const limpo = String(extrato)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9 ]/g, '')
        .trim()
        .slice(0, 15);
      if (limpo.length > 0 && /[a-zA-Z]/.test(limpo)) {
        dados.statement_descriptor_suffix = limpo.toUpperCase();
      }
    }

    // Pré-autorização: só cartão. Segura o valor e você captura depois pelo painel.
    if (metodo === 'card' && preautorizar === true) {
      dados.capture_method = 'manual';
    }

    // 3DS: só cartão. 'any' pede autenticação sempre que o banco aceitar.
    if (metodo === 'card' && pedir3ds === true) {
      dados.payment_method_options = {
        card: { request_three_d_secure: 'any' },
      };
    }

    // Cartão: guarda num cliente da Stripe, para poder cobrar de novo (botão Pagar novamente)
    if (metodo === 'card') {
      const cliente = await stripe.customers.create({ description: 'Cliente da página de pagamento' });
      dados.customer = cliente.id;
      dados.setup_future_usage = 'off_session';
    }

    // Assinatura: só cartão. Cria a assinatura e devolve o segredo da primeira cobrança.
    if (metodo === 'card' && assinar === true) {
      const unidades = ['day', 'week', 'month', 'year'];
      const n = Math.round(Number(intervalo));
      if (!unidades.includes(unidade) || !n || n < 1 || n > 365) {
        return res.status(400).json({ erro: 'Recorrência inválida' });
      }
      const config = { save_default_payment_method: 'on_subscription' };
      if (pedir3ds === true) {
        config.payment_method_options = { card: { request_three_d_secure: 'any' } };
      }
      const assinatura = await stripe.subscriptions.create({
        customer: dados.customer,
        items: [{
          price_data: {
            currency: 'brl',
            unit_amount: centavos,
            recurring: { interval: unidade, interval_count: n },
            product_data: { name: 'Assinatura' },
          },
        }],
        payment_behavior: 'default_incomplete',
        payment_settings: config,
        metadata: dados.metadata,
        expand: ['latest_invoice'],
      });
      const fatura = assinatura.latest_invoice;
      let segredo = '';
      if (fatura.payment_intent) {
        const pi = await stripe.paymentIntents.retrieve(fatura.payment_intent);
        segredo = pi.client_secret;
      } else {
        const f2 = await stripe.invoices.retrieve(fatura.id, { expand: ['confirmation_secret'] });
        segredo = f2.confirmation_secret.client_secret;
      }
      await stripe.paymentIntents.update(segredo.split('_secret')[0], { metadata: dados.metadata });
      return res.status(200).json({ clientSecret: segredo });
    }

    const pagamento = await stripe.paymentIntents.create(dados);
    res.status(200).json({ clientSecret: pagamento.client_secret });
  } catch (e) {
    res.status(500).json({ erro: e.message });
  }
};
