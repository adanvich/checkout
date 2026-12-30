const Stripe = require('stripe');

async function comTempo(url) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), 4000);
  try {
    const r = await fetch(url, { signal: c.signal });
    return await r.json();
  } finally {
    clearTimeout(t);
  }
}

const VERIFICADORES = [
  async (ip) => {
    const d = await comTempo('https://api.ipapi.is/?q=' + encodeURIComponent(ip));
    if (!d || typeof d.is_vpn === 'undefined') return null;
    return !!(d.is_vpn || d.is_proxy || d.is_tor);
  },
  async (ip) => {
    const d = await comTempo('https://proxycheck.io/v2/' + encodeURIComponent(ip) + '?vpn=1');
    const x = d && d[ip];
    if (!x || !x.proxy) return null;
    return x.proxy === 'yes';
  },
  async (ip) => {
    const d = await comTempo('https://check.getipintel.net/check.php?ip=' + encodeURIComponent(ip) + '&contact=adanvich@outlook.com.br&format=json');
    if (!d || d.status !== 'success') return null;
    return Number(d.result) >= 0.95;
  },
];

async function detectarVpn(ip) {
  const respostas = await Promise.all(VERIFICADORES.map(f => f(ip).catch(() => null)));
  const validas = respostas.filter(r => r !== null);
  if (!validas.length) return null;
  const sim = validas.filter(Boolean).length;
  return validas.length === 1 ? sim === 1 : sim >= 2;
}

async function historicoDoIp(stripe, ip) {
  const busca = await stripe.paymentIntents.search({
    query: "metadata['ip']:'" + ip.replace(/'/g, '') + "'",
    limit: 20,
    expand: ['data.latest_charge'],
  });
  let disputas = 0;
  let recusas = 0;
  for (const p of busca.data) {
    const c = p.latest_charge;
    if (!c || typeof c === 'string') continue;
    if (c.disputed) disputas++;
    if (c.status === 'failed' || (c.outcome && c.outcome.type === 'blocked')) recusas++;
  }
  return { pagamentos: busca.data.length, disputas, recusas };
}

module.exports = async (req, res) => {
  try {
    const ip = String((req.query && req.query.ip) || '').trim();
    if (!/^[0-9a-fA-F:.]{3,45}$/.test(ip)) {
      return res.status(400).json({ erro: 'IP inválido' });
    }

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const [vpn, historico] = await Promise.all([
      detectarVpn(ip).catch(() => null),
      historicoDoIp(stripe, ip).catch(() => null),
    ]);

    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({ vpn, historico });
  } catch (e) {
    res.status(500).json({ erro: 'Erro ao consultar o IP' });
  }
};
