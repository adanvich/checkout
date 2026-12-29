const CDN = 'https://cdn.jsdelivr.net/npm/logos-bancos-br@0';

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
      if (alvo.length >= 3) {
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
            if (total > 0 && comuns >= 1) nota = Math.round((comuns / total) * 50);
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
