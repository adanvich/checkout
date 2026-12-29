const crypto = require('crypto');

function assinar(texto) {
  return crypto.createHmac('sha256', process.env.ADMIN_SEGREDO).update(texto).digest('hex');
}

module.exports = async function (req, res) {
  if (req.method !== 'POST') return res.status(405).json({ erro: 'Método não permitido' });
  if (!process.env.ADMIN_SENHA || !process.env.ADMIN_SEGREDO) {
    return res.status(500).json({ erro: 'Variáveis de admin não configuradas' });
  }
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const senha = String(body.senha || '');
  const a = Buffer.from(senha);
  const b = Buffer.from(process.env.ADMIN_SENHA);
  const certa = a.length === b.length && crypto.timingSafeEqual(a, b);
  if (!certa) {
    await new Promise(function (r) { setTimeout(r, 800); });
    return res.status(401).json({ erro: 'Senha incorreta' });
  }
  const expira = Date.now() + 2 * 60 * 60 * 1000;
  const token = expira + '.' + assinar(String(expira));
  res.status(200).json({ token: token });
};
