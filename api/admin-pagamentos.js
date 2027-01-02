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
        if (!pagina.has_more || !pagina.data.length) break;
        depois = pagina.data[pagina.data.length - 1].id;
      }
      const itens = await Promise.all(todos.map(async function (p) {
        const c = p.latest_charge || {};
        const pm = (p.payment_method && typeof p.payment_method === 'object') ? p.payment_method : {};
        const det = c.payment_method_details || {};
        const cartao = det.card || pm.card || {};
        const meta = p.metadata || {};
        const checks = cartao.checks || {};
        const ultimoErro = p.last_payment_error || {};
        const disp = (c.dispute && typeof c.dispute === 'object') ? c.dispute : null;
        let reembolsos = [];
        if (c.amount_refunded && c.id) {
          try {
            const rl = await stripe.refunds.list({ charge: c.id, limit: 20 });
            reembolsos = rl.data.map(function (r) {
              return {
                id: r.id,
                valor: r.amount / 100,
                status: r.status,
                criado: r.created * 1000,
                arn: r.destination_details && r.destination_details.card ? (r.destination_details.card.reference || '') : '',
                tipoArn: r.destination_details && r.destination_details.card ? (r.destination_details.card.reference_type || '') : '',
                motivoFalha: r.failure_reason || ''
              };
            });
          } catch (e) {}
        }
        return {
          id: p.id,
          valor: p.amount / 100,
          status: p.status,
          criado: p.created * 1000,
          forma: det.type || pm.type || (p.payment_method_types || [])[0] || '',
          bandeira: cartao.brand || '',
          final: cartao.last4 || '',
          carteira: (cartao.wallet && cartao.wallet.type) || '',
          tresDs: !!(cartao.three_d_secure && cartao.three_d_secure.result === 'authenticated'),
          cepChecado: checks.address_postal_code_check || '',
          reembolsado: c.amount_refunded ? c.amount_refunded / 100 : 0,
          reembolsos: reembolsos,
          disputa: disp ? { id: disp.id, status: disp.status, motivo: disp.reason || '' } : null,
          motivo: c.failure_message || ultimoErro.message || '',
          recusado: c.status === 'failed' || !!c.failure_code,
          ip: meta.ip || '',
          local: meta.local || '',
          dispositivo: meta.dispositivo || '',
          cep: meta.cep || '',
          nomeCliente: (c.billing_details && c.billing_details.name) || '',
          emailCliente: (c.billing_details && c.billing_details.email) || '',
          bin: meta.bin || '',
          banco: meta.banco || '',
          bancoLogo: meta.banco_logo || '',
          risco: (c.outcome && c.outcome.risk_score != null) ? c.outcome.risk_score : null,
          nivelRisco: (c.outcome && c.outcome.risk_level) || '',
          reservado: p.capture_method === 'manual',
          assinatura: !!(p.invoice || meta.tipo === 'assinatura'),
          assinaturaId: meta.assinatura_id || ''
        };
      }));
      // Assinaturas: todas, inclusive as incompletas
      let assinaturas = []; let assinaturasErro = '';
      try {
        let depoisAs;
        for (let i = 0; i < 5; i++) {
          const pedidoAs = { limit: 100, status: 'all', expand: ['data.customer', 'data.default_payment_method', 'data.latest_invoice'] };
          if (depoisAs) pedidoAs.starting_after = depoisAs;
          const pgAs = await stripe.subscriptions.list(pedidoAs);
          assinaturas = assinaturas.concat(pgAs.data.map(function (a) {
            const it = (a.items && a.items.data && a.items.data[0]) || {};
            const pr = it.price || {};
            const rec = pr.recurring || {};
            const cli = (a.customer && typeof a.customer === 'object') ? a.customer : {};
            const pmA = (a.default_payment_method && typeof a.default_payment_method === 'object') ? a.default_payment_method : null;
            const fat = (a.latest_invoice && typeof a.latest_invoice === 'object') ? a.latest_invoice : {};
            return {
              id: a.id,
              status: a.status,
              valor: (pr.unit_amount || 0) / 100,
              unidade: rec.interval || '',
              intervalo: rec.interval_count || 1,
              criado: a.created * 1000,
              proxima: a.current_period_end ? a.current_period_end * 1000 : (it.current_period_end ? it.current_period_end * 1000 : null),
              clienteId: cli.id || (typeof a.customer === 'string' ? a.customer : ''),
              clienteNome: cli.name || '',
              clienteEmail: cli.email || '',
              temCartao: !!pmA || !!(cli.invoice_settings && cli.invoice_settings.default_payment_method),
              final: pmA && pmA.card ? pmA.card.last4 : '',
              bandeira: pmA && pmA.card ? pmA.card.brand : '',
              pmId: pmA ? pmA.id : ((cli.invoice_settings && cli.invoice_settings.default_payment_method) || ''),
              faturaId: fat.id || '',
              faturaStatus: fat.status || '',
              ip: (a.metadata && a.metadata.ip) || '',
              local: (a.metadata && a.metadata.local) || '',
              dispositivo: (a.metadata && a.metadata.dispositivo) || ''
              };
          }));
          if (!pgAs.has_more || !pgAs.data.length) break;
          depoisAs = pgAs.data[pgAs.data.length - 1].id;
        }
      } catch (e) { assinaturasErro = e.message; }
            try {
        const ag = await stripe.subscriptionSchedules.list({ limit: 100, expand: ['data.customer'] });
        for (const s of ag.data) {
          if (s.status !== 'not_started') continue;
          const fase = (s.phases && s.phases[0]) || {};
          const it = (fase.items && fase.items[0]) || {};
          const idPreco = typeof it.price === 'string' ? it.price : (it.price && it.price.id);
          let pr = {};
          try { if (idPreco) pr = await stripe.prices.retrieve(idPreco); } catch (e) {}
          const rec = pr.recurring || {};
          const cli = (s.customer && typeof s.customer === 'object') ? s.customer : {};
          let pmId = fase.default_payment_method || (s.default_settings && s.default_settings.default_payment_method) || (cli.invoice_settings && cli.invoice_settings.default_payment_method) || '';
          if (pmId && typeof pmId === 'object') pmId = pmId.id;
          let pmA = null;
          try { if (pmId) pmA = await stripe.paymentMethods.retrieve(pmId); } catch (e) {}
          assinaturas.push({
            id: s.id,
            status: 'not_started',
            valor: (pr.unit_amount || 0) / 100,
            unidade: rec.interval || '',
            intervalo: rec.interval_count || 1,
            criado: s.created * 1000,
            proxima: fase.start_date ? fase.start_date * 1000 : null,
            clienteId: cli.id || (typeof s.customer === 'string' ? s.customer : ''),
            clienteNome: cli.name || '',
            clienteEmail: cli.email || '',
            temCartao: !!pmA,
            final: pmA && pmA.card ? pmA.card.last4 : '',
            bandeira: pmA && pmA.card ? pmA.card.brand : '',
            pmId: pmId || '',
            faturaId: '',
            faturaStatus: '',
            ip: (s.metadata && s.metadata.ip) || '',
            local: (s.metadata && s.metadata.local) || '',
            dispositivo: (s.metadata && s.metadata.dispositivo) || ''
          });
        }
      } catch (e) {}
      const saldo = { disponivel: 0, aReceber: 0, data: null, proximo: null, ultimo: null };
      try {
        const b = await stripe.balance.retrieve();
        const soma = function (lista) {
          const x = (lista || []).find(function (i) { return i.currency === 'brl'; }) || (lista || [])[0];
          return x ? x.amount / 100 : 0;
        };
        saldo.disponivel = soma(b.available);
        saldo.aReceber = soma(b.pending);
        const bt = await stripe.balanceTransactions.list({ limit: 100 });
        const datas = bt.data.filter(function (t) { return t.status === 'pending' && t.available_on; }).map(function (t) { return t.available_on; });
        if (datas.length) saldo.data = Math.min.apply(null, datas) * 1000;
      } catch (e) {}
      try {
        const pl = await stripe.payouts.list({ limit: 20, expand: ['data.destination'] });
        const futuros = pl.data.filter(function (x) { return x.status === 'pending' || x.status === 'in_transit'; });
        futuros.sort(function (a, b) { return a.arrival_date - b.arrival_date; });
        if (futuros.length) {
          const f = futuros[0];
          const d = (f.destination && typeof f.destination === 'object') ? f.destination : {};
          saldo.proximo = {
            id: f.id,
            valor: f.amount / 100,
            data: f.arrival_date * 1000,
            status: f.status,
            criado: f.created * 1000,
            metodo: f.method || '',
            automatico: !!f.automatic,
            destino: (d.bank_name || d.brand || '') + (d.last4 ? ' •••• ' + d.last4 : ''),
            descricao: f.description || '',
            motivoFalha: f.failure_message || ''
          };
        }
      } catch (e) {}
      try {
        const pagos = await stripe.payouts.list({ limit: 20 });
        const feitos = pagos.data.filter(function (x) { return x.status === 'paid'; });
        feitos.sort(function (a, b) { return b.arrival_date - a.arrival_date; });
        if (feitos.length) {
          const u = feitos[0];
          saldo.ultimo = { id: u.id, valor: u.amount / 100, data: u.arrival_date * 1000, status: u.status, criado: u.created * 1000, metodo: u.method || '', automatico: !!u.automatic, descricao: u.description || '', motivoFalha: u.failure_message || '' };
        }
      } catch (e) {}
      // Extratos: depósitos, tarifas e todas as transações do saldo
      const extrato = { depositos: [], tarifas: [], transacoes: [] };
      try {
        const nomeTipo = {
          charge: 'Cobrança',
          payment: 'Pagamento',
          refund: 'Reembolso',
          payment_refund: 'Reembolso',
          payment_failure_refund: 'Reembolso de falha',
          payout: 'Depósito na conta',
          payout_cancel: 'Depósito cancelado',
          payout_failure: 'Depósito que falhou',
          adjustment: 'Ajuste',
          stripe_fee: 'Tarifa da Stripe',
          network_cost: 'Custo da rede',
          dispute: 'Disputa',
          dispute_reversal: 'Disputa revertida',
          chargeback: 'Estorno',
          application_fee: 'Tarifa de aplicativo',
          transfer: 'Transferência',
          topup: 'Recarga'
        };
        let bts = [];
        let depoisBt;
        for (let i = 0; i < 5; i++) {
          const pedidoBt = { limit: 100 };
          if (depoisBt) pedidoBt.starting_after = depoisBt;
          const pg = await stripe.balanceTransactions.list(pedidoBt);
          bts = bts.concat(pg.data);
          if (!pg.has_more || !pg.data.length) break;
          depoisBt = pg.data[pg.data.length - 1].id;
        }
        bts.forEach(function (t) {
          const base = {
            id: t.id,
            tipo: t.type,
            tipoNome: nomeTipo[t.type] || t.type,
            descricao: t.description || '',
            criado: t.created * 1000,
            disponivelEm: t.available_on ? t.available_on * 1000 : null,
            status: t.status,
            moeda: t.currency,
            fonte: typeof t.source === 'string' ? t.source : ''
          };
          extrato.transacoes.push(Object.assign({}, base, { valor: t.amount / 100, tarifa: t.fee / 100, liquido: t.net / 100 }));
          if (t.type === 'payout' || t.type === 'payout_cancel' || t.type === 'payout_failure') return;
          if (t.fee > 0) extrato.tarifas.push(Object.assign({}, base, { tipoNome: 'Tarifa de processamento', valor: t.fee / 100 }));
          else if (t.amount < 0) extrato.tarifas.push(Object.assign({}, base, { valor: -t.amount / 100 }));
        });
      } catch (e) {}
      try {
        const todosPl = await stripe.payouts.list({ limit: 100, expand: ['data.destination'] });
        extrato.depositos = todosPl.data.map(function (x) {
          const d = (x.destination && typeof x.destination === 'object') ? x.destination : {};
          return {
            id: x.id,
            valor: x.amount / 100,
            status: x.status,
            data: x.arrival_date * 1000,
            criado: x.created * 1000,
            metodo: x.method || '',
            automatico: !!x.automatic,
            destino: (d.bank_name || d.brand || '') + (d.last4 ? ' •••• ' + d.last4 : ''),
            descricao: x.description || '',
            motivoFalha: x.failure_message || ''
          };
        });
      } catch (e) {}
      let conta = null;
      let contaErro = '';
      try {
        const a = await stripe.accounts.retrieve();
        const rq = a.requirements || {};
        const pend = (rq.currently_due || []).length + (rq.past_due || []).length;
        const razao = rq.disabled_reason || '';
        if (razao && razao.indexOf('requirements') !== 0) conta = 'bloqueada';
        else if (razao || pend > 0) conta = 'documentos';
        else if (a.charges_enabled === false) conta = 'bloqueada';
        else conta = 'ok';
      } catch (e) { conta = 'desconhecido'; contaErro = e.message; }
      return res.status(200).json({ itens: itens, assinaturas: assinaturas, assinaturasErro: assinaturasErro, saldo: saldo, extrato: extrato, conta: { estado: conta, erro: contaErro } });
    }
    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      if (body.acao === 'sacar') {
        const centavos = Math.round(Number(body.valor) * 100);
        if (!centavos || centavos <= 0) return res.status(400).json({ erro: 'Valor do saque inválido' });
        const b = await stripe.balance.retrieve();
        const brl = (b.available || []).find(function (i) { return i.currency === 'brl'; });
        const disponivel = brl ? brl.amount : 0;
        if (centavos > disponivel) return res.status(400).json({ erro: 'O valor é maior que o saldo disponível' });
        const saque = await stripe.payouts.create({ amount: centavos, currency: 'brl' });
        return res.status(200).json({ status: saque.status, id: saque.id, valor: saque.amount / 100, chegada: saque.arrival_date * 1000, motivoFalha: saque.failure_message || '' });
      }
      if (body.acao === 'consultar') {
        if (!body.id) return res.status(400).json({ erro: 'Falta o id do reembolso' });
        const r = await stripe.refunds.retrieve(body.id);
        return res.status(200).json({ status: r.status, id: r.id, motivoFalha: r.failure_reason || '' });
      }
      if (body.acao === 'capturar') {
        if (!body.id) return res.status(400).json({ erro: 'Falta o id do pagamento' });
        const atual = await stripe.paymentIntents.retrieve(body.id);
        if (atual.status !== 'requires_capture') return res.status(400).json({ erro: 'Este pagamento não está aguardando captura' });
        const pi = await stripe.paymentIntents.capture(body.id);
        return res.status(200).json({ status: pi.status, id: pi.id, valor: (pi.amount_received || pi.amount) / 100 });
      }
      if (body.acao === 'liberar') {
        if (!body.id) return res.status(400).json({ erro: 'Falta o id do pagamento' });
        const atual = await stripe.paymentIntents.retrieve(body.id);
        if (atual.status !== 'requires_capture') return res.status(400).json({ erro: 'Este pagamento não está aguardando captura' });
        const pi = await stripe.paymentIntents.cancel(body.id);
        return res.status(200).json({ status: pi.status, id: pi.id, valor: pi.amount / 100 });
      }
      if (body.acao === 'aceitar-disputa') {
        if (!body.id) return res.status(400).json({ erro: 'Falta o id do pagamento' });
        const pi = await stripe.paymentIntents.retrieve(body.id, { expand: ['latest_charge.dispute'] });
        const ch = pi.latest_charge || {};
        const dp = ch.dispute;
        if (!dp || typeof dp !== 'object') return res.status(400).json({ erro: 'Este pagamento não tem disputa' });
        if (dp.status !== 'needs_response' && dp.status !== 'warning_needs_response') return res.status(400).json({ erro: 'Esta disputa não está aguardando resposta' });
        const fechada = await stripe.disputes.close(dp.id);
        return res.status(200).json({ status: fechada.status, id: fechada.id });
      }
      if (body.acao === 'consultar-disputa') {
        if (!body.id) return res.status(400).json({ erro: 'Falta o id do pagamento' });
        const pi = await stripe.paymentIntents.retrieve(body.id, { expand: ['latest_charge.dispute'] });
        const dp = pi.latest_charge && pi.latest_charge.dispute;
        if (!dp || typeof dp !== 'object') return res.status(400).json({ erro: 'Este pagamento não tem disputa' });
        return res.status(200).json({ status: dp.status, id: dp.id });
      }
      if (body.acao === 'antecipar') {
        if (!body.id) return res.status(400).json({ erro: 'Falta o id da assinatura' });
        const sub = await stripe.subscriptions.retrieve(body.id);
        if (sub.status === 'canceled') return res.status(400).json({ erro: 'Esta assinatura está cancelada' });
        const fat = await stripe.invoices.create({ customer: sub.customer, subscription: sub.id, auto_advance: false });
        const fin = await stripe.invoices.finalizeInvoice(fat.id);
        const paga = await stripe.invoices.pay(fin.id);
        if (paga.status !== 'paid') return res.status(400).json({ erro: 'A cobrança não foi paga' });
        return res.status(200).json({ status: paga.status, id: paga.id });
      }
      if (body.acao === 'alterar-recorrencia') {
        if (!body.id) return res.status(400).json({ erro: 'Falta o id da assinatura' });
        const n = parseInt(body.intervalo, 10);
        if (!n || n < 1) return res.status(400).json({ erro: 'Intervalo inválido' });
        const unidade = ['day', 'week', 'month', 'year'].indexOf(body.unidade) !== -1 ? body.unidade : 'day';
        const sub = await stripe.subscriptions.retrieve(body.id);
        const item = sub.items.data[0];
        const preco = await stripe.prices.create({ currency: item.price.currency, unit_amount: item.price.unit_amount, product: item.price.product, recurring: { interval: unidade, interval_count: n } });
        const nova = await stripe.subscriptions.update(sub.id, { items: [{ id: item.id, price: preco.id }], proration_behavior: 'none', billing_cycle_anchor: 'now' });
        return res.status(200).json({ status: nova.status, id: nova.id });
      }
      if (body.acao === 'cobrar-assinatura') {
        if (!body.id) return res.status(400).json({ erro: 'Falta o id da assinatura' });
        const sub = await stripe.subscriptions.retrieve(body.id, { expand: ['latest_invoice', 'default_payment_method', 'customer'] });
        const cli = (sub.customer && typeof sub.customer === 'object') ? sub.customer : {};
        const pmId = (sub.default_payment_method && sub.default_payment_method.id) || (cli.invoice_settings && cli.invoice_settings.default_payment_method);
        if (!pmId) return res.status(400).json({ erro: 'Não há cartão cadastrado' });
        const fat = sub.latest_invoice;
        if (!fat || typeof fat !== 'object') return res.status(400).json({ erro: 'Esta assinatura não tem fatura' });
        const paga = await stripe.invoices.pay(fat.id, { payment_method: pmId });
        return res.status(200).json({ status: paga.status, id: paga.id });
      }
            if (body.acao === 'cartao-preparar') {
        if (!body.id) return res.status(400).json({ erro: 'Falta o id da assinatura' });
        const sub = await stripe.subscriptions.retrieve(body.id);
        const si = await stripe.setupIntents.create({
          customer: sub.customer,
          usage: 'off_session',
          payment_method_types: ['card'],
          payment_method_options: { card: { request_three_d_secure: body.tresDs ? 'any' : 'automatic' } },
          metadata: { assinatura: sub.id }
        });
        return res.status(200).json({ clientSecret: si.client_secret, setupId: si.id });
      }
      if (body.acao === 'cartao-salvar') {
        if (!body.id || !body.setupId) return res.status(400).json({ erro: 'Faltam dados' });
        const si = await stripe.setupIntents.retrieve(body.setupId);
        if (si.status !== 'succeeded') return res.status(400).json({ erro: 'O cartão não foi validado' });
        await stripe.subscriptions.update(body.id, { default_payment_method: si.payment_method });
        const pmNovo = await stripe.paymentMethods.retrieve(si.payment_method);
        const bd = pmNovo.billing_details || {};
        const dadosCliente = { invoice_settings: { default_payment_method: si.payment_method } };
        if (bd.name) dadosCliente.name = bd.name;
        if (bd.email) dadosCliente.email = bd.email;
        if (bd.phone) dadosCliente.phone = bd.phone;
        if (bd.address && (bd.address.postal_code || bd.address.line1 || bd.address.city || bd.address.state)) dadosCliente.address = bd.address;
        await stripe.customers.update(si.customer, dadosCliente);
        return res.status(200).json({ status: 'ok', pmId: si.payment_method });
      }
            if (body.acao === 'cartao-repetir') {
        if (!body.id) return res.status(400).json({ erro: 'Falta o id da assinatura' });
        const centavosR = Math.round(Number(body.valor) * 100);
        if (!centavosR || centavosR < 50) return res.status(400).json({ erro: 'Valor mínimo é R$ 0,50' });
        const espera = Math.min(Math.max(Number(body.espera) || 60, 5), 60);
        const subR = await stripe.subscriptions.retrieve(body.id, { expand: ['default_payment_method', 'customer'] });
        const cliR = (subR.customer && typeof subR.customer === 'object') ? subR.customer : {};
        const pmR = (subR.default_payment_method && subR.default_payment_method.id) || (cliR.invoice_settings && cliR.invoice_settings.default_payment_method);
        if (!pmR) return res.status(400).json({ erro: 'Não há cartão cadastrado' });
        await new Promise(function (ok) { setTimeout(ok, espera * 1000); });
        const piR = await stripe.paymentIntents.create({
          amount: centavosR,
          currency: 'brl',
          customer: cliR.id || subR.customer,
          payment_method: pmR,
          payment_method_types: ['card'],
          off_session: true,
          confirm: true,
          metadata: { repeticao_de_assinatura: subR.id }
        });
        return res.status(200).json({ status: piR.status, id: piR.id });
      }
      if (body.acao === 'cartao-excluir') {
        if (!body.id) return res.status(400).json({ erro: 'Falta o id da assinatura' });
        const sub = await stripe.subscriptions.retrieve(body.id);
        const pm = sub.default_payment_method || body.pmId;
        await stripe.subscriptions.update(body.id, { default_payment_method: '' });
        await stripe.customers.update(sub.customer, { invoice_settings: { default_payment_method: '' } });
        if (pm) { try { await stripe.paymentMethods.detach(typeof pm === 'string' ? pm : pm.id); } catch (e) {} }
        return res.status(200).json({ status: 'ok' });
      }
            if (body.acao === 'reativar-assinatura') {
        if (!body.id) return res.status(400).json({ erro: 'Falta o id da assinatura' });
        const antiga = await stripe.subscriptions.retrieve(body.id);
        if (antiga.status !== 'canceled') return res.status(400).json({ erro: 'Esta assinatura não está cancelada' });
        const item = antiga.items.data[0];
        const pm = antiga.default_payment_method ? (typeof antiga.default_payment_method === 'string' ? antiga.default_payment_method : antiga.default_payment_method.id) : '';
        if (!pm) return res.status(400).json({ erro: 'Não há forma de pagamento salva para reativar' });
        const nova = await stripe.subscriptions.create({
          customer: typeof antiga.customer === 'string' ? antiga.customer : antiga.customer.id,
          items: [{ price: item.price.id, quantity: item.quantity || 1 }],
          default_payment_method: pm,
          metadata: Object.assign({}, antiga.metadata || {}, { reativada_de: antiga.id })
        });
        return res.status(200).json({ status: nova.status, id: nova.id });
      }
            if (body.acao === 'cobrar-agendada') {
        if (!body.id) return res.status(400).json({ erro: 'Falta o id da agenda' });
        const ag = await stripe.subscriptionSchedules.retrieve(body.id);
        if (ag.status !== 'not_started') return res.status(400).json({ erro: 'Esta assinatura já começou ou foi cancelada' });
        const fases = ag.phases.map(function (f, i) {
          const fase = {
            items: f.items.map(function (it) { return { price: typeof it.price === 'string' ? it.price : it.price.id, quantity: it.quantity || 1 }; }),
            start_date: i === 0 ? 'now' : f.start_date,
            end_date: f.end_date
          };
          if (f.default_payment_method) fase.default_payment_method = typeof f.default_payment_method === 'string' ? f.default_payment_method : f.default_payment_method.id;
          return fase;
        });
        const nova = await stripe.subscriptionSchedules.update(ag.id, { phases: fases, end_behavior: ag.end_behavior });
        return res.status(200).json({ status: nova.status, id: nova.id });
      }
            if (body.acao === 'duplicar-assinatura') {
        if (!body.id) return res.status(400).json({ erro: 'Falta o id da assinatura' });
        const origem = await stripe.subscriptions.retrieve(body.id);
        const item = origem.items.data[0];
        const pm = origem.default_payment_method ? (typeof origem.default_payment_method === 'string' ? origem.default_payment_method : origem.default_payment_method.id) : '';
        if (!pm) return res.status(400).json({ erro: 'Não há forma de pagamento salva para duplicar' });
        const copia = await stripe.subscriptions.create({
          customer: typeof origem.customer === 'string' ? origem.customer : origem.customer.id,
          items: [{ price: item.price.id, quantity: item.quantity || 1 }],
          default_payment_method: pm,
          metadata: Object.assign({}, origem.metadata || {}, { duplicada_de: origem.id })
        });
        return res.status(200).json({ status: copia.status, id: copia.id });
      }
      if (body.acao === 'cancelar-assinatura') {
        if (!body.id) return res.status(400).json({ erro: 'Falta o id da assinatura' });
        const sub = await stripe.subscriptions.cancel(body.id);
        return res.status(200).json({ status: sub.status, id: sub.id });
      }
      if (!body.id) return res.status(400).json({ erro: 'Falta o id do pagamento' });
      const dados = { payment_intent: body.id };
      if (body.valor) dados.amount = Math.round(Number(body.valor) * 100);
      const reembolso = await stripe.refunds.create(dados);
      return res.status(200).json({ status: reembolso.status, id: reembolso.id, motivoFalha: reembolso.failure_reason || '' });
    }
    res.status(405).json({ erro: 'Método não permitido' });
  } catch (e) {
    res.status(500).json({ erro: e.message });
  }
};
module.exports.config = { maxDuration: 70 };
