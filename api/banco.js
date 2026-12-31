const CDN = 'https://cdn.jsdelivr.net/npm/logos-bancos-br@0';

// Atalho para os bancos mais comuns: palavra do nome -> código (ISPB) do banco
const ATALHOS = [
  ['NUBANK', '18236120'],
  ['NU PAGAMENTOS', '18236120'],
  ['NU ', '18236120'],
  ['ITAU', '60701190'],
  ['BRADESCO', '60746948'],
  ['SANTANDER', '90400888'],
  ['BANCO DO BRASIL', '00000000'],
  ['CAIXA', '00360305'],
  ['INTER', '00416968'],
  ['C6', '31872495'],
  ['SICOOB', '02038232'],
  ['SICREDI', '01181521'],
  ['MERCADO PAGO', '10573521'],
  ['MERCADOPAGO', '10573521'],
  ['XP', '33264668'],
  ['PAGBANK', '08561701'],
  ['PAGSEGURO', '08561701'],
  ['PICPAY', '22896431'],
  ['NEON', '20855875'],
  ['BTG', '30306294'],
  ['ORIGINAL', '92894922'],
  ['SAFRA', '58160789'],
  ['PAN', '59285411'],
  ['BANRISUL', '92702067'],
  ['RIO GRANDE DO SUL', '92702067'],
  ['BRB', '00000208'],
  ['BRASILIA', '00000208'],
  ['NORDESTE', '07237373'],
  ['SOFISA', '60889128'],
  ['DAYCOVAL', '62232889'],
  ['WILL', '23862762'],
  ['NEXT', '60746948'],
];

function limpar(t) {
  return String(t || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, ' ')
    .replace(/\b(S A|SA|LTDA|INSTITUICAO DE PAGAMENTO|PAGAMENTOS|BANCO|MULTIPLO|DE|DO|DA)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Consulta duas fontes: binlist.io primeiro, binlist.net como reserva.
// Devolve { nome, scheme, pais, emoji }, { nome: null } se o BIN não existe, ou null se as duas falharem.
async function consultar(bin) {
  let semRegistro = false;

  try {
    const r = await fetch('https://binlist.io/lookup/' + bin + '/', {
      headers: { 'User-Agent': 'pagina-de-pagamento/1.0' },
    });
    if (r.ok) {
      const d = await r.json();
      if (d && d.success && d.bank && d.bank.name) {
        return {
          nome: d.bank.name,
          scheme: d.scheme ? String(d.scheme).toLowerCase() : null,
          pais: d.country && d.country.name ? d.country.name : null,
          emoji: d.country && d.country.emoji ? d.country.emoji : null,
        };
      }
      semRegistro = true;
    }
  } catch (e) {}

  try {
    const r = await fetch('https://lookup.binlist.net/' + bin, {
      headers: { 'Accept-Version': '3' },
    });
    if (r.ok) {
      const d = await r.json();
      if (d && d.bank && d.bank.name) {
        return {
          nome: d.bank.name,
          scheme: d.scheme || null,
          pais: d.country && d.country.name ? d.country.name : null,
          emoji: d.country && d.country.emoji ? d.country.emoji : null,
        };
      }
      semRegistro = true;
    } else if (r.status === 404) {
      semRegistro = true;
    }
  } catch (e) {}

  return semRegistro ? { nome: null } : null;
}

module.exports = async (req, res) => {
  try {
    const bin = String((req.query && req.query.bin) || '').replace(/\D/g, '').slice(0, 6);
    if (bin.length !== 6) {
      return res.status(400).json({ erro: 'Envie os 6 primeiros dígitos' });
    }

    const info = await consultar(bin);
    if (!info) return res.status(502).json({ erro: 'Consulta indisponível' });
    if (!info.nome) return res.status(200).json({ banco: null, bandeira: info.scheme || null });

    const nome = info.nome;

    // Procura o banco na lista oficial e só mostra a logo se o nome bater bem
    let
