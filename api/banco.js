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

module.exports = async (req, res) => {
  try {
    const bin = String((req.query && req.query.bin) || '').replace(/\D/g, '').slice(0, 6);
    if (bin.length !== 6) {
      return res.status(400).json({ erro: 'Envie os 6 primeiros dígitos' });
    }

    const r = await fetch('https://lookup.binlist.net/' + bin, {
      headers: { 'Accept-Version': '3' },
    });
    if (r.status === 404) return res.status(200).json({ banco: null });
    if (r.status === 429) return res.status(429).json({ erro: 'Muitas consultas, tente mais tarde' });
    if (!r.ok) return res.status(502).json({ erro: 'Consulta indisponível' });

    const dado = await r.json();
    const nome = dado.bank && dado.bank.name ? dado.bank.name : null;
    if (!nome) return res.status(200).json({ banco: null, bandeira: dado.scheme || null });

    // Procura o banco na lista oficial e só mostra a logo se o nome bater bem
    let logo = null;
    try {
      const [indice, urls] = await Promise.all([
        fetch(CDN + '/data/cdn-index.min.json').then(x => x.json()),
        fetch(CDN + '/data/logo-urls.min.json').then(x => x.json()),
      ]);
      const alvo = limpar(nome);
      const nomeBruto = String(nome).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();

      // 1) Atalho: se o nome contém o de um banco comum, usa o código dele
      for (const [palavra, ispb] of ATALHOS) {
        if (nomeBruto.includes(palavra) && urls[ispb]) { logo = urls[ispb]; break; }
      }

      // 2) Se não achou, compara por semelhança de palavras, de forma bem solta
      if (!logo && alvo.length >= 3) {
        const palavrasAlvo = alvo.split(' ').filter(p => p.length >= 3);
        let melhor = null;
        let melhorNota = 0;
        let empate = false;
        for (const ispb in indice.institutions) {
          if (!urls[ispb]) continue;
          const reg = indice.institutions[ispb];
          const oficial = limpar(reg[1]);
          if (!oficial) continue;
          let nota = 0;
          if (oficial === alvo) {
            nota = 100;
          } else if (oficial.includes(alvo) || alvo.includes(oficial)) {
            nota = 60;
          } else {
            const palavrasOf = oficial.split(' ').filter(p => p.length >= 3);
            const comuns = palavrasAlvo.filter(p => palavrasOf.includes(p)).length;
            const total = Math.max(palavrasAlvo.length, palavrasOf.length);
            if (comuns >= 1) {
              nota = Math.max(1, Math.round((comuns / Math.max(total, 1)) * 50));
            } else {
              // semelhança parcial: uma palavra começa igual à outra
              const parecidas = palavrasAlvo.filter(p => palavrasOf.some(q => q.startsWith(p.slice(0, 4)) || p.startsWith(q.slice(0, 4)))).length;
              if (parecidas >= 1) nota = 1;
            }
          }
          if (nota > melhorNota) {
            melhorNota = nota;
            melhor = ispb;
            empate = false;
          } else if (nota === melhorNota && nota > 0) {
            empate = true;
          }
        }
        // mostra a logo do banco mais parecido, mesmo que a combinação seja fraca
        if (melhor) logo = urls[melhor];
      }
    } catch (e) {
      logo = null;
    }

    res.status(200).json({
      banco: nome,
      bandeira: dado.scheme || null,
      logo,
      pais: dado.country && dado.country.name ? dado.country.name : null,
      paisEmoji: dado.country && dado.country.emoji ? dado.country.emoji : null,
    });
  } catch (e) {
    res.status(500).json({ erro: 'Erro ao consultar o banco' });
  }
};
