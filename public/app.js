const CHAVE_PUBLICAVEL = 'pk_live_51UlG9pEXjpognkt2A41Mx3n1RMhHNamgreXKScKAEFsYfoDnN9c9HrnQyZaZAvtWOUDM3WtzS77FAiOvzTX9gkvO00rqEy0RXg';
if (CHAVE_PUBLICAVEL.indexOf('pk_') !== 0) { alert('Falta colocar a sua chave pk_ no app.js.'); }
// Estilo extra: botão Fechar do reembolso pendente (laranja)
(function () {
  const e = document.createElement('style');
  e.textContent = '#reembolso-modal.carregando #rb-fechar:hover { color: var(--laranja); } .pg-carteira { display: flex; align-items: center; justify-content: center; width: 32px; height: 28px; flex-shrink: 0; } .pg-carteira img, .pg-carteira svg { width: 32px; height: 28px; object-fit: contain; } [data-tema=escuro] .pg-carteira img { filter: invert(1); } #saque-modal.semsaldo #sq-icone { display: block; } #saque-modal.semsaldo #sq-x { display: flex; } #sq-x, #dt-fechar { width: 36px; height: 36px; } #sq-x svg, #dt-fechar svg { width: 16px; height: 16px; } #admin-conta.c-desc { color: #999; } #saque-modal.semsaldo #sq-icone { color: var(--vermelho); }';
  document.head.appendChild(e);
})();
const stripe = Stripe(CHAVE_PUBLICAVEL);
const elements = stripe.elements({ fonts: [{ cssSrc: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap' }] });
const cartao = elements.create('card', { hidePostalCode: true });
cartao.mount('#area-cartao');
let cartaoCompleto = false;
cartao.on('change', function (e) { cartaoCompleto = !!e.complete; });
// ---------- Modo claro / escuro ----------
function aplicarTema(t) {
  document.documentElement.setAttribute('data-tema', t);
  try { localStorage.setItem('tema', t); } catch (e) {}
  document.getElementById('tema').innerHTML = t === 'escuro' ? '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>' : '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';  try { cartao.update({ style: { base: { fontFamily: 'Inter, system-ui, sans-serif', fontSize: '15px', lineHeight: '20px', color: t === 'escuro' ? '#f5f5f5' : '#222222', '::placeholder': { color: t === 'escuro' ? '#8c92b8' : '#aab7c4', fontSize: '15px' } } } }); } catch (e) {}
}
let temaSalvo = 'claro';
try { temaSalvo = localStorage.getItem('tema') === 'escuro' ? 'escuro' : 'claro'; } catch (e) {}
aplicarTema(temaSalvo);
document.getElementById('tema').onclick = function () {
  aplicarTema(document.documentElement.getAttribute('data-tema') === 'escuro' ? 'claro' : 'escuro');
  this.classList.remove('girando');
  void this.offsetWidth;
  this.classList.add('girando');
  som.trocar();
};
const msg = document.getElementById('mensagem');
// ---------- Sons (gerados pelo navegador, sem arquivos) ----------
let audio;
function contexto() {
  try {
    if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
  } catch (e) {}
  return audio;
}
function tom(freq, inicio, dur, tipo, vol) {
  const a = contexto();
  if (!a) return;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = tipo || 'sine';
  o.frequency.value = freq;
  const t = a.currentTime + inicio;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}
const som = {
  clique() { tom(660, 0, 0.08, 'triangle', 0.08); },
  trocar() { tom(520, 0, 0.07, 'triangle', 0.08); tom(780, 0.06, 0.09, 'triangle', 0.08); },
  enviar() { tom(440, 0, 0.1, 'sine', 0.1); tom(587, 0.09, 0.12, 'sine', 0.1); },
  tique() { tom(400, 0, 0.05, 'sine', 0.04); },
  aviso() { tom(300, 0, 0.15, 'square', 0.06); },
  sucesso() { [523, 659, 784, 1047].forEach((f, i) => tom(f, i * 0.12, 0.35, 'sine', 0.18)); },
  erro() { tom(220, 0, 0.25, 'sawtooth', 0.12); tom(165, 0.22, 0.4, 'sawtooth', 0.12); },
  laranja() { tom(520, 0, 0.12, 'triangle', 0.12); tom(520, 0.16, 0.12, 'triangle', 0.12); tom(700, 0.32, 0.2, 'triangle', 0.12); },
  whoosh() {
    try {
      const a = contexto();
      if (!a) return;
      const o = a.createOscillator();
      const g = a.createGain();
      const t = a.currentTime;
      o.type = 'sine';
      o.frequency.setValueAtTime(200, t);
      o.frequency.exponentialRampToValueAtTime(900, t + 0.6);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.12, t + 0.1);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      o.connect(g);
      g.connect(a.destination);
      o.start(t);
      o.stop(t + 0.75);
    } catch (e) {}
  }
};
function vibrar(padrao) { try { if (navigator.vibrate) navigator.vibrate(padrao); } catch (e) {} }
// ---------- Avisos e carregando ----------
function avisar(texto) {
  msg.textContent = texto;
  msg.classList.remove('tremer');
  void msg.offsetWidth;
  msg.classList.add('tremer');
  som.aviso();
}
const botaoPagar = document.getElementById('pagar');
let tiqueTimer, soltarTimer;
function carregando(ligado) {
  clearInterval(tiqueTimer);
  clearTimeout(soltarTimer);
  if (ligado) {
    botaoPagar.classList.add('carregando');
    botaoPagar.disabled = true;
    som.enviar();
    tiqueTimer = setInterval(som.tique, 900);
  } else {
    soltarTimer = setTimeout(function () {
      botaoPagar.classList.remove('carregando');
      delete botaoPagar.dataset.cor;
      botaoPagar.disabled = false;
    }, 1000);
  }
}
// ---------- Fogos de artifício ----------
const tela = document.getElementById('resultado');
function fogos() {
  const cores = ['#ffffff', '#f1c40f', '#3498db', '#e91e63', '#9b59b6', '#ff7043'];
  const rajadas = [{ x: 0.2, t: 0 }, { x: 0.8, t: 350 }, { x: 0.5, t: 700 }, { x: 0.35, t: 1100 }, { x: 0.65, t: 1100 }];
  const gravidade = 1100;
  rajadas.forEach(function (r) {
    setTimeout(function () {
      const baseX = r.x * window.innerWidth;
      for (let i = 0; i < 34; i++) {
        const c = document.createElement('div');
        c.className = 'confete';
        c.style.left = baseX + 'px';
        c.style.top = window.innerHeight + 'px';
        c.style.background = cores[i % cores.length];
        const ang = (-90 + (Math.random() - 0.5) * 80) * Math.PI / 180;
        const vel = 650 + Math.random() * 650;
        const vx = Math.cos(ang) * vel;
        const vy = Math.sin(ang) * vel;
        const dur = 2.2 + Math.random() * 0.9;
        const giro = (Math.random() - 0.5) * 1400;
        const quadros = [];
        for (let k = 0; k <= 16; k++) {
          const p = k / 16;
          const s = p * dur;
          quadros.push({
            transform: 'translate(' + (vx * s) + 'px,' + (vy * s + 0.5 * gravidade * s * s) + 'px) rotate(' + (giro * p) + 'deg)',
            opacity: p > 0.8 ? 1 - (p - 0.8) * 5 : 1
          });
        }
        document.body.appendChild(c);
        const an = c.animate(quadros, { duration: dur * 1000, easing: 'linear', fill: 'forwards' });
        an.onfinish = function () { c.remove(); };
      }
    }, r.t);
  });
}
// ---------- Cor que nasce no botão e cobre a tela ----------
let origemX = window.innerWidth / 2, origemY = window.innerHeight / 2, origemR = 0;
function marcarOrigem(el) {
  try {
    const r = el.getBoundingClientRect();
    origemX = r.left + r.width / 2;
    origemY = r.top + r.height / 2;
    origemR = (el === botaoPagar) ? 26 : 0;
  } catch (e) {}
}
function explodir(classe) {
  tela.style.setProperty('--ox', origemX + 'px');
  tela.style.setProperty('--oy', origemY + 'px');
  tela.style.setProperty('--r0', origemR + 'px');
  origemR = 0;
  if (botaoPagar.classList.contains('carregando')) botaoPagar.dataset.cor = classe;
  const c = document.createElement('div');
  c.className = 'camada ' + classe;
  tela.appendChild(c);
  void c.offsetWidth;
  c.classList.add('abre');
  som.whoosh();
  setTimeout(function () {
    tela.querySelectorAll('.camada').forEach(function (x) { if (x !== c) x.remove(); });
  }, 800);
}
let piAtual = '';
let segredoCartao = '';
let ultimoMetodo = 'pix';
let ultimoValor = '';
let meuIp = '';
let meuLocal = '';
let meuLocalBandeira = '';
// Tipo de dispositivo, marca e modelo (o navegador só entrega o que o aparelho deixa ver)
let meuDispositivo = '';
function detectarDispositivo(alto) {
  const ua = navigator.userAgent || '';
  const uad = navigator.userAgentData;
  let tipo = 'PC';
  if (/iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) tipo = 'Tablet';
  else if (/iPhone|iPod|Android.*Mobile|Mobile/i.test(ua) || (uad && uad.mobile)) tipo = 'Celular';
  let marca = '', modelo = '';
  if (/iPhone|iPod/.test(ua)) { marca = 'Apple'; modelo = /iPod/.test(ua) ? 'iPod' : 'iPhone'; }
  else if (/iPad/.test(ua)) { marca = 'Apple'; modelo = 'iPad'; }
  else if (/Macintosh/.test(ua)) { marca = 'Apple'; modelo = 'Mac'; }
  else if (/Android/.test(ua)) {
    let m = (alto && alto.model) || ((ua.match(/Android[^;]*;\s*([^;)]+?)(?:\sBuild|\))/) || [])[1] || '');
    if (m === 'K') m = '';
    modelo = m;
    if (/^SM-|^SAMSUNG/i.test(m)) marca = 'Samsung';
    else if (/Pixel/i.test(m)) marca = 'Google';
    else if (/^(M\d{4}|Redmi|POCO|MI |Xiaomi|\d{5}[A-Z]+)/i.test(m)) marca = 'Xiaomi';
    else if (/^(XT\d|moto)/i.test(m)) marca = 'Motorola';
    else if (/^(CPH|RMX|OnePlus)/i.test(m)) marca = 'Oppo/Realme/OnePlus';
    else if (/^(LM-|LG)/i.test(m)) marca = 'LG';
  } else if (/Windows/.test(ua)) { marca = 'Windows'; }
  else if (/Linux|CrOS/.test(ua)) { marca = /CrOS/.test(ua) ? 'Chromebook' : 'Linux'; }
  const nome = [marca, modelo].filter(Boolean).join(' ');
  return nome ? nome + ' (' + tipo + ')' : tipo;
}
meuDispositivo = detectarDispositivo();
if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues) {
  navigator.userAgentData.getHighEntropyValues(['model']).then(function (v) { meuDispositivo = detectarDispositivo(v); }).catch(function () {});
}
const espera = ms => new Promise(r => setTimeout(r, ms));
const elInfo = document.getElementById('info');
const elAcoes = document.getElementById('acoes');
const elRisco = document.getElementById('risco');
function mostrarEspera(titulo, texto) {
  carregando(false);
  tela.className = 'espera';
  void tela.offsetWidth;
  document.getElementById('res-titulo').textContent = titulo;
  document.getElementById('res-texto').textContent = texto || '';
  elInfo.classList.remove('ver');
  elAcoes.classList.remove('ver');
  tela.classList.add('mostrar');
  explodir('espera');
  som.laranja();
  abrirRoleta();
}
function mostrarResultado(ok, titulo, texto, manterRisco, semScore) {
  carregando(false);
  if (manterRisco) {
    tela.classList.remove('espera');
    tela.classList.add(ok ? 'ok' : 'erro');
  } else {
    tela.className = ok ? 'ok' : 'erro';
    elRisco.classList.remove('mostrar');
  }
  tela.classList.toggle('sem-score', !!semScore);  void tela.offsetWidth;
  document.getElementById('res-titulo').textContent = titulo;
  document.getElementById('res-texto').textContent = texto || '';
  elInfo.classList.remove('ver');
  elAcoes.classList.remove('ver');
  tela.classList.add('mostrar');
  explodir(ok ? 'ok' : 'erro');
  if (ok) { som.sucesso(); vibrar([60, 40, 60]); fogos(); }
  else { som.erro(); vibrar([200, 80, 200]); }
}
function fecharResultado() {
  tela.classList.remove('mostrar');
  clearInterval(balancoTimer);
  setTimeout(function () {
    tela.querySelectorAll('.camada').forEach(function (x) { x.remove(); });
    elRisco.classList.remove('mostrar');
    elInfo.classList.remove('ver');
    elAcoes.classList.remove('ver');
    roletaAberta = false;
  }, 500);
}
// ---------- Pontuação de risco (roleta) ----------
const COR_RISCO = { normal: '#27ae60', elevated: '#f39c12', highest: '#e74c3c' };
const ROTULO_RISCO = { normal: 'Risco baixo', elevated: 'Risco médio, atenção', highest: 'Risco alto' };
const SELO_RISCO = { normal: '✓', elevated: '!', highest: '✕' };
function ponto(v, raio) {
  const t = Math.PI * (1 - v / 99);
  return [100 + raio * Math.cos(t), 100 - raio * Math.sin(t)];
}
function arco(de, ate, cor) {
  const a = ponto(de, 80), b = ponto(ate, 80);
  return `<path d='M${a[0]} ${a[1]} A80 80 0 0 1 ${b[0]} ${b[1]}' fill='none' stroke='${cor}' stroke-width='16'/>`;
}
async function buscarRisco(id) {
  try {
    const r = await fetch('/api/risco?id=' + encodeURIComponent(id));
    if (!r.ok) return null;
    const d = await r.json();
    return d.nivel ? d : null;
  } catch (e) { return null; }
}
async function esperarRisco(id, cancelado) {
  const limite = Date.now() + 12000;
  while (Date.now() < limite && !cancelado()) {
    const d = await buscarRisco(id);
    if (d && COR_RISCO[d.nivel]) return d;
    await espera(1500);
  }
  return null;
}
function contar(el, alvo, mostrarNumero, dur) {
  return new Promise(function (fim) {
    const ini = performance.now();
    let ultimo = -1;
    function passo(agora) {
      const p = Math.min((agora - ini) / dur, 1);
      const v = Math.round(alvo * (1 - Math.pow(1 - p, 3)));
      if (v !== ultimo) {
        ultimo = v;
        if (mostrarNumero) el.textContent = v;
        if (v % 3 === 0) tom(500 + v * 6, 0, 0.04, 'square', 0.025);
      }
      if (p < 1) requestAnimationFrame(passo); else fim();
    }
    requestAnimationFrame(passo);
  });
}
let balancoTimer = null;
let roletaAberta = false;
function abrirRoleta() {
  const ponteiro = document.getElementById('risco-ponteiro');
  const numero = document.getElementById('risco-numero');
  const selo = document.getElementById('risco-selo');
  const rotulo = document.getElementById('risco-rotulo');
  clearInterval(balancoTimer);
  document.getElementById('risco-arcos').innerHTML = arco(0, 65, COR_RISCO.normal) + arco(65, 75, COR_RISCO.elevated) + arco(75, 99, COR_RISCO.highest);
  numero.style.visibility = 'hidden';
  numero.textContent = '0';
  numero.style.color = '';
  selo.className = 'selo';
  selo.textContent = '';
  selo.style.background = '#999';
  rotulo.textContent = 'Calculando score';
  rotulo.style.color = '#777';
  ponteiro.style.transition = 'transform .9s ease-in-out';
  ponteiro.style.transform = 'rotate(-90deg)';
  void ponteiro.getBoundingClientRect();
  void elRisco.offsetWidth;
  elRisco.classList.add('mostrar');
  let lado = 1;
  balancoTimer = setInterval(function () {
    ponteiro.style.transform = 'rotate(' + (lado > 0 ? 70 : -70) + 'deg)';
    lado = -lado;
    tom(320 + Math.random() * 120, 0, 0.04, 'sine', 0.02);
  }, 900);
  setTimeout(function () { ponteiro.style.transform = 'rotate(70deg)'; lado = -1; }, 50);
  roletaAberta = true;
}
async function mostrarRisco(id) {
  const ponteiro = document.getElementById('risco-ponteiro');
  const numero = document.getElementById('risco-numero');
  const selo = document.getElementById('risco-selo');
  const rotulo = document.getElementById('risco-rotulo');
  if (!roletaAberta) abrirRoleta();
  let procurando = true;
  const dados = id ? await esperarRisco(id, function () { return !procurando; }) : null;
  procurando = false;
  clearInterval(balancoTimer);
  roletaAberta = false;
  if (!dados) {
    ponteiro.style.transition = 'transform 1s ease';
    ponteiro.style.transform = 'rotate(-90deg)';
    selo.style.background = '#999';
    selo.textContent = '?';
    selo.classList.add('pop');
    rotulo.textContent = 'Não foi possível determinar o score';
    rotulo.style.color = '#777';
    tom(300, 0, 0.2, 'triangle', 0.08);
    return null;
  }
  const nivel = dados.nivel;
  const cor = COR_RISCO[nivel];
  const temNota = typeof dados.score === 'number';
  const alvo = temNota ? dados.score : ({ normal: 20, elevated: 70, highest: 88 })[nivel];
  numero.style.visibility = temNota ? 'visible' : 'hidden';
  numero.textContent = '0';
  numero.style.color = '';
  selo.className = 'selo';
  selo.style.background = cor;
  selo.textContent = SELO_RISCO[nivel];
  rotulo.textContent = ROTULO_RISCO[nivel];
  rotulo.style.color = cor;
  ponteiro.style.transition = 'transform 2.2s cubic-bezier(.22,1.2,.36,1)';
  ponteiro.style.transform = 'rotate(' + (-90 + alvo / 99 * 180) + 'deg)';
  await contar(numero, alvo, temNota, 2200);
  selo.classList.add('pop');
  numero.style.color = cor;
  if (nivel === 'normal') { tom(880, 0, 0.3, 'sine', 0.15); tom(1175, 0.12, 0.4, 'sine', 0.15); }
  else if (nivel === 'elevated') { tom(440, 0, 0.25, 'triangle', 0.15); tom(440, 0.3, 0.25, 'triangle', 0.15); }
  else { tom(196, 0, 0.5, 'sawtooth', 0.12); }
  return dados;
}
// ---------- Informações da transação ----------
const LOGOS = {
  apple_pay: ['applepay', 'Apple Pay'], google_pay: ['googlepay', 'Google Pay'], pix: ['pix', 'Pix'],
  visa: ['visa', 'Visa'], mastercard: ['mastercard', 'Mastercard'], amex: ['americanexpress', 'American Express'],
  discover: ['discover', 'Discover'], jcb: ['jcb', 'JCB'], unionpay: ['unionpay', 'UnionPay']
};
function preencherForma(chave, textoBandeira, carteira) {
  const el = document.getElementById('info-forma');
  el.textContent = '';
  const poe = function (k) {
    const item = LOGOS[k];
    if (!item) return false;
    const img = document.createElement('img');
    img.src = k === 'mastercard' ? MC_DATA : 'https://cdn.simpleicons.org/' + item[0];
    img.alt = item[1];
    img.title = item[1];
    img.className = 'logo-g';
    if (k === 'pix') { img.style.height = '21px'; img.style.width = 'auto'; }
    if (k === 'apple_pay' && document.documentElement.getAttribute('data-tema') === 'escuro') img.style.filter = 'invert(1)';
    img.onerror = function () { img.replaceWith(document.createTextNode(item[1])); };
    el.appendChild(img);
    return true;
  };
  if (carteira === 'apple_pay' || carteira === 'google_pay') {
    poe(carteira);
    el.appendChild(document.createTextNode('-'));
  }
  if (!poe(chave)) el.appendChild(document.createTextNode(textoBandeira || 'Cartão'));
  }
// O status leva o símbolo da carteira (Apple Pay ou Google Pay) ao lado, se tiver
function preencherStatus(carteira) {
  const ok = tela.classList.contains('ok');
  const el = document.getElementById('info-status');
  el.style.color = ok ? '#27ae60' : '#e74c3c';
  const tracos = ok ? `<path pathLength='100' d='M5 12.5 L10 17.5 L19 7'/>` : `<path pathLength='100' d='M6 6 L18 18'/><path pathLength='100' d='M18 6 L6 18'/>`;
  el.innerHTML = `<svg class='status-ic' viewBox='0 0 24 24'>${tracos}</svg><span style='color:inherit'>${ok ? 'Aprovado' : (ultimoMetodo === 'pix' ? 'Expirado' : 'Recusado')}</span>`;
  if (carteira === 'apple_pay' || carteira === 'google_pay') {
    const img = document.createElement('img');
    img.src = 'https://cdn.simpleicons.org/' + (carteira === 'apple_pay' ? 'applepay' : 'googlepay');
    img.alt = carteira === 'apple_pay' ? 'Apple Pay' : 'Google Pay';
    if (document.documentElement.getAttribute('data-tema') === 'escuro') img.style.filter = 'invert(1)';
    img.onerror = function () { img.remove(); };
    el.appendChild(img);
  }
}
let motivoAtual = '';
let motivoCompleto = '';
function preencherInfo(dados, forma) {
  dados = dados || {};
  preencherStatus('');
  const carteiraInfo = forma === 'pix' ? '' : (dados.carteira || '');
  if (forma === 'pix') preencherForma('pix');
  else if (dados.bandeira) preencherForma(dados.bandeira, dados.bandeira.charAt(0).toUpperCase() + dados.bandeira.slice(1), carteiraInfo);
  else preencherForma('', 'Cartão', carteiraInfo);
  document.getElementById('info-valor').textContent = forma === 'pix' ? '-' : 'R$ ' + Number(ultimoValor).toFixed(2).replace('.', ',');
['info-valor', 'info-final', 'info-nome', 'info-email', 'info-cep'].forEach(function (i) { document.getElementById(i).parentElement.style.display = forma === 'pix' ? 'none' : ''; });
  const textosCep = { pass: 'conferido', fail: 'não confere', unavailable: 'sem retorno', unchecked: 'não verificado' };
  const cepBruto = forma === 'pix' ? '' : (dados.cepInformado || cepNumeros || '');
  const cepSo = String(cepBruto).split('-').join('');
  const cepFmt = cepSo.length === 8 ? cepSo.slice(0, 5) + '-' + cepSo.slice(5) : cepSo;
  document.getElementById('info-cep').textContent = cepFmt ? cepFmt + (textosCep[dados.cep] ? ' · ' + textosCep[dados.cep] : '') : '-';
  document.getElementById('info-ip').textContent = meuIp || '-';
  const elInfoLocal = document.getElementById('info-local');
  elInfoLocal.textContent = '';
  if (meuLocal) elInfoLocal.appendChild(linhaIcone(meuLocalBandeira, '', meuLocal, 28));
  else elInfoLocal.textContent = '-';
  document.getElementById('info-nome').textContent = (forma !== 'pix' && document.getElementById('nome').value.trim()) || '-';
  document.getElementById('info-email').textContent = (forma !== 'pix' && document.getElementById('email').value.trim()) || '-';
  document.getElementById('info-motivo').textContent = motivoAtual || '-';
  document.getElementById('info-motivo').title = motivoCompleto || motivoAtual || '';
  elInfo.classList.add('ver');
}
async function finalizar(ok, titulo, texto, opcoes) {
  const semScore = !!(opcoes && opcoes.semScore);
  const id = piAtual;
  piAtual = '';
  if (semScore) {
    mostrarResultado(ok, titulo, texto, false, true);
    await espera(900);
    preencherInfo({}, 'pix');
    await espera(500);
    revelarBotoes(ok);
    return;
  }
  if (tela.classList.contains('espera')) mostrarResultado(ok, titulo, texto, true, false);
  else { mostrarResultado(ok, titulo, texto, false, false); abrirRoleta(); }
  const dados = await mostrarRisco(id);
  preencherInfo(dados, ultimoMetodo);
  await espera(700);
  revelarBotoes(ok);
}
function revelarBotoes(ok) {
  document.getElementById('res-botao').textContent = ok ? 'Fazer outro pagamento' : 'Tentar de novo';
  const rep = document.getElementById('repetir-botao');
  rep.classList.toggle('escondido', !(ok && (segredoCartao || ultimoMetodo === 'pix')));
  elAcoes.classList.add('ver');
}
function aprovado(titulo, texto) { finalizar(true, titulo, texto); }
function contaRestrita(texto) {
  const s = String(texto || '').toLowerCase();
  return s.indexOf('conta_restrita') !== -1 || s.indexOf('restrict') !== -1 || s.indexOf('capabilit') !== -1 || s.indexOf('charges_enabled') !== -1 || s.indexOf('not able to process') !== -1;
}
function avisoContaRestrita() {
  piAtual = '';
  carregando(false);
  clearInterval(balancoTimer);
  fecharResultado();
  som.erro(); vibrar([200, 80, 200]);
  rbAbrir('erro', 'Não foi possível pagar', 'A conta está restrita e não pode receber pagamentos agora. Tente novamente mais tarde.');
}
function recusado(texto) { if (contaRestrita(texto)) { avisoContaRestrita(); return; } motivoAtual = motivoDaRecusa(texto); finalizar(false, 'Pagamento recusado', ''); }
function motivoDaRecusa(t) {
  motivoCompleto = String(t || '');
  const s = motivoCompleto.toLowerCase();
  if (contaRestrita(s)) return 'Conta restrita, não foi possível pagar';
  if (s.indexOf('fundos') !== -1 || s.indexOf('saldo') !== -1 || s.indexOf('insufficient') !== -1) return 'Saldo insuficiente';
  if (s.indexOf('conex') !== -1 || s.indexOf('network') !== -1 || s.indexOf('failed to fetch') !== -1) return 'Falha de conexão';
  if (s.indexOf('pix') !== -1 && s.indexOf('expir') !== -1) return 'Pix expirado';
  if (s.indexOf('expir') !== -1 || s.indexOf('venc') !== -1) return 'Cartão vencido';
  if (s.indexOf('cvc') !== -1 || s.indexOf('segurança') !== -1) return 'Código de segurança inválido';
  if (s.indexOf('autentic') !== -1) return 'Falha na autenticação';
  if (s.indexOf('perdido') !== -1 || s.indexOf('roubado') !== -1 || s.indexOf('bloque') !== -1) return 'Cartão bloqueado';
  if (s.indexOf('inválid') !== -1 || s.indexOf('incorret') !== -1) return 'Dados do cartão inválidos';
  if (s.indexOf('recusad') !== -1 || s.indexOf('declin') !== -1) return 'Recusado pelo banco';
  return t ? String(t) : 'Motivo não informado';
}
// Traduz os motivos que vêm em inglês da Stripe
function traduzirMotivo(texto) {
  const original = String(texto || '');
  const s = original.toLowerCase();
  if (!s) return '';
  if (s.indexOf('pix') !== -1 && s.indexOf('expir') !== -1) return 'Pix expirado';
  if (s.indexOf('insufficient') !== -1) return 'Saldo insuficiente';
  if (s.indexOf('bank account') !== -1 || s.indexOf('external account') !== -1) return 'Não há conta bancária cadastrada para receber';
  if (s.indexOf('manual payout') !== -1 || s.indexOf('automatic payout') !== -1) return 'Esta conta só aceita repasses automáticos';
  if (s.indexOf('expired') !== -1) return 'Cartão vencido';
  if (s.indexOf('cvc') !== -1 || s.indexOf('security code') !== -1) return 'Código de segurança inválido';
  if (s.indexOf('authentication') !== -1) return 'Falha na autenticação';
  if (s.indexOf('lost') !== -1 || s.indexOf('stolen') !== -1) return 'Cartão perdido ou roubado';
  if (s.indexOf('fraud') !== -1) return 'Suspeita de fraude';
  if (s.indexOf('incorrect number') !== -1 || s.indexOf('invalid number') !== -1) return 'Número do cartão inválido';
  if (s.indexOf('processing error') !== -1) return 'Erro de processamento';
  if (s.indexOf('declined') !== -1) return 'Recusado pelo banco';
  if (s.indexOf('network') !== -1 || s.indexOf('failed to fetch') !== -1) return 'Falha de conexão';
  if (s.indexOf('number is incorrect') !== -1 || s.indexOf('card number') !== -1) return 'Número do cartão inválido';
  if (s.indexOf('expiration') !== -1 || s.indexOf('in the past') !== -1) return 'Validade inválida ou vencida';
  if (s.indexOf('postal') !== -1 || s.indexOf('zip') !== -1) return 'CEP inválido';
  if (s.indexOf('does not support') !== -1) return 'Cartão não aceita este tipo de compra';
  if (s.indexOf('do not honor') !== -1 || s.indexOf('generic_decline') !== -1) return 'Recusado pelo banco';
  if (s.indexOf('incomplete') !== -1) return 'Dados do cartão incompletos';
  if (s.indexOf('rate limit') !== -1 || s.indexOf('too many') !== -1) return 'Muitas tentativas, aguarde um pouco';
  if (s.indexOf('try again') !== -1 || s.indexOf('timeout') !== -1) return 'Tente novamente em instantes';
  return original;
}
function aprovadoPix() { finalizar(true, 'Pix recebido!', 'Pagamento confirmado.', { semScore: true }); }
function recusadoPix(texto) { if (contaRestrita(texto)) { avisoContaRestrita(); return; } motivoAtual = motivoDaRecusa(texto); finalizar(false, 'Pix não concluído', '', { semScore: true }); }
document.getElementById('info-motivo').onclick = function () { this.classList.toggle('aberto'); };
document.getElementById('res-botao').onclick = () => { som.clique(); fecharResultado(); };
// ---------- Repetir a transação ----------
const botaoRepetir = document.getElementById('repetir-botao');
botaoRepetir.onclick = async () => {
  som.clique();
  if (ultimoMetodo === 'pix') {
    marcarOrigem(botaoRepetir);
    fecharResultado();
    setTimeout(function () { iniciarPix(ultimoValor); }, 650);
    return;
  }
  if (!segredoCartao) return;
  const segredo = segredoCartao;
  marcarOrigem(botaoRepetir);
  elAcoes.classList.remove('ver');
  mostrarEspera('Calculando score', '');
  som.enviar();
  try {
    const r = await fetch('/api/pagar-de-novo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clientSecret: segredo, autorizo: true }) });
    const d = await r.json();
    if (d.id) piAtual = d.id;
    if (!r.ok) throw new Error(d.erro || 'Não foi possível cobrar de novo');
    segredoCartao = d.clientSecret;
    let status = d.status;
    if (status === 'requires_action' || status === 'precisa_autenticar') {
      const r3 = await stripe.confirmCardPayment(d.clientSecret, d.paymentMethod ? { payment_method: d.paymentMethod } : undefined);
      if (r3.error) throw new Error(r3.error.message);
      status = r3.paymentIntent.status;
    }
    aprovado(status === 'requires_capture' ? 'Valor reservado!' : 'Pagamento aprovado!', '');
  } catch (e) { recusado(e.message); }
};
// ---------- Local pelo IP ----------
// No Brasil usa a bandeira do estado (igual ao CEP). Fora do Brasil usa a bandeira do país.
function bandeiraDoLocal(g) {
  if (!g) return '';
  if (g.country_code === 'BR' && g.region_code) return 'https://cdn.jsdelivr.net/gh/akagabi/bandeira-dos-estados-do-brasil@master/' + String(g.region_code).toLowerCase() + '.svg';
  if (g.flag && g.flag.img) return g.flag.img;
  if (g.country_code) return 'https://flagcdn.com/' + String(g.country_code).toLowerCase() + '.svg';
  return '';
}
// Cada serviço devolve o mesmo formato: ip, cidade, estado, país, código do país e código do estado
const SERVICOS_IP = [
  function () {
    return fetch('https://ipwho.is/').then(r => r.json()).then(g => {
      if (!g || g.success === false || !g.ip) throw 0;
      return { ip: g.ip, city: g.city, region: g.region, country: g.country, country_code: g.country_code, region_code: g.region_code, flag: g.flag };
    });
  },
  function () {
    return fetch('https://ipapi.co/json/').then(r => r.json()).then(g => {
      if (!g || g.error || !g.ip) throw 0;
      return { ip: g.ip, city: g.city, region: g.region, country: g.country_name, country_code: g.country_code, region_code: g.region_code };
    });
  },
  function () {
    return fetch('https://get.geojs.io/v1/ip/geo.json').then(r => r.json()).then(g => {
      if (!g || !g.ip) throw 0;
      return { ip: g.ip, city: g.city, region: g.region, country: g.country, country_code: g.country_code };
    });
  },
  function () {
    return fetch('https://api.ipify.org?format=json').then(r => r.json()).then(d => {
      if (!d || !d.ip) throw 0;
      return { ip: d.ip };
    });
  }
];
// Avisos ao lado do IP: VPN em vermelho e histórico entre parênteses
function avisoDoIp(ip) {
  return fetch('/api/ip?ip=' + encodeURIComponent(ip)).then(r => r.json()).then(d => {
    const el = document.getElementById('seu-ip');
    if (!d || d.erro || !el) return;
    const partes = [];
    if (d.historico) {
      if (d.historico.disputas > 0) partes.push('já teve disputa');
      if (d.historico.recusas > 0) partes.push('já teve recusa');
    }
    if (partes.length) {
      const h = document.createElement('span');
      h.textContent = ' (' + partes.join(', ') + ')';
      h.style.color = 'var(--vermelho)';
      el.appendChild(h);
    }
    if (d.vpn === true) {
      const v = document.createElement('b');
      v.textContent = ' VPN';
      v.style.color = 'var(--vermelho)';
      el.appendChild(v);
    }
  }).catch(() => {});
}
function mostrarIpLocal(g) {
  meuIp = g.ip;
  document.getElementById('seu-ip').textContent = 'Seu IP: ' + g.ip;
  const pronto = avisoDoIp(g.ip);
  meuLocal = [g.city, g.region, g.country].filter(Boolean).join(', ');
  const elLocal = document.getElementById('seu-local');
  elLocal.textContent = '';
  if (!meuLocal) return pronto;
  // Com VPN ou fora do Brasil, sempre a bandeira do país
  meuLocalBandeira = (g.country_code === 'BR' && g.region_code) ? bandeiraDoLocal(g) : (g.country_code ? 'https://flagcdn.com/' + String(g.country_code).toLowerCase() + '.svg' : '');
  const t = document.createElement('span');
  t.textContent = 'Local: ' + meuLocal;
  elLocal.appendChild(t);
  if (meuLocalBandeira) {
    const img = document.createElement('img');
    img.src = meuLocalBandeira;
    img.alt = '';
    img.onerror = function () { img.style.display = 'none'; };
    elLocal.appendChild(img);
  }
  return pronto;
}
function buscarIpLocal(n) {
  if (n >= SERVICOS_IP.length) return Promise.resolve();
  return SERVICOS_IP[n]().then(mostrarIpLocal).catch(() => buscarIpLocal(n + 1));
}
buscarIpLocal(0);let metodo = 'pix';
const btnPix = document.getElementById('btn-pix');
const btnCard = document.getElementById('btn-card');
const areaCartao = document.getElementById('area-cartao');
const linhaCartao = document.getElementById('linha-cartao');
function textoBotao(m) {
  if (m === 'pix') return 'Pagar com Pix';
  return document.getElementById('assinar').checked ? 'Assinar' : 'Pagar com cartão';
}
function escolher(m) {
  metodo = m;
  btnPix.classList.toggle('ativo', m === 'pix');
  btnCard.classList.toggle('ativo', m === 'card');
  const d = m === 'card' ? 'block' : 'none';
  areaCartao.style.display = d;
  linhaCartao.style.display = d;
  document.getElementById('area-pagador').style.display = d;
  document.getElementById('area-extrato').style.display = d;
  document.getElementById('area-bin').style.display = d;
  document.getElementById('area-cep').style.display = d;
  botaoPagar.textContent = textoBotao(m);
  msg.textContent = '';
}
escolher('pix');
btnPix.onclick = () => { som.trocar(); escolher('pix'); };
btnCard.onclick = () => { som.trocar(); escolher('card'); };
document.getElementById('preautorizar').onchange = () => som.clique();
document.getElementById('pedir3ds').onchange = () => som.clique();
function resumoAssinatura() {
  const n = document.getElementById('sub-intervalo').value || '1';
  const u = document.getElementById('sub-unidade');
  const nome = u.options[u.selectedIndex].text;
  document.getElementById('sub-resumo').textContent = 'Cobra de novo a cada ' + n + ' ' + nome + '.';
}
document.getElementById('assinar').onchange = () => {
  som.clique();
  const ligado = document.getElementById('assinar').checked;
  document.getElementById('area-assinatura').style.display = ligado ? 'block' : 'none';
  botaoPagar.textContent = textoBotao(metodo);
  resumoAssinatura();
};
document.getElementById('sub-intervalo').oninput = resumoAssinatura;
document.getElementById('sub-unidade').onchange = resumoAssinatura;
function dadosExtras() {
  return { ip: meuIp, local: meuLocal, dispositivo: meuDispositivo, cep: cepNumeros, bin: campoBin.value.replace(/[^0-9]/g, '').slice(0, 6), banco: bancoAtual ? bancoAtual.nome : '', bancoLogo: bancoAtual ? bancoAtual.logo : '' };
}
// ---------- Google Pay / Apple Pay ----------
const pedidoCarteira = stripe.paymentRequest({ country: 'BR', currency: 'brl', total: { label: 'Pagamento', amount: 100 }, requestPayerName: true, requestPayerEmail: true });
const botaoCarteira = elements.create('paymentRequestButton', { paymentRequest: pedidoCarteira });
pedidoCarteira.canMakePayment().then(function (resultado) {
  if (resultado) { document.getElementById('carteira-area').style.display = 'block'; botaoCarteira.mount('#botao-carteira'); }
});
pedidoCarteira.on('cancel', function () { if (tela.classList.contains('espera') && !piAtual) fecharResultado(); });
botaoCarteira.on('click', function (ev) {
  const v = Number(document.getElementById('valor').value);
  if (!v || v < 0.5) { ev.preventDefault(); avisar('Digite um valor de pelo menos R$ 0,50.'); return; }
    if (!document.getElementById('preautorizar').checked && !confirm('Tem certeza que deseja fazer o pagamento direto, sem reservar o valor antes?')) { ev.preventDefault(); return; }
  som.clique();
  ultimoMetodo = 'card';
  ultimoValor = String(v);
  marcarOrigem(document.getElementById('botao-carteira'));
  pedidoCarteira.update({ total: { label: 'Pagamento', amount: Math.round(v * 100) } });
  mostrarEspera('Calculando score', '');
});
pedidoCarteira.on('paymentmethod', async function (ev) {
  try {
    const valor = document.getElementById('valor').value;
    const reserva = document.getElementById('preautorizar').checked;
    const x = dadosExtras();
    const r = await fetch('/api/criar-pagamento', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ valor, metodo: 'card', extrato: document.getElementById('extrato').value, preautorizar: reserva, pedir3ds: document.getElementById('pedir3ds').checked, ip: x.ip, local: x.local, dispositivo: x.dispositivo, cep: x.cep, bin: x.bin, banco: x.banco, bancoLogo: x.bancoLogo }) });
    const dados = await r.json();
    piAtual = String(dados.clientSecret || '').split('_secret')[0];
    segredoCartao = dados.clientSecret || '';
    if (!r.ok) throw new Error(dados.erro || 'Erro ao criar pagamento');
    const res = await stripe.confirmCardPayment(dados.clientSecret, { payment_method: ev.paymentMethod.id }, { handleActions: false });
    if (res.error) { ev.complete('fail'); await espera(2000); recusado(res.error.message); return; }
    ev.complete('success');
    if (res.paymentIntent.status === 'requires_action') {
      if (!tela.classList.contains('espera')) mostrarEspera('Calculando score', '');
      const r2 = await stripe.confirmCardPayment(dados.clientSecret);
      if (r2.error) { await espera(2000); recusado(r2.error.message); return; }
    }
    await espera(2000);
        aprovado(reserva ? 'Valor reservado!' : 'Pagamento aprovado!', '');
  } catch (e) { ev.complete('fail'); await espera(2000); recusado(e.message); }
});
// ---------- Banco pelos 6 primeiros dígitos ----------
// Corta o texto em no máximo 'max' letras e põe três pontinhos
function abreviar(texto, max) {
  texto = String(texto || '');
  return texto.length > max ? texto.slice(0, max).trimEnd() + '...' : texto;
}
// O nome completo aparece ao passar o mouse, ou ao tocar no celular
function linhaIcone(src, emoji, texto, max) {
  const completo = String(texto || '');
  const curto = max ? abreviar(completo, max) : completo;
  const l = document.createElement('div');
  l.style.cssText = 'display:flex;align-items:center;gap:8px;min-width:0;max-width:100%;overflow:hidden;color:var(--texto);font-size:14px;';
  l.title = completo;
  const ic = document.createElement('span');
  ic.style.cssText = 'width:22px;height:20px;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:16px;line-height:1;';
  if (src) {    const img = document.createElement('img');
    img.src = src;
    img.alt = completo;
    img.style.cssText = 'width:22px;height:20px;object-fit:contain;';
    img.onerror = function () { img.style.visibility = 'hidden'; };
    ic.appendChild(img);
  } else if (emoji) { ic.textContent = emoji; }
  const t = document.createElement('span');
  t.textContent = curto;
  t.style.cssText = 'min-width:0;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
  if (curto !== completo) {
    let aberto = false;
    t.style.cursor = 'pointer';
    t.onclick = function () {
      aberto = !aberto;
      t.textContent = aberto ? completo : curto;
      t.style.whiteSpace = aberto ? 'normal' : 'nowrap';
    };
  }
  l.appendChild(ic);
  l.appendChild(t);
  return l;
}
const campoBin = document.getElementById('bin');
const infoBanco = document.getElementById('banco-info');
let ultimoBin = '';
let bancoAtual = null;
campoBin.addEventListener('input', async () => {
  const bin = campoBin.value.replace(/[^0-9]/g, '').slice(0, 6);
  campoBin.value = bin;
  if (bin.length < 6) { infoBanco.textContent = ''; ultimoBin = ''; bancoAtual = null; return; }
  if (bin === ultimoBin) return;
  ultimoBin = bin;
  infoBanco.textContent = 'Buscando...';
  try {
    const r = await fetch('/api/banco?bin=' + bin);
    const d = await r.json();
    infoBanco.textContent = '';
    if (!r.ok) { infoBanco.textContent = d.erro || 'Não foi possível identificar'; return; }
    if (!d.banco) { infoBanco.textContent = 'Banco não identificado'; return; }
    som.clique();
    bancoAtual = { nome: d.banco + (d.pais ? ' · ' + d.pais : ''), logo: d.logo || '' };
    infoBanco.appendChild(linhaIcone(d.logo, '', d.banco, 40));
    if (d.pais) infoBanco.appendChild(linhaIcone('', d.paisEmoji || '', d.pais));
  } catch (e) { infoBanco.textContent = 'Não foi possível identificar'; }
});
// ---------- CEP (ViaCEP) ----------
const campoCep = document.getElementById('cep');
const infoCep = document.getElementById('cep-info');
let cepNumeros = '';
let cepValido = false;
campoCep.addEventListener('input', async () => {
  const n = campoCep.value.replace(/[^0-9]/g, '').slice(0, 8);
  campoCep.value = n.length > 5 ? n.slice(0, 5) + '-' + n.slice(5) : n;
  cepNumeros = n;
  cepValido = false;
  infoCep.className = '';
  infoCep.textContent = '';
  if (n.length < 8) return;
  infoCep.textContent = 'Verificando...';
  try {
    const r = await fetch('https://viacep.com.br/ws/' + n + '/json/');
    const d = await r.json();
    if (n !== cepNumeros) return;
    if (d.erro) { infoCep.className = 'cep-erro'; infoCep.textContent = 'CEP não encontrado'; som.aviso(); return; }
    cepValido = true;
    infoCep.className = 'cep-ok';
    infoCep.textContent = '';
    infoCep.appendChild(linhaIcone('https://cdn.jsdelivr.net/gh/akagabi/bandeira-dos-estados-do-brasil@master/' + String(d.uf).toLowerCase() + '.svg', '', d.localidade + ', ' + d.uf));
    som.clique();
  } catch (e) { infoCep.className = 'cep-erro'; infoCep.textContent = 'Não foi possível verificar o CEP'; }
});
// ---------- Janela do Pix ----------
const modalPix = document.getElementById('pix-modal');
let pixTimer = null;
function abrirPix(valor) {
  document.getElementById('pix-valor').textContent = 'R$ ' + Number(valor).toFixed(2).replace('.', ',');
  document.getElementById('pix-status').textContent = 'Aguardando pagamento...';
  document.getElementById('pix-qr-caixa').classList.remove('pago');
  modalPix.classList.add('aberto');
  som.sucesso();
}
function fecharPix() { clearInterval(pixTimer); modalPix.classList.remove('aberto'); }
document.getElementById('pix-cancelar').onclick = () => { som.clique(); fecharPix(); piAtual = ''; };
document.getElementById('pix-copiar').onclick = function () {
  const campo = document.getElementById('pix-codigo');
  const botao = this;
  som.clique();
  try { if (navigator.clipboard) navigator.clipboard.writeText(campo.value); else { campo.select(); document.execCommand('copy'); } } catch (e) { campo.select(); document.execCommand('copy'); }
  botao.textContent = 'Copiado!';
  setTimeout(function () { botao.textContent = 'Copiar código'; }, 1600);
};
function aguardarPix(clientSecret) {
  clearInterval(pixTimer);
  pixTimer = setInterval(async () => {
    const { paymentIntent } = await stripe.retrievePaymentIntent(clientSecret);
    if (paymentIntent.status === 'succeeded') {
      clearInterval(pixTimer);
      document.getElementById('pix-status').textContent = 'Pagamento confirmado!';
      document.getElementById('pix-qr-caixa').classList.add('pago');
      await espera(1700);
      marcarOrigem(document.querySelector('.pix-janela'));
      aprovadoPix();
      setTimeout(fecharPix, 1400);
    } else if (paymentIntent.status === 'canceled' || paymentIntent.status === 'requires_payment_method') {
      marcarOrigem(document.querySelector('.pix-janela'));
      fecharPix();
      setTimeout(function () { recusadoPix('O Pix expirou. Gere um novo pagamento.'); }, 300);
    }
  }, 3000);
}
async function iniciarPix(valor) {
  ultimoMetodo = 'pix';
  ultimoValor = String(valor);
  segredoCartao = '';
  carregando(true);
    try {
    const x = dadosExtras();
    const r = await fetch('/api/criar-pagamento', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ valor, metodo: 'pix', extrato: '', preautorizar: false, pedir3ds: false, ip: x.ip, local: x.local, dispositivo: x.dispositivo, cep: '', bin: '' }) });
    const dados = await r.json();
    piAtual = String(dados.clientSecret || '').split('_secret')[0];
    if (!r.ok) throw new Error(dados.erro || 'Erro ao criar pagamento');
    const res = await stripe.confirmPixPayment(dados.clientSecret, { payment_method: { billing_details: { name: 'Cliente', email: 'cliente@exemplo.com' } } }, { handleActions: false });
    if (res.error) throw new Error(res.error.message);
    const acao = res.paymentIntent.next_action.pix_display_qr_code;
    const campoCodigo = document.getElementById('pix-codigo');
    campoCodigo.value = acao.data;
    campoCodigo.style.height = 'auto';
    campoCodigo.style.height = (campoCodigo.scrollHeight + 2) + 'px';
    await new Promise(function (resolve) {
      const imgQr = document.getElementById('pix-qr');
      const fim = setTimeout(resolve, 6000);
      imgQr.onload = imgQr.onerror = function () { clearTimeout(fim); resolve(); };
      imgQr.src = acao.image_url_png;
    });
    carregando(false);
    abrirPix(valor);
    aguardarPix(dados.clientSecret);
  } catch (e) { recusadoPix(e.message); }
}
// ---------- Botão de pagar ----------
botaoPagar.onclick = async () => {
  contexto();
  msg.textContent = '';
  const valor = document.getElementById('valor').value;
  if (!valor || Number(valor) < 0.5) { avisar('Digite um valor de pelo menos R$ 0,50.'); return; }
  const reserva = document.getElementById('preautorizar').checked;
  if (metodo === 'card' && !cartaoCompleto) { avisar('Preencha os dados do cartão.'); return; }
  if (metodo === 'card' && cepNumeros.length > 0 && !cepValido) { avisar('CEP incompleto ou inválido. Corrija ou apague o campo para continuar sem CEP.'); return; }
  marcarOrigem(botaoPagar);
  if (metodo === 'pix') { iniciarPix(valor); return; }
  ultimoMetodo = 'card';
  ultimoValor = String(valor);
  carregando(true);
  try {
    const x = dadosExtras();
    const r = await fetch('/api/criar-pagamento', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ valor, metodo, extrato: document.getElementById('extrato').value, preautorizar: reserva, pedir3ds: document.getElementById('pedir3ds').checked, assinar: document.getElementById('assinar').checked, intervalo: document.getElementById('sub-intervalo').value, unidade: document.getElementById('sub-unidade').value, ip: x.ip, local: x.local, dispositivo: x.dispositivo, cep: x.cep, bin: x.bin, banco: x.banco, bancoLogo: x.bancoLogo }) });
    const dados = await r.json();
    piAtual = String(dados.clientSecret || '').split('_secret')[0];
    segredoCartao = dados.clientSecret || '';
    if (!r.ok) throw new Error(dados.erro || 'Erro ao criar pagamento');
    const dadosTitular = {};
    const nomeTitular = document.getElementById('nome').value.trim();
    const emailTitular = document.getElementById('email').value.trim();
    if (nomeTitular) dadosTitular.name = nomeTitular;
    if (emailTitular && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTitular)) dadosTitular.email = emailTitular;
    if (cepValido) dadosTitular.address = { postal_code: cepNumeros, country: 'BR' };
    const res = await stripe.confirmCardPayment(dados.clientSecret, { payment_method: { card: cartao, billing_details: dadosTitular } }, { handleActions: false });
    if (res.error) {
      const er = new Error(res.error.message);
      er.validacao = res.error.type === 'validation_error';
      throw er;
    }
    let st = res.paymentIntent.status;
    if (st === 'requires_action') {
      mostrarEspera('Calculando score', '');
      const r3 = await stripe.confirmCardPayment(dados.clientSecret);
      if (r3.error) throw new Error(r3.error.message);
      st = r3.paymentIntent.status;
    }
          if ((st === 'succeeded' || st === 'requires_capture') && document.getElementById('repetir') && document.getElementById('repetir').checked && !document.getElementById('assinar').checked) {
      const vRep = document.getElementById('repetir-valor').value || valor;
      fetch('/api/repetir-cobranca', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pagamento: dados.clientSecret, valor: vRep, espera: 60 }) }).catch(function () {});
    }  } catch (e) {
    if (e && e.validacao) { carregando(false); piAtual = ''; segredoCartao = ''; avisar(e.message); return; }
    recusado(e.message);
  }
};
// ---------- Painel de administrador ----------
const adminModal = document.getElementById('admin-modal');
const adminErro = document.getElementById('admin-erro');
let adminToken = '';
try { adminToken = localStorage.getItem('adminToken') || ''; } catch (e) {}
const ADMIN_BANDEIRAS = { visa: 'visa', mastercard: 'mastercard', amex: 'americanexpress', discover: 'discover', jcb: 'jcb', unionpay: 'unionpay' };
// Botão do canto: Login (fechado), Voltar (login aberto, sem entrar), Sair (já logado)
// Celular: os botões do canto sobem junto com a rolagem da tela aberta
function adminCantoRolar() {
  let y = 0;
  if (true) {    if (adminModal.classList.contains('aberto')) y = adminModal.scrollTop;
    else if (tela.classList.contains('mostrar')) y = tela.scrollTop;
    else if (modalPix.classList.contains('aberto')) y = modalPix.scrollTop;
  }
  const t = y ? 'translateY(' + (-y) + 'px)' : '';
  document.getElementById('cantoEsq').style.transform = t;
  document.getElementById('tema').style.transform = t;
}
adminModal.addEventListener('scroll', adminCantoRolar, { passive: true });
tela.addEventListener('scroll', adminCantoRolar, { passive: true });
modalPix.addEventListener('scroll', adminCantoRolar, { passive: true });
new MutationObserver(adminCantoRolar).observe(tela, { attributes: true, attributeFilter: ['class'] });
new MutationObserver(adminCantoRolar).observe(modalPix, { attributes: true, attributeFilter: ['class'] });
window.addEventListener('resize', adminCantoRolar);
function adminRotulo() {
  const aberto = adminModal.classList.contains('aberto');
  adminCantoRolar();
  document.getElementById('btn-admin').textContent = aberto ? (adminToken ? 'Sair' : 'Voltar') : 'Login';
  document.getElementById('btn-voltar').classList.toggle('fora', !(aberto && adminToken));
  requestAnimationFrame(adminCantoRolar);
}
function adminMostrar(logado) {
  document.getElementById('admin-login-area').style.display = logado ? 'none' : 'block';
  document.getElementById('admin-painel').style.display = logado ? 'block' : 'none';
  document.getElementById('admin-titulo').textContent = logado ? 'Pagamentos' : 'Login';
  document.getElementById('admin-acoes').style.display = logado ? 'flex' : 'none';
  document.getElementById('admin-caixa').classList.toggle('logado', logado);
  if (!logado) adminContaDesenhar(null); else if (adminContaPend) adminContaDesenhar(adminContaPend[0], adminContaPend[1]);
  adminRotulo();
}
document.getElementById('btn-admin').onclick = function () {
  contexto();
  som.clique();
  const aberto = adminModal.classList.contains('aberto');
  if (aberto && adminToken) {
    document.getElementById('admin-sair').click();
    adminModal.classList.remove('aberto');
    adminRotulo();
    return;
  }
  if (aberto) { adminModal.classList.remove('aberto'); adminRotulo(); return; }
  adminErro.textContent = '';
  adminModal.classList.add('aberto');
  if (adminToken) { adminMostrar(true); if (adminItens && adminItens.length) adminDesenharLista(); else adminCarregar(); }
  else adminMostrar(false);
};
adminRotulo();
document.getElementById('btn-voltar').onclick = function () { som.clique(); adminModal.classList.remove('aberto'); adminRotulo(); };
document.getElementById('admin-fechar').onclick = function () {
  som.clique();
  if (adminToken) document.getElementById('admin-sair').click();
  adminModal.classList.remove('aberto');
  adminRotulo();
};
document.getElementById('admin-sair').onclick = function () {
  som.clique();
  adminToken = '';
  try { localStorage.removeItem('adminToken'); } catch (e) {}
  document.getElementById('admin-lista').innerHTML = '';
  document.getElementById('admin-resumo').textContent = '';
  document.getElementById('admin-filtros').innerHTML = '';
  adminFiltroStatus = null;
  adminFiltroBandeira = null;
  adminMostrar(false);
};
document.getElementById('admin-atualizar').onclick = async function () {
  if (this.classList.contains('girando')) return;
  som.clique();
  this.classList.add('girando');
  const blocos = ['admin-resumo', 'admin-filtros', 'admin-lista', 'admin-paginas'].map(function (i) { return document.getElementById(i); });
  blocos.forEach(function (b) { b.classList.add('saindo'); });
  const medidos = [document.getElementById('admin-resumo'), document.getElementById('admin-filtros'), document.getElementById('admin-lista')];
  const alturasAntes = medidos.map(function (el) { return el.offsetHeight; });
  medidos.forEach(function (el, k) {
    el.style.height = alturasAntes[k] + 'px';
    el.style.overflow = 'hidden';
    el.style.transition = 'height .5s ease, opacity .45s ease, transform .45s ease';
  });
  const inicio = Date.now();
  await espera(250);
  try { await adminCarregar(); } catch (e) {}
  medidos.forEach(function (el) { el.style.height = 'auto'; });
  const alturasNovas = medidos.map(function (el) { return el.offsetHeight; });
  medidos.forEach(function (el, k) { el.style.height = alturasAntes[k] + 'px'; });
  void medidos[0].offsetHeight;
  medidos.forEach(function (el, k) { el.style.height = alturasNovas[k] + 'px'; });
  blocos.forEach(function (b) { b.classList.remove('saindo'); });
  await espera(500);
  medidos.forEach(function (el) { el.style.height = ''; el.style.overflow = ''; el.style.transition = ''; });
  const resto = 600 - (Date.now() - inicio);
  if (resto > 0) await espera(resto);
  this.classList.remove('girando');
};
document.getElementById('admin-senha').addEventListener('keydown', function (e) { if (e.key === 'Enter') document.getElementById('admin-entrar').click(); });
// Entrar: bolinha preta girando, depois um check, depois aparecem as transações
document.getElementById('admin-entrar').onclick = async function () {
  adminErro.textContent = '';
  const senha = document.getElementById('admin-senha').value;
  if (!senha) { adminErro.textContent = 'Digite a senha.'; som.aviso(); return; }
  const botao = this;
  botao.classList.add('carregando');
  botao.disabled = true;
  try {
    const r = await fetch('/api/admin-login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ senha: senha }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'Não foi possível entrar');
    adminToken = d.token;
    try { localStorage.setItem('adminToken', adminToken); } catch (e) {}
    await adminCarregar();
    if (adminToken) {
      botao.classList.remove('carregando');
      botao.classList.add('concluido');
      som.sucesso();
      await espera(900);
      const painel = document.getElementById('admin-painel');
      painel.classList.remove('entrando');
      void painel.offsetWidth;
      painel.classList.add('entrando');
      adminMostrar(true);
      document.getElementById('admin-senha').value = '';
    }
  } catch (e) { adminErro.textContent = e.message; som.aviso(); }
  botao.classList.remove('carregando');
  botao.classList.remove('concluido');
  botao.disabled = false;
};
function adminDinheiro(v) { return 'R$ ' + Number(v).toFixed(2).replace('.', ','); }
// Datas da Stripe vêm em UTC: sem isso o dia aparece um a menos
function dataUtc(ms) { return new Date(ms).toLocaleDateString('pt-BR', { timeZone: 'UTC' }); }
function adminIconeStatus(nome) {
  const base = function (cor, mg) { return "<svg viewBox='0 0 24 24' width='16' height='16' fill='none' stroke='" + cor + "' stroke-width='3' stroke-linecap='round' stroke-linejoin='round' style='vertical-align:-3px;margin-right:" + mg + "px'>"; };
  if (nome === 'Aprovado' || nome === 'Capturado') return base('#27ae60', -2) + "<path d='M5 12.5 L10 17.5 L19 7'/></svg>";
  if (nome === 'Recusado' || nome === 'Expirado' || nome === 'Cancelado' || nome === 'Não concluído' || nome === 'Contestado' || nome === 'Contestação aceita') return base('#e74c3c', -3) + "<path d='M6 6 L18 18 M18 6 L6 18'/></svg>";
  if (nome === 'Reservado' || nome === 'Liberado') return base('#8a8f98', -7) + "<path d='M12 3 V14 M12 20 V20.5'/></svg>";
  if (nome.indexOf('Reembolsado') === 0) return base('#f39c12', -2) + "<path d='M9 14 L4 9 L9 4'/><path d='M4 9 H15 A5 5 0 0 1 15 19 H11'/></svg>";
  return '';
}
function adminStatus(p) {
  if (p.statusAssinatura === 'incomplete') return ['Incompleta', 'espera'];
  if (p.disputa && p.disputa.status === 'lost') return ['Contestação aceita', 'ruim'];
  if (p.disputa && p.disputa.status !== 'won') return ['Contestado', 'ruim'];
  if (p.status === 'canceled' && !p.reembolsado) return ['Liberado', 'cinza'];
  if (p.recusado && p.status !== 'succeeded') return [p.forma === 'pix' ? 'Expirado' : 'Recusado', 'ruim'];
  if (p.forma === 'pix' && p.status === 'requires_payment_method') return ['Expirado', 'ruim'];
  const mapa = { succeeded: [p.reservado ? 'Capturado' : 'Aprovado', 'ok'], requires_capture: ['Reservado', 'cinza'], processing: ['Processando', 'espera'], requires_action: ['Aguardando', 'espera'], requires_payment_method: ['Não concluído', 'ruim'], canceled: ['Liberado', 'cinza'] };
  if (p.reembolsado > 0 && p.reembolsado >= p.valor) return ['Reembolsado', 'espera'];
  if (p.reembolsado > 0) return ['Reembolsado parcial', 'espera'];
  return mapa[p.status] || [p.status, 'espera'];
}
// A logo da forma de pagamento é sempre a bandeira (ou Pix). Apple Pay e Google Pay ficam só ao lado do status.
function adminLogoForma(p) {
  if (p.forma === 'pix') return ['pix', 'Pix'];
  if (ADMIN_BANDEIRAS[p.bandeira]) return [ADMIN_BANDEIRAS[p.bandeira], p.bandeira.charAt(0).toUpperCase() + p.bandeira.slice(1)];
  return null;
}
const MC_DATA = 'data:image/svg+xml;utf8,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 30'><circle cx='17' cy='15' r='15' fill='#eb001b'/><circle cx='31' cy='15' r='15' fill='#f79e1b'/><path d='M24 3.2a15 15 0 0 1 0 23.6a15 15 0 0 1 0-23.6z' fill='#ff5f00'/></svg>");
function adminImagem(src, alt, classe) {
  const img = document.createElement('img');
  img.src = src;
  img.alt = alt;
  if (String(src).indexOf('simpleicons.org/mastercard') !== -1) img.src = MC_DATA;
  if (classe) img.className = classe;
  img.onerror = function () { img.style.visibility = 'hidden'; };
  return img;
}
function adminItem(rotulo, preencher) {
  const linha = document.createElement('div');
  linha.className = 'pg-item';
  const s = document.createElement('span');
  s.textContent = rotulo;
  const b = document.createElement('b');
  preencher(b);
  linha.appendChild(s);
  linha.appendChild(b);
  return linha;
}
function adminTexto(b, texto, classe) {
  const t = document.createElement('span');
  t.textContent = texto;
  if (classe) t.className = classe;
  b.appendChild(t);
}
let adminPagina = 1;const ADMIN_POR_PAGINA = 20;
let adminItens = [];
let adminDetalhes = {};
let rbUltimoId = '';
let adminSaldo = null; let adminContaPend = null;
let detalheOrigem = null;
let detalheNo = null;
function detalheAbrir(origem, no, titulo) {
  const m = document.getElementById('detalhe-modal');
  if (detalheNo && detalheOrigem) detalheOrigem.appendChild(detalheNo);
  detalheOrigem = origem;
  detalheNo = no;
  const corpo = document.getElementById('dt-corpo');
  corpo.innerHTML = '';
  corpo.appendChild(no);
  (no._rfCaixas || []).forEach(function (c) { corpo.appendChild(c); });
  document.getElementById('dt-titulo').textContent = 'Detalhes da transação';
  m.classList.add('aberto');
}
function detalheFechar() {
  document.getElementById('detalhe-modal').classList.remove('aberto');
  const o = detalheOrigem;
  const n = detalheNo;
  detalheOrigem = null;
  detalheNo = null;
  setTimeout(function () {
    if (o && n && !detalheNo) {
      o.appendChild(n);
      (n._rfCaixas || []).forEach(function (c) { o.appendChild(c); });
    }
  }, 400);
}
async function adminCarregar() {
  const lista = document.getElementById('admin-lista');
  const resumo = document.getElementById('admin-resumo');
  lista.textContent = '';
  resumo.textContent = '';
  document.getElementById('admin-filtros').innerHTML = '';
  document.getElementById('admin-paginas').innerHTML = '';
  adminErro.textContent = '';  try {
    const r = await fetch('/api/admin-pagamentos', { cache: 'no-store', headers: { Authorization: 'Bearer ' + adminToken } });    const d = await r.json();
    if (r.status === 401) { document.getElementById('admin-sair').click(); adminErro.textContent = 'Sessão expirada. Entre de novo.'; return; }
    if (!r.ok) throw new Error(d.erro || 'Erro ao carregar');
        const assinInc = (d.assinaturas || []).filter(function (a) { return a.status === 'incomplete' || a.status === 'incomplete_expired'; }).map(function (a) { return { id: a.id, assinaturaId: a.id, assinatura: true, statusAssinatura: 'incomplete', valor: a.valor, status: 'requires_payment_method', recusado: false, forma: 'card', criado: a.criado, intervalo: a.intervalo, unidade: a.unidade, proxima: a.proxima, temCartao: a.temCartao, final: a.final, bandeira: a.bandeira, nomeCliente: a.clienteNome, emailCliente: a.clienteEmail, ip: a.ip, local: a.local, dispositivo: a.dispositivo, reembolsado: 0, reembolsos: [] }; });
    adminItens = d.itens.filter(function (p) { return p.status === 'succeeded' || p.status === 'requires_capture' || p.recusado || (p.status === 'canceled' && p.reservado); }).concat(assinInc);
    adminSaldo = d.saldo || null;
    window.assinaturasErro = d.assinaturasErro || '';
    window.adminExtrato = Object.assign({ depositos: [], tarifas: [], transacoes: [] }, d.extrato || {}, { assinaturas: d.assinaturas || [] });
    adminContaPend = [d.conta ? d.conta.estado : null, d.conta ? d.conta.erro : '']; if (document.getElementById('admin-painel').style.display === 'block') adminContaDesenhar(adminContaPend[0], adminContaPend[1]);
    adminPagina = 1;
    window.cacheIp = window.cacheIp || {};
    const ipsTodos = Array.from(new Set(adminItens.map(function (p) { return p.ip; }).filter(Boolean)));
    const ipsUnicos = [];
    setTimeout(async function () {
  const fila = ipsTodos.filter(function (ip) { return !window.cacheIp[ip]; });
  for (let i = 0; i < fila.length; i += 3) {
    await Promise.all(fila.slice(i, i + 3).map(function (ip) {
      return fetch('/api/ip?ip=' + encodeURIComponent(ip)).then(function (r) { return r.json(); }).then(function (x) { if (x && !x.erro) window.cacheIp[ip] = x; }).catch(function () {});
    }));
    await new Promise(function (r) { setTimeout(r, 300); });
  }
  const dm = document.getElementById('detalhe-modal');
  if (ipsTodos.length && !(dm && dm.classList.contains('aberto'))) adminDesenharLista();
}, 0);
    adminDesenharLista();
  } catch (e) { lista.textContent = ''; adminErro.textContent = e.message; }
  }
const FALHA_REEMBOLSO = { lost_or_stolen_card: 'Cartão perdido ou roubado', expired_or_canceled_card: 'Cartão vencido ou cancelado', insufficient_funds: 'Saldo insuficiente', declined: 'Recusado pelo banco', merchant_request: 'Cancelado a pedido da loja', unknown: 'Motivo desconhecido' };
function adminRepasseDetalhes(sd) {
  som.clique();
  const p = sd.proximo;
  const stMapa = { paid: ['Pago', 'ok'], in_transit: ['A caminho', 'espera'], pending: ['Pendente', 'espera'], failed: ['Falhou', 'ruim'], canceled: ['Cancelado', 'ruim'] };
  const sr = p ? (stMapa[p.status] || [p.status, 'espera']) : ['Agendado', 'espera'];
  const valor = p ? p.valor : sd.aReceber;
  const data = p ? p.data : sd.data;
  const det = document.createElement('div');
  det.className = 'pg-detalhe';
  det.appendChild(adminItem('Status', function (b) { adminTexto(b, sr[0], 'st-cor ' + sr[1]); }));
  det.appendChild(adminItem('Valor', function (b) { adminTexto(b, adminDinheiro(valor)); }));
  det.appendChild(adminItem('Chegada prevista', function (b) { adminTexto(b, data ? dataUtc(data) : '-'); }));
  if (p && p.criado) det.appendChild(adminItem('Solicitado em', function (b) { adminTexto(b, new Date(p.criado).toLocaleString('pt-BR')); }));
  if (p && p.metodo) det.appendChild(adminItem('Tipo', function (b) { adminTexto(b, (p.metodo === 'instant' ? 'Instantâneo' : 'Padrão') + (p.automatico ? ' · automático' : ' · manual')); }));
  if (p && p.destino) det.appendChild(adminItem('Destino', function (b) { adminTexto(b, p.destino, 'quebra'); }));
  if (p && p.descricao) det.appendChild(adminItem('Descrição', function (b) { adminTexto(b, p.descricao, 'quebra'); }));
  if (p && p.motivoFalha) det.appendChild(adminItem('Falha', function (b) { adminTexto(b, traduzirMotivo(p.motivoFalha), 'quebra'); }));
  if (p && p.id) det.appendChild(adminItem('ID', function (b) { adminTexto(b, p.id, 'quebra'); }));
  detalheAbrir(document.createElement('div'), det);
  document.getElementById('dt-titulo').textContent = 'Detalhes do repasse';
}
// ---------- Filtros das transações ----------
let adminFiltroStatus = null;
let adminFiltroBandeira = null;
let adminFiltroAssinatura = false;
let adminFiltro3ds = false;
function adminEhAssinatura(p) { return !!(p.assinatura || p.assinaturaId || p.subscription); }
const FLT_STATUS = [
  ['Aprovado', '#27ae60', function (p) { var n = adminStatus(p)[0]; return n === 'Aprovado' || n === 'Capturado'; }],
  ['Reembolsado', '#f39c12', function (p) { return adminStatus(p)[0].indexOf('Reembolsado') === 0; }],
  ['Expirado', '#e74c3c', function (p) { return adminStatus(p)[0] === 'Expirado'; }],
  ['Recusado', '#e74c3c', function (p) { return adminStatus(p)[0] === 'Recusado'; }],
  ['Contestado', '#e74c3c', function (p) { var n = adminStatus(p)[0]; return n === 'Contestado' || n === 'Contestação aceita'; }]
];
function adminItensFiltrados() {
  var lista = adminItens.slice();
  if (adminFiltroStatus) {
    var fs = FLT_STATUS.find(function (f) { return f[0] === adminFiltroStatus; });
    if (fs) lista = lista.filter(fs[2]);
  }
  if (adminFiltroBandeira) {
    lista = lista.filter(function (p) { return adminFiltroBandeira === 'pix' ? p.forma === 'pix' : p.bandeira === adminFiltroBandeira; });
  }
  if (adminFiltroAssinatura) {
    lista = lista.filter(adminEhAssinatura);
  }
  if (adminFiltro3ds) {
    lista = lista.filter(function (p) { return !!p.tresDs; });
  }
  return lista;
}
const adminIconesFiltro = {};
function adminIconeFiltro(k, nome, slug) {
  if (!adminIconesFiltro[k]) {
    adminIconesFiltro[k] = adminImagem('https://cdn.simpleicons.org/' + slug, nome, 'flt-' + k);
  }
  return adminIconesFiltro[k];
}
function adminDesenharFiltros() {
  var box = document.getElementById('admin-filtros');
  if (!box) return;
  box.innerHTML = '';
  if (!adminItens || !adminItens.length) return;
  var chip = function (rotulo, ativo, qtd, extra, clique) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'flt-chip' + (ativo ? ' ativo' : '');
    if (extra) b.appendChild(extra);
    if (rotulo) {
      var t = document.createElement('span');
      t.textContent = rotulo;
      b.appendChild(t);
    } else {
      b.classList.add('so-icone');
    }
    var n = document.createElement('span');
    n.className = 'flt-n';
    n.textContent = String(qtd);
    b.appendChild(n);
    b.onclick = function () { som.clique(); clique(); adminPagina = 1; adminDesenharLista(); };
    return b;
  };
  var grupo = function (titulo, aoLimpar, temFiltro) {
    var g = document.createElement('div');
    g.className = 'flt-grupo';
    var h = document.createElement('div');
    h.className = 'flt-titulo';
    var tt = document.createElement('span');
    tt.textContent = titulo;
    var l = document.createElement('button');
    l.type = 'button';
    l.className = 'flt-limpar' + (temFiltro ? ' visivel' : '');
    l.textContent = 'Limpar';
    l.onclick = function () { som.clique(); aoLimpar(); adminPagina = 1; adminDesenharLista(); };
    h.appendChild(tt);
    h.appendChild(l);
    var c = document.createElement('div');
    c.className = 'flt-chips';
    g.appendChild(h);
    g.appendChild(c);
    box.appendChild(g);
    return c;
  };
  // Assinatura
  var qtdAss = adminItens.filter(adminEhAssinatura).length;
  if (qtdAss || adminFiltroAssinatura) {
    var ca = grupo('Assinatura', function () { adminFiltroAssinatura = false; }, adminFiltroAssinatura);
    var bolAss = document.createElement('span');
    bolAss.className = 'flt-bolinha assinatura';
    ca.appendChild(chip('Assinaturas', adminFiltroAssinatura, qtdAss, bolAss, function () { adminFiltroAssinatura = !adminFiltroAssinatura; }));
  }  // 3DS
  var qtd3ds = adminItens.filter(function (p) { return !!p.tresDs; }).length;
  if (qtd3ds || adminFiltro3ds) {
    var c3 = grupo('3DS', function () { adminFiltro3ds = false; }, adminFiltro3ds);
    var bol3 = document.createElement('span');
    bol3.className = 'flt-bolinha';
    bol3.style.background = '#2980b9';
    c3.appendChild(chip('3DS', adminFiltro3ds, qtd3ds, bol3, function () { adminFiltro3ds = !adminFiltro3ds; }));
  }
  // Status
  var cs = grupo('Status', function () { adminFiltroStatus = null; }, !!adminFiltroStatus);
  FLT_STATUS.forEach(function (f) {
    var qtd = adminItens.filter(f[2]).length;
    if (!qtd && adminFiltroStatus !== f[0]) return;
    var bol = document.createElement('span');
    bol.className = 'flt-bolinha';
    bol.style.background = f[1];
    cs.appendChild(chip(f[0], adminFiltroStatus === f[0], qtd, bol, function () { adminFiltroStatus = adminFiltroStatus === f[0] ? null : f[0]; }));
  });
  // Bandeira: só as que existem nas transações
  var cont = {};
  adminItens.forEach(function (p) {
    var k = p.forma === 'pix' ? 'pix' : (ADMIN_BANDEIRAS[p.bandeira] ? p.bandeira : null);
    if (k) cont[k] = (cont[k] || 0) + 1;
  });
  var chaves = Object.keys(cont);
  if (chaves.length) {
    var cb = grupo('Bandeira', function () { adminFiltroBandeira = null; }, !!adminFiltroBandeira);
    chaves.forEach(function (k) {
      var nome = k === 'pix' ? 'Pix' : k.charAt(0).toUpperCase() + k.slice(1);
      var slug = k === 'pix' ? 'pix' : ADMIN_BANDEIRAS[k];
      var img = adminIconeFiltro(k, nome, slug);
      var chipB = chip('', adminFiltroBandeira === k, cont[k], img, function () { adminFiltroBandeira = adminFiltroBandeira === k ? null : k; });
      chipB.title = nome;
      chipB.setAttribute('aria-label', nome);
      cb.appendChild(chipB);
    });
  }
}
function adminDesenharLista() {
  const lista = document.getElementById('admin-lista');
  const resumo = document.getElementById('admin-resumo');
  lista.innerHTML = '';
  adminDetalhes = {};
  if (!adminItens.length) { lista.textContent = 'Nenhum pagamento ainda.'; resumo.textContent = ''; document.getElementById('admin-filtros').innerHTML = ''; document.getElementById('admin-paginas').innerHTML = ''; return; }
  resumo.innerHTML = '';
  const rsLinha = function (rotulo, valor, data, clique) {
    const l = document.createElement('div');
    l.className = 'rs-linha';
    const a = document.createElement('span');
    a.textContent = rotulo;
    const b = document.createElement('b');
    b.textContent = valor;
    if (data) {
      const dt = document.createElement('span');
      dt.className = 'rs-data';
      dt.textContent = ' (' + data + ')';
      b.appendChild(dt);
    }
    l.appendChild(a);
    l.appendChild(b);
    if (clique) { l.style.cursor = 'pointer'; l.onclick = clique; }
    resumo.appendChild(l);
  };
  const sd = adminSaldo || { disponivel: 0, aReceber: 0, data: null, proximo: null };
  rsLinha('Saldo atual', adminDinheiro(sd.disponivel));
  if (sd.proximo) rsLinha('Próximo depósito', adminDinheiro(sd.proximo.valor), dataUtc(sd.proximo.data) + (sd.proximo.status === 'in_transit' ? ' · a caminho' : ''), function () { adminRepasseDetalhes(sd); });
    else if (sd.aReceber > 0 && sd.data) rsLinha('Próximo depósito', adminDinheiro(sd.aReceber), dataUtc(sd.data), function () { adminRepasseDetalhes(sd); });
  else rsLinha('Próximo depósito', '-');
  rsLinha('Último depósito', sd.ultimo ? adminDinheiro(sd.ultimo.valor) : '-', sd.ultimo ? dataUtc(sd.ultimo.data) : '', sd.ultimo ? function () { adminRepasseDetalhes({ disponivel: sd.disponivel, aReceber: sd.aReceber, proximo: sd.ultimo }); } : null);
  rsLinha('Receber líquido', adminDinheiro(sd.aReceber), sd.data ? dataUtc(sd.data) : '');
  rsLinha('Pagamentos', String(adminItens.length));
  adminDesenharFiltros();
  adminDesenharPaginas();
  const inicio = (adminPagina - 1) * ADMIN_POR_PAGINA;
  const filtrados = adminItensFiltrados();
  const pagina = filtrados.slice(inicio, inicio + ADMIN_POR_PAGINA);
  if (!filtrados.length) { const v = document.createElement('div'); v.className = 'flt-vazio'; v.textContent = 'Nenhuma transação com esse filtro.'; lista.appendChild(v); }
  try {
    pagina.forEach(function (p) {
      const st = adminStatus(p);
      const forma = adminLogoForma(p);
      const el = document.createElement('div');
      el.className = 'pg';
      const linha = document.createElement('div');
      linha.className = 'pg-linha';
      const esq = document.createElement('div');
      esq.className = 'pg-esq';
      const logo = document.createElement('div');
      logo.className = 'pg-logo';
      if (forma) logo.appendChild(adminImagem('https://cdn.simpleicons.org/' + forma[0], forma[1]));
      else logo.textContent = p.forma === 'card' ? '💳' : '•';
      const textos = document.createElement('div');
      const valor = document.createElement('div');
      valor.className = 'pg-valor';
      valor.textContent = adminDinheiro(p.valor);
      const data = document.createElement('div');
      data.className = 'pg-data';
      data.textContent = new Date(p.criado).toLocaleString('pt-BR');
      textos.appendChild(valor);
      textos.appendChild(data);
      esq.appendChild(logo);
      esq.appendChild(textos);
      const selo = document.createElement('span');
      selo.className = 'pg-status ' + st[1];
      selo.textContent = st[0];
      linha.appendChild(esq);
      const dir = document.createElement('div');
      dir.className = 'pg-dir';
      if (p.carteira === 'apple_pay' || p.carteira === 'google_pay') {
        const nomeCarteira = p.carteira === 'apple_pay' ? 'Apple Pay' : 'Google Pay';
        const logoCarteira = document.createElement('div');
        logoCarteira.className = 'pg-carteira';
        logoCarteira.title = nomeCarteira;
        logoCarteira.appendChild(adminImagem('https://cdn.simpleicons.org/' + (p.carteira === 'apple_pay' ? 'applepay' : 'googlepay'), nomeCarteira));
        dir.appendChild(logoCarteira);
      }
      dir.appendChild(selo);
      linha.appendChild(dir);
      const det = document.createElement('div');
      det.className = 'pg-detalhe';
      det.appendChild(adminItem('ID', function (b) { adminTexto(b, p.id, 'quebra'); }));
      det.appendChild(adminItem('Status', function (b) { b.insertAdjacentHTML('beforeend', adminIconeStatus(st[0])); adminTexto(b, st[0], 'st-cor ' + st[1]); }));
      det.appendChild(adminItem('Valor', function (b) { adminTexto(b, adminDinheiro(p.valor)); }));
      if (p.forma !== 'pix') det.appendChild(adminItem('Score', function (b) {
        const nomesRisco = { normal: 'Normal', elevated: 'Médio', highest: 'Arriscado' };
        const corRisco = { normal: 'ok', elevated: 'espera', highest: 'ruim' };
        const nivelRisco = p.nivelRisco || p.riscoNivel || p.risco || p.nivel || '';
        const nomeRisco = nomesRisco[nivelRisco] || '';
        const notaRisco = typeof p.score === 'number' ? p.score : (typeof p.notaRisco === 'number' ? p.notaRisco : null);
        let txt = '-';
        if (notaRisco !== null && nomeRisco) txt = notaRisco + ' (' + nomeRisco + ')';
        else if (notaRisco !== null) txt = String(notaRisco);
        else if (nomeRisco) txt = nomeRisco;
        adminTexto(b, txt, nomeRisco ? 'st-cor ' + corRisco[nivelRisco] : '');
      }));
      det.appendChild(adminItem('Forma de pagamento', function (b) {
        const ehCarteira = p.carteira === 'apple_pay' || p.carteira === 'google_pay';
        if (ehCarteira) {
          const nomeCarteira = p.carteira === 'apple_pay' ? 'Apple Pay' : 'Google Pay';
          b.appendChild(adminImagem('https://cdn.simpleicons.org/' + (p.carteira === 'apple_pay' ? 'applepay' : 'googlepay'), nomeCarteira, 'pg-logo-g'));
          adminTexto(b, '-');
        }
        if (p.tresDs) {
          const i3ds = adminImagem('data:image/svg+xml;utf8,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 28' fill='none'><path d='M16 2 L28 6 V14 C28 20 22 25 16 27 C10 25 4 20 4 14 V6 Z' stroke='#111111' stroke-width='2' stroke-linejoin='round'/><text x='16' y='17' text-anchor='middle' font-size='9' font-weight='700' fill='#111111' font-family='Inter, system-ui, sans-serif'>3DS</text></svg>"), '3DS', 'pg-logo-g');
          i3ds.style.height = '17px';
          i3ds.style.width = 'auto';
          b.appendChild(i3ds);
          adminTexto(b, '-');
        }
        if (forma) {
          const lg = adminImagem('https://cdn.simpleicons.org/' + forma[0], forma[1], 'pg-logo-g');
          if (forma[0] === 'pix') { lg.style.height = '21px'; lg.style.width = 'auto'; }
          if (forma[0] === 'mastercard') { lg.style.width = '26px'; lg.style.height = '20px'; }
          if (forma[0] === 'visa') { lg.style.width = '40px'; lg.style.height = '27px'; }
          b.appendChild(lg);
        } else adminTexto(b, p.forma === 'card' ? 'Cartão' : (p.forma || '-'));
      }));
      if (p.forma !== 'pix') det.appendChild(adminItem('Cartão', function (b) { adminTexto(b, p.final ? '•••• ' + p.final : '-'); }));
      if (p.forma !== 'pix') det.appendChild(adminItem('Nome', function (b) { adminTexto(b, p.nomeCliente || '-'); }));
      if (p.forma !== 'pix') det.appendChild(adminItem('E-mail', function (b) { adminTexto(b, p.emailCliente || '-'); }));
      if (p.forma !== 'pix') det.appendChild(adminItem('Banco', function (b) { adminTexto(b, p.bin ? 'Buscando...' : '-'); if (p.bin) adminBanco(p.bin, b, p.banco ? { nome: p.banco, logo: p.bancoLogo } : null); }));
      if (p.forma !== 'pix') det.appendChild(adminItem('CEP', function (b) {
        const so = String(p.cep || '');
        const fmt = so.length === 8 ? so.slice(0, 5) + '-' + so.slice(5) : so;
        const checks = { pass: 'conferido', fail: 'não confere', unavailable: 'sem retorno', unchecked: 'não verificado' };
        adminTexto(b, fmt ? fmt + (checks[p.cepChecado] ? ' · ' + checks[p.cepChecado] : '') : '-');
        if (so.length === 8) adminCep(so, b);
      }));
      let ipB = null;
      det.appendChild(adminItem('IP', function (b) { ipB = b; adminTexto(b, p.ip || '-'); }));
      det.appendChild(adminItem('Local', function (b) { adminTexto(b, p.local || '-'); if (p.ip) adminLocal(p.ip, b); }));
      let vpnB = null;
      vpnB = document.createElement('span');
      det.appendChild(adminItem('Dispositivo', function (b) {
        const nome = p.dispositivo || '-';
        const marcas = { Apple: 'apple', Samsung: 'samsung', Google: 'google', Xiaomi: 'xiaomi', Motorola: 'motorola', LG: 'lg', Windows: 'windows', Linux: 'linux', Chromebook: 'googlechrome' };
        const mk = Object.keys(marcas).find(function (k) { return nome.indexOf(k) === 0; });
        if (mk) {
          const lg = document.createElement('img');
          lg.src = 'https://cdn.simpleicons.org/' + marcas[mk];
          lg.alt = mk;
          lg.style.cssText = 'height:16px;width:auto;margin-right:-3px;vertical-align:middle;flex-shrink:0;';
          if (mk === 'Apple' && document.documentElement.getAttribute('data-tema') === 'escuro') lg.style.filter = 'invert(1)';
          lg.onerror = function () { lg.style.display = 'none'; };
          b.appendChild(lg);
        }
        const curto = abreviar(nome, 28);
        const t = document.createElement('span');
        t.className = 'banco-nome';
        t.textContent = curto;
        t.title = nome;
        let aberto = false;
        t.onclick = function (ev) {
          ev.stopPropagation();
          aberto = !aberto;
          t.textContent = aberto ? nome : curto;
          t.classList.toggle('aberto', aberto);
        };
        b.appendChild(t);
      }));
                        if (p.motivo) det.appendChild(adminItem('Motivo', function (b) { const tm = traduzirMotivo(p.motivo); const pt = tm === p.motivo ? 'Pagamento não autorizado' : tm; adminTexto(b, pt, 'st-cor ruim'); b.title = pt; }));
      const reembolsosCaixas = [];
      (p.reembolsos || []).forEach(function (rf, idxRf) {
        const caixa = document.createElement('div');
        caixa.className = 'pg-detalhe pg-rf';
        const stMapa = { succeeded: ['Concluído', 'ok'], pending: ['Pendente', 'espera'], requires_action: ['Pendente', 'espera'], failed: ['Falhou', 'ruim'], canceled: ['Cancelado', 'ruim'] };
        const sr = stMapa[rf.status] || [rf.status, 'espera'];
        caixa.appendChild(adminItem('Reembolso #' + (idxRf + 1), function (b) { adminTexto(b, adminDinheiro(rf.valor)); const s = document.createElement('span'); s.className = 'pg-status ' + sr[1]; s.textContent = sr[0]; b.appendChild(s); }));
        caixa.appendChild(adminItem('Data', function (b) { adminTexto(b, new Date(rf.criado).toLocaleString('pt-BR')); }));
        caixa.appendChild(adminItem('Código', function (b) { adminTexto(b, rf.id, 'quebra'); }));
        caixa.appendChild(adminItem((rf.tipoArn || 'ARN').toUpperCase(), function (b) { adminTexto(b, rf.arn || 'Ainda não liberado pelo banco', 'quebra'); }));
        if (rf.motivoFalha) caixa.appendChild(adminItem('Falha', function (b) { adminTexto(b, FALHA_REEMBOLSO[rf.motivoFalha] || rf.motivoFalha, 'quebra'); }));
        reembolsosCaixas.push(caixa);
            });
      if (adminEhAssinatura(p)) {
        const caixaAs = document.createElement('div');
        caixaAs.className = 'pg-detalhe pg-rf';
        const u = { day: 'dia(s)', week: 'semana(s)', month: 'mês(es)', year: 'ano(s)' };
        const iv = p.intervalo || 1;
        const un = u[p.unidade] || p.unidade || '';
        caixaAs.appendChild(adminItem('Assinatura', function (b) { adminTexto(b, p.assinaturaId || p.assinatura || '-', 'quebra'); }));
        caixaAs.appendChild(adminItem('Cartão cadastrado', function (b) {
          if (p.temCartao && p.final) {
            const nomeB = String(p.bandeira || '').toLowerCase();
            adminTexto(b, '•••• ' + p.final);
            const lx = document.createElement('button');
            lx.type = 'button';
            lx.className = 'pg-lixeira';
            lx.title = 'Excluir cartão';
            lx.setAttribute('aria-label', 'Excluir cartão');
            lx.innerHTML = `<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6'/></svg>`;
            lx.onclick = function () { adminExcluirCartao(p, lx); };
            b.appendChild(lx);
          } else { adminTexto(b, '-'); }
        }));
        caixaAs.appendChild(adminItem('Recorrência', function (b) { adminTexto(b, 'A cada ' + iv + ' ' + un); }));
        caixaAs.appendChild(adminItem('Dia da cobrança', function (b) { adminTexto(b, new Date(p.criado).toLocaleDateString('pt-BR')); }));
        if (p.proxima) caixaAs.appendChild(adminItem('Próxima cobrança', function (b) { adminTexto(b, dataUtc(p.proxima)); }));
        reembolsosCaixas.push(caixaAs);
      }
      det._rfCaixas = reembolsosCaixas;
      if (p.status === 'requires_capture') {
        const areaCap = document.createElement('div');
        areaCap.className = 'pg-botoes';
        const botaoCap = document.createElement('button');
        botaoCap.type = 'button';
        botaoCap.className = 'admin-botao pg-btn-verde';
        botaoCap.textContent = 'Capturar';
        botaoCap.onclick = function () { adminCapturar(p, botaoCap); };
        const botaoLib = document.createElement('button');
        botaoLib.type = 'button';
        botaoLib.className = 'admin-botao pg-btn-vermelho';
        botaoLib.textContent = 'Liberar';
        botaoLib.onclick = function () { adminLiberar(p, botaoLib); };
        areaCap.appendChild(botaoCap);
        areaCap.appendChild(botaoLib);
        reembolsosCaixas.push(areaCap);
      }
                  if (adminEhAssinatura(p)) {
        const areaAs = document.createElement('div');
        areaAs.className = 'pg-botoes';
        const temCar = !!(p.temCartao && p.final);
        const mk = function (texto, classe, onclick, desligado) {
          const x = document.createElement('button');
          x.type = 'button';
          x.className = 'admin-botao ' + classe;
          x.textContent = texto;
          x.disabled = !!desligado;
          x.onclick = onclick;
          return x;
        };
        if (!temCar) {
          areaAs.appendChild(mk('Cadastrar forma de pagamento', 'pg-btn-azul', function () { adminCadastrarCartao(p); }, false));
        }
        areaAs.appendChild(mk('Cobrar agora', 'pg-btn-verde', function (ev) { adminAntecipar(p, ev.currentTarget); }, !temCar));
        areaAs.appendChild(mk('Alterar recorrência', 'pg-btn-cinza', function (ev) { adminAlterarRecorrencia(p, ev.currentTarget); }, !temCar));
        areaAs.appendChild(mk('Cancelar assinatura', 'pg-btn-vermelho', function (ev) { adminCancelarAssinatura(p, ev.currentTarget); }, false));
        ccMontarBotoes(areaAs, p, temCar);
        reembolsosCaixas.push(areaAs);
      }
      if (p.disputa && (p.disputa.status === 'needs_response' || p.disputa.status === 'warning_needs_response')) {
        const areaDisp = document.createElement('div');
        areaDisp.className = 'pg-botoes';
        const botaoDisp = document.createElement('button');
        botaoDisp.type = 'button';
        botaoDisp.className = 'admin-botao pg-btn-vermelho';
        botaoDisp.textContent = 'Aceitar disputa';
        botaoDisp.onclick = function () { adminAceitarDisputa(p, botaoDisp); };
        areaDisp.appendChild(botaoDisp);
        reembolsosCaixas.push(areaDisp);
      }
      if (p.status === 'succeeded' && p.reembolsado < p.valor && !p.disputa) {
        const restante = Math.round((p.valor - p.reembolsado) * 100) / 100;
        const area = document.createElement('div');
        area.className = 'pg-detalhe pg-reembolso';
        const rot = document.createElement('label');
        rot.textContent = 'Reembolso (máximo ' + adminDinheiro(restante) + ')';
        rot.style.margin = '0 0 8px';
        const campoLinha = document.createElement('div');
        campoLinha.className = 'linha-campo';
        const campo = document.createElement('input');
        campo.type = 'number';
        campo.min = '0.01';
        campo.max = String(restante);
        campo.step = '0.01';
        campo.value = restante.toFixed(2);
        const botao = document.createElement('button');
        botao.type = 'button';
        botao.className = 'admin-botao';
        botao.textContent = 'Reembolsar';
        const aviso = document.createElement('div');
        aviso.className = 'pg-msg';
        const peq = document.createElement('small');
        peq.textContent = 'Deixe o valor cheio para reembolso total, ou diminua para reembolso parcial.';
        botao.onclick = function () { adminReembolsar(p, campo, botao, aviso, restante); };
        campoLinha.appendChild(campo);
        campoLinha.appendChild(botao);
        area.appendChild(rot);
        area.appendChild(campoLinha);
        area.appendChild(peq);
        area.appendChild(aviso);
        reembolsosCaixas.push(area);
          }
            const carregarVpn = function () {
        if (vpnB && p.ip && !vpnB.dataset.ok) {
          vpnB.dataset.ok = '1';
          (window.cacheIp && window.cacheIp[p.ip] ? Promise.resolve(window.cacheIp[p.ip]) : fetch('/api/ip?ip=' + encodeURIComponent(p.ip)).then(function (r) { return r.json(); })).then(function (d) {
            vpnB.textContent = '';
            if (ipB && d && d.historico) {
              const pt = [];
              if (d.historico.disputas > 0) pt.push('já teve disputa');
              if (d.historico.recusas > 0) pt.push('já teve recusa');
              if (pt.length) { const h = document.createElement('span'); h.textContent = ' (' + pt.join(', ') + ')'; h.style.color = 'var(--vermelho)'; ipB.appendChild(h); }
            }
            if (ipB && d && d.vpn === true) { const v = document.createElement('b'); v.textContent = ' VPN'; v.style.color = 'var(--vermelho)'; ipB.appendChild(v); }
            adminTexto(vpnB, d && d.vpn === true ? 'Sim' : (d && d.vpn === false ? 'Não' : '-'));
            if (ipB) {
              ipB.title = ipB.textContent;
              ipB.style.cssText += ';display:block;min-width:0;max-width:100%;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
            }
          }).catch(function () { vpnB.textContent = '-'; });
        }
      };
      linha.onclick = function () {
        som.clique();
        detalheAbrir(el, det, adminDinheiro(p.valor) + ' · ' + st[0]);
      };
      carregarVpn();
      el.appendChild(linha);
      el.appendChild(det);
      (det._rfCaixas || []).forEach(function (c) { el.appendChild(c); });
      lista.appendChild(el);
      adminDetalhes[p.id] = { el: el, det: det, titulo: adminDinheiro(p.valor) + ' · ' + st[0] };
    });
  } catch (e) { adminErro.textContent = e.message; }
}
// Banco: nome com no máximo 40 letras e três pontinhos; o nome inteiro aparece ao passar o mouse ou tocar
async function adminBanco(bin, b, salvo) {
  try {
    let d;
    if (salvo && salvo.nome) {
      d = { banco: salvo.nome, logo: salvo.logo, pais: '' };
    } else {
      const r = await fetch('/api/banco?bin=' + bin);
      d = await r.json();
      if (!r.ok) d = {};
    }
    b.textContent = '';
    if (!d.banco) { adminTexto(b, 'Não identificado'); return; }
    if (d.logo) b.appendChild(adminImagem(d.logo, d.banco));
    const nome = d.banco + (d.pais ? ' · ' + d.pais : '');
    const curto = abreviar(nome, 40);
    const t = document.createElement('span');
    t.className = 'banco-nome';
    t.textContent = curto;
    t.title = nome;
    let aberto = false;
    t.onclick = function (ev) {
      ev.stopPropagation();
      aberto = !aberto;
      t.textContent = aberto ? nome : curto;
      t.classList.toggle('aberto', aberto);
    };
    b.appendChild(t);
  } catch (e) { b.textContent = ''; adminTexto(b, '-'); }
}
async function adminLocal(ip, b) {
  try {
    const r = await fetch('https://ipwho.is/' + encodeURIComponent(ip));
    const g = await r.json();
    if (!g || g.success === false) return;
    const src = bandeiraDoLocal(g);
    if (src) b.insertBefore(adminImagem(src, g.country_code || '', 'bandeira'), b.firstChild);
  } catch (e) {}
}
async function adminCep(cep, b) {
  try {
    const r = await fetch('https://viacep.com.br/ws/' + cep + '/json/');
    const d = await r.json();
    if (d.erro || !d.uf) return;
    b.insertBefore(adminImagem('https://cdn.jsdelivr.net/gh/akagabi/bandeira-dos-estados-do-brasil@master/' + String(d.uf).toLowerCase() + '.svg', d.uf, 'bandeira'), b.firstChild);
    adminTexto(b, d.localidade + ', ' + d.uf);
  } catch (e) {}
}
// ---------- Tela de reembolso: laranja carregando, verde concluído, vermelho com X ----------
function rbAbrir(estado, titulo, texto, fechar) {
  const m = document.getElementById('reembolso-modal');
  m.className = 'aberto ' + estado;
  document.getElementById('rb-titulo').textContent = titulo;
  document.getElementById('rb-texto').textContent = texto || '';
  const ic = document.getElementById('rb-icone');
  if (estado === 'carregando') ic.innerHTML = `<div class='roda'></div>`;
  else if (estado === 'ok') ic.innerHTML = `<svg viewBox='0 0 120 120'><circle cx='60' cy='60' r='54' fill='#fff'/><path class='traco' pathLength='100' d='M36 62 L54 80 L86 44'/></svg>`;
  else ic.innerHTML = `<svg viewBox='0 0 120 120'><circle cx='60' cy='60' r='54' fill='#fff'/><g class='xg'><path class='traco' pathLength='100' d='M42 42 L78 78 M78 42 L42 78'/></g></svg>`;
  const mostrarFechar = typeof fechar === 'boolean' ? fechar : estado !== 'carregando';
  document.getElementById('rb-fechar').style.display = mostrarFechar ? 'block' : 'none';
}
// Atualiza a lista e os detalhes por trás da tela colorida, para o resultado só aparecer com tudo já atualizado
async function rbAtualizarAntes(id) {
  const paginaAntes = adminPagina;
  try { await adminCarregar(); } catch (e) {}
  adminPagina = paginaAntes;
  adminDesenharLista();
  detalheOrigem = null;
  detalheNo = null;
    const y = id ? adminDetalhes[id] : null;
  if (!y && id && window.adminExtrato && filtroExtrato === 'assinaturas') {
    const lst = document.getElementById('admin-lista');
    const alvo = Array.prototype.find.call(lst.querySelectorAll('.pg'), function (n) { return n.textContent.indexOf(id) !== -1; });
    if (alvo) { const ln = alvo.querySelector('.pg-linha'); if (ln) ln.click(); return; }
  }
  if (y) detalheAbrir(y.el, y.det, y.titulo);
  else document.getElementById('detalhe-modal').classList.remove('aberto');
}
document.getElementById('rb-fechar').onclick = function () {
  som.clique();
  document.getElementById('reembolso-modal').className = '';
};
// Reembolso pendente: confere a cada 4 segundos até virar verde ou vermelho
async function rbAcompanhar(id, v) {
  for (let i = 0; i < 4; i++) {
    await espera(4000);
    if (!document.getElementById('reembolso-modal').classList.contains('aberto')) return;
    try {
      const r = await fetch('/api/admin-pagamentos', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + adminToken }, body: JSON.stringify({ acao: 'consultar', id: id }) });
      const d = await r.json();
      if (!r.ok) { som.erro(); rbAbrir('erro', 'Reembolso não concluído', 'Motivo: ' + (traduzirMotivo(d.erro) || d.erro || 'erro desconhecido') + '.'); return; }
      if (d.status === 'succeeded') {
        await rbAtualizarAntes(rbUltimoId);
        som.sucesso();
        rbAbrir('ok', 'Reembolso concluído', 'O reembolso de ' + adminDinheiro(v) + ' foi concluído.');
        return;
      }
      if (d.status === 'failed' || d.status === 'canceled') {
        som.erro();
        rbAbrir('erro', 'Reembolso não concluído', 'O reembolso falhou.' + (d.motivoFalha ? ' Motivo: ' + (FALHA_REEMBOLSO[d.motivoFalha] || d.motivoFalha) + '.' : ''));
        return;
      }
    } catch (e) {}
  }
  som.erro();
  rbAbrir('erro', 'Reembolso não concluído', 'Motivo: o banco ainda não confirmou o reembolso de ' + adminDinheiro(v) + '. Confira mais tarde.');
}
// ---------- Saque: escolher o valor, confirmar, laranja carregando, verde concluído, vermelho com motivo ----------
const sqModal = document.getElementById('saque-modal');
let sqRecarregar = false;
function sqEstado(estado, titulo, texto) {
  sqModal.className = 'aberto ' + estado;
  document.getElementById('sq-titulo').textContent = titulo;
  document.getElementById('sq-texto').textContent = texto || '';
  const ic = document.getElementById('sq-icone');
  const SORRISO = `<svg class='carinha' viewBox='0 0 120 120' fill='none' stroke='currentColor' stroke-width='7' stroke-linecap='round' stroke-linejoin='round'><circle cx='60' cy='60' r='52'/><circle cx='42' cy='50' r='3' fill='currentColor'/><circle cx='78' cy='50' r='3' fill='currentColor'/><path d='M40 70 Q60 92 80 70'/></svg>`;
  const TRISTE = `<svg class='carinha' viewBox='0 0 120 120' fill='none' stroke='currentColor' stroke-width='7' stroke-linecap='round' stroke-linejoin='round'><circle cx='60' cy='60' r='52'/><circle cx='42' cy='50' r='3' fill='currentColor'/><circle cx='78' cy='50' r='3' fill='currentColor'/><path d='M40 84 Q60 64 80 84'/></svg>`;
  if (estado === 'carregando') ic.innerHTML = `<div class='btn-carrega'><div class='roda'></div></div>`;
  else if (estado === 'ok') ic.innerHTML = `<svg viewBox='0 0 120 120'><circle cx='60' cy='60' r='54' fill='#fff'/><path class='traco' pathLength='100' d='M36 62 L54 80 L86 44'/></svg>`;
  else if (estado === 'escolher') ic.innerHTML = SORRISO;
  else if (estado === 'recusado' || estado === 'semsaldo') ic.innerHTML = TRISTE;
  else ic.innerHTML = '';
}
function sqFechar() {
  sqModal.className = '';
  if (sqRecarregar) {
    sqRecarregar = false;
    const paginaAntes = adminPagina;
    adminCarregar().then(function () { adminPagina = paginaAntes; adminDesenharLista(); });
  }
}
document.getElementById('admin-sacar').onclick = function () {
  som.clique();
  const disp = adminSaldo ? Number(adminSaldo.disponivel) || 0 : 0;
  sqRecarregar = false;
  if (disp <= 0) { sqEstado('semsaldo', 'Sem saldo para sacar', 'O saldo disponível está zerado agora.'); return; }
  sqEstado('escolher', 'Sacar saldo', 'O dinheiro vai para a conta bancária cadastrada na Stripe.');
  const campo = document.getElementById('sq-valor');
  campo.max = String(disp);
  campo.value = disp.toFixed(2);
  document.getElementById('sq-disp').textContent = 'Saldo disponível: ' + adminDinheiro(disp) + '. Pode escolher um valor menor.';
};
document.getElementById('sq-confirmar').onclick = async function () {
  const disp = Math.round((adminSaldo ? Number(adminSaldo.disponivel) || 0 : 0) * 100) / 100;
  const v = Math.round(Number(String(document.getElementById('sq-valor').value).replace(',', '.')) * 100) / 100;
  if (!v || v <= 0 || v > disp) {
    document.getElementById('sq-disp').textContent = 'Valor inválido. O máximo é ' + adminDinheiro(disp) + '.';
    som.aviso();
    return;
  }
  som.clique();
  if (!confirm('Confirmar saque de ' + adminDinheiro(v) + '?')) return;
  sqRecarregar = true;
  sqEstado('carregando', 'Sacando...', 'Aguarde, não feche esta tela.');
  try {
    const r = await fetch('/api/admin-pagamentos', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + adminToken }, body: JSON.stringify({ acao: 'sacar', valor: v }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'Não foi possível sacar');
    if (d.status === 'failed' || d.status === 'canceled') {
      som.erro();
      sqEstado('recusado', 'Saque não concluído', traduzirMotivo(d.motivoFalha) || 'O saque foi recusado.');
    } else {
      som.sucesso();
      sqEstado('ok', 'Saque solicitado', adminDinheiro(v) + ' a caminho da sua conta.' + (d.chegada ? ' Chegada prevista: ' + dataUtc(d.chegada) + '.' : ''));
    }
  } catch (e) {
    som.erro();
    sqEstado('recusado', 'Saque não concluído', traduzirMotivo(e.message));
  }
};
document.getElementById('sq-cancelar').onclick = function () { som.clique(); sqFechar(); };
document.getElementById('sq-x').onclick = function () { som.clique(); sqFechar(); };
document.getElementById('sq-fechar').onclick = function () { som.clique(); sqFechar(); };
sqModal.onclick = function (e) { if (e.target === this && (this.classList.contains('escolher') || this.classList.contains('semsaldo') || this.classList.contains('recusado'))) sqFechar(); };
// X mais grosso nos botões de fechar
const XGROSSO = `<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='3.4' stroke-linecap='round'><path d='M6 6 L18 18 M18 6 L6 18'/></svg>`;
document.getElementById('sq-x').innerHTML = XGROSSO;
document.getElementById('dt-fechar').innerHTML = XGROSSO;
document.getElementById('btn-atualizar').onclick = function () {
  if (this.dataset.ocupado) return;
  this.dataset.ocupado = '1';
  const botao = this;
  som.clique();
  const a = document.getElementById('seu-ip');
  const l = document.getElementById('seu-local');
  a.classList.add('oculto-ip');
  l.classList.add('oculto-ip');
  meuDispositivo = detectarDispositivo();
  const fade = new Promise(function (ok) { setTimeout(ok, 900); });
  fade.then(function () { return buscarIpLocal(0); }).then(function () {
    a.classList.remove('oculto-ip');
    l.classList.remove('oculto-ip');
    delete botao.dataset.ocupado;
  });
};
/// Ícone de status da conta ao lado de Pagamentos
document.addEventListener('click', function () {
  const c = document.getElementById('admin-conta');
  if (c) c.classList.remove('dica-aberta');
});
function adminContaDesenhar(estado, erro) {
  const el = document.getElementById('admin-conta');
  if (!el) return;
  el.className = '';
  el.innerHTML = '';
  el.onclick = null;
  el.onmouseenter = null;
  el.onmouseleave = null;
  el.removeAttribute('title');
  if (!estado) { el.style.display = 'none'; return; }
  const mapa = {
    ok: ['c-ok', 'Conta em dia'],
    documentos: ['c-doc', 'A Stripe solicitou documentos'],
    bloqueada: ['c-bloq', 'Conta restrita']
    };
  const m = mapa[estado] || ['c-desc', 'Status da conta indisponível'];
  el.classList.add(m[0]);
  el.style.display = 'flex';
  const glifo = estado === 'bloqueada' ? 'M9 9 L15 15 M15 9 L9 15' : (estado === 'documentos' ? 'M12 7 V13 M12 16.5 V17' : 'M7.5 12.5 L10.5 15.5 L16.5 9');
  el.innerHTML = "<svg viewBox='0 0 24 24' fill='none'><circle class='c' cx='12' cy='12' r='10'/><path class='g' d='" + glifo + "' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/></svg><span class='conta-dica'></span>";
  el.querySelector('.conta-dica').textContent = m[1];
  el.onmouseenter = function () { el.classList.add('dica-aberta'); };
  el.onmouseleave = function () { el.classList.remove('dica-aberta'); };
  el.onclick = function (e) { e.stopPropagation(); el.classList.toggle('dica-aberta'); };
}
// // Paginação da lista de pagamentos
function adminDesenharPaginas() {
  const box = document.getElementById('admin-paginas');
  box.innerHTML = '';
  const total = Math.ceil(adminItensFiltrados().length / ADMIN_POR_PAGINA);
  if (total <= 1) return;
  const MAX_BOTOES = 5;
  let ini = Math.max(1, adminPagina - Math.floor(MAX_BOTOES / 2));
  let fim = ini + MAX_BOTOES - 1;
  if (fim > total) { fim = total; ini = Math.max(1, fim - MAX_BOTOES + 1); }
  for (let i = ini; i <= fim; i++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'admin-pag' + (i === adminPagina ? ' ativa' : '');
    b.textContent = String(i);
    b.onclick = function () { if (adminPagina === i) return; som.clique(); adminPagina = i; adminDesenharLista(); };
    box.appendChild(b);
  }
}
document.getElementById('dt-fechar').onclick = function () { som.clique(); detalheFechar(); };
document.getElementById('detalhe-modal').onclick = function (e) { if (e.target === this) { som.clique(); detalheFechar(); } };
// Reembolsar: tela laranja carregando, verde quando concluir
async function adminReembolsar(p, campo, botao, aviso, restante) {
  aviso.textContent = '';
  const v = Math.round(Number(String(campo.value).replace(',', '.')) * 100) / 100;
  if (!v || v <= 0 || v > restante) {
    som.erro();
    aviso.textContent = 'Valor inválido. O máximo é ' + adminDinheiro(restante) + '.';
    return;
  }
  if (!confirm('Confirmar o reembolso de ' + adminDinheiro(v) + '?')) return;
  botao.disabled = true;
  rbUltimoId = p.id;
  rbAbrir('carregando', 'Reembolsando...', 'Aguarde, não feche esta tela.');
  som.enviar();
  try {
    const r = await fetch('/api/admin-pagamentos', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + adminToken }, body: JSON.stringify({ id: p.id, valor: v }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'Não foi possível reembolsar');
    await espera(1500);
    if (d.status === 'succeeded') {
      await rbAtualizarAntes(p.id);
      som.sucesso();
      vibrar([60, 40, 60]);
      rbAbrir('ok', 'Reembolso concluído', 'O reembolso de ' + adminDinheiro(v) + ' foi concluído.');
    } else if (d.status === 'failed' || d.status === 'canceled') {
      som.erro();
      vibrar([200, 80, 200]);
      rbAbrir('erro', 'Reembolso não concluído', 'O reembolso falhou.' + (d.motivoFalha ? ' Motivo: ' + (FALHA_REEMBOLSO[d.motivoFalha] || d.motivoFalha) + '.' : ''));
    } else {
      rbAcompanhar(d.id, v);
    }
  } catch (e) {
    som.erro();
    vibrar([200, 80, 200]);
    rbAbrir('erro', 'Reembolso não concluído', 'Motivo: ' + (traduzirMotivo(e.message) || e.message) + '.');
  }
  botao.disabled = false;
}
// Liberar: tela vermelha o tempo todo, carregando e concluído
async function adminLiberar(p, botao) {
  if (!confirm('Confirmar a liberação de ' + adminDinheiro(p.valor) + ' ao cliente?')) return;
  botao.disabled = true;
  rbUltimoId = p.id;
  rbAbrir('erro', 'Liberando...', 'Aguarde, não feche esta tela.', false);
  document.getElementById('rb-icone').innerHTML = `<div class='roda'></div>`;
  som.enviar();
  try {
    const r = await fetch('/api/admin-pagamentos', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + adminToken }, body: JSON.stringify({ acao: 'liberar', id: p.id }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'Não foi possível liberar');
    await espera(1500);
    await rbAtualizarAntes(p.id);
    if (d.status === 'canceled') {
      som.sucesso();
      vibrar([60, 40, 60]);
      rbAbrir('erro', 'Valor liberado', adminDinheiro(p.valor) + ' devolvido ao cliente.');
      document.getElementById('rb-icone').innerHTML = `<svg viewBox='0 0 120 120'><circle cx='60' cy='60' r='54' fill='#fff'/><path class='traco' pathLength='100' d='M36 62 L54 80 L86 44' style='stroke:var(--vermelho)'/></svg>`;
    } else {
      som.erro();
      vibrar([200, 80, 200]);
      rbAbrir('erro', 'Liberação não concluída', 'Não foi possível liberar o valor.');
    }
  } catch (e) {
    som.erro();
    vibrar([200, 80, 200]);
    rbAbrir('erro', 'Liberação não concluída', 'Motivo: ' + (traduzirMotivo(e.message) || e.message) + '.');
  }
  botao.disabled = false;
}
// Aceitar disputa: laranja carregando, verde quando a Stripe confirmar, vermelho se não
async function adminAceitarDisputa(p, botao) {
  if (!confirm('Aceitar a disputa de ' + adminDinheiro(p.valor) + '? Isso é definitivo e você perde o valor.')) return;
  botao.disabled = true;
  rbUltimoId = p.id;
  rbAbrir('carregando', 'Aceitando disputa...', 'Aguarde, não feche esta tela.', false);
  som.enviar();
  try {
    const r = await fetch('/api/admin-pagamentos', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + adminToken }, body: JSON.stringify({ acao: 'aceitar-disputa', id: p.id }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'Não foi possível aceitar a disputa');
    let final = d.status || '';
    for (let i = 0; i < 8 && final !== 'lost' && final !== 'won'; i++) {
      await espera(3000);
      const r2 = await fetch('/api/admin-pagamentos', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + adminToken }, body: JSON.stringify({ acao: 'consultar-disputa', id: p.id }) });
      const d2 = await r2.json();
      if (r2.ok) final = d2.status || final;
    }
    await rbAtualizarAntes(p.id);
    if (final === 'lost') {
      som.sucesso();
      vibrar([60, 40, 60]);
      rbAbrir('ok', 'Disputa aceita', 'Contestação aceita com sucesso.');
      fogos();
    } else {
      som.erro();
      vibrar([200, 80, 200]);
      rbAbrir('erro', 'Disputa não aceita', 'A Stripe ainda não confirmou. Confira mais tarde.');
    }
  } catch (e) {
    som.erro();
    vibrar([200, 80, 200]);
    rbAbrir('erro', 'Disputa não aceita', 'Motivo: ' + (traduzirMotivo(e.message) || e.message) + '.');
  }
  botao.disabled = false;
}
  // Capturar: tela laranja carregando, verde com confete quando capturar
async function adminCapturar(p, botao) {
  if (!confirm('Confirmar a captura de ' + adminDinheiro(p.valor) + '?')) return;
  botao.disabled = true;
  rbUltimoId = p.id;
  rbAbrir('carregando', 'Capturando...', 'Aguarde, não feche esta tela.');
  som.enviar();
  try {
    const r = await fetch('/api/admin-pagamentos', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + adminToken }, body: JSON.stringify({ acao: 'capturar', id: p.id }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'Não foi possível capturar');
    await espera(1500);
    await rbAtualizarAntes(p.id);
    if (d.status === 'succeeded') {
      som.sucesso();
      vibrar([60, 40, 60]);
      rbAbrir('ok', 'Pagamento capturado', adminDinheiro(p.valor) + ' capturado com sucesso.');
      fogos();
    } else {
      som.erro();
      vibrar([200, 80, 200]);
      rbAbrir('erro', 'Captura não concluída', 'O valor foi devolvido ao cliente.');
    }
  } catch (e) {
    som.erro();
    vibrar([200, 80, 200]);
    rbAbrir('erro', 'Captura não concluída', 'O valor foi devolvido ao cliente. Motivo: ' + (traduzirMotivo(e.message) || e.message) + '.');
  }
  botao.disabled = false;
}
// Esconde os botões do canto (tema, Sair, Voltar) enquanto a tela de reembolso estiver aberta
(function () {
  const modal = document.getElementById('reembolso-modal');
  const ids = ['tema', 'btn-admin', 'btn-voltar'];
  function ajustar() {
    const aberto = modal.classList.contains('aberto');
    ids.forEach(function (id) {
      const el = document.getElementById(id);
      if (!el) return;
      if (aberto) { el.dataset.rbOculto = '1'; el.style.visibility = 'hidden'; el.style.pointerEvents = 'none'; }
      else if (el.dataset.rbOculto) { delete el.dataset.rbOculto; el.style.visibility = ''; el.style.pointerEvents = ''; }
    });
  }
  new MutationObserver(ajustar).observe(modal, { attributes: true, attributeFilter: ['class'] });
  ajustar();
  new MutationObserver(function () {
  if (adminModal.classList.contains('aberto')) return;
  const cx = document.querySelector('.caixa');
  cx.classList.remove('entrando');
  void cx.offsetWidth;
  cx.classList.add('entrando');
}).observe(adminModal, { attributes: true, attributeFilter: ['class'] });
})();

// Assinatura: sai suave e o texto do botão troca com animação
(function () {
  const chk = document.getElementById('assinar');
  const area = document.getElementById('area-assinatura');
  let anim = null;
  function trocarTexto(novo) {
    const velho = botaoPagar.textContent;
    if (velho === novo) return;
    botaoPagar.textContent = '';
    const s = document.createElement('span');
    s.style.display = 'inline-block';
    s.textContent = velho;
    botaoPagar.appendChild(s);
    const saida = s.animate([{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-8px)' }], { duration: 160, easing: 'ease-in' });
    saida.onfinish = function () {
      s.textContent = novo;
      s.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 220, easing: 'ease-out' });
    };
  }
  chk.onchange = function () {
    som.clique();
    const ligado = chk.checked;
    if (anim) { anim.cancel(); anim = null; area.style.overflow = ''; }
    if (ligado) {
      area.style.display = 'block';
    } else {
      const h = area.offsetHeight;
      area.style.overflow = 'hidden';
      anim = area.animate([{ opacity: 1, height: h + 'px' }, { opacity: 0, height: '0px' }], { duration: 350, easing: 'ease' });
      anim.onfinish = function () { area.style.display = 'none'; area.style.overflow = ''; anim = null; };
    }
    trocarTexto(textoBotao(metodo));
    resumoAssinatura();
  };
})();
// Lista aparece suave ao clicar num filtro ou na barra de páginas
(function () {
  let animar = false;
  ['admin-filtros', 'admin-paginas'].forEach(function (id) {
    document.getElementById(id).addEventListener('click', function () {
      animar = true;
      setTimeout(function () { animar = false; }, 0);
    }, true);
  });
  const original = adminDesenharLista;
  adminDesenharLista = function () {
    original.apply(this, arguments);
    if (!animar) return;
    animar = false;
    const l = document.getElementById('admin-lista');
    l.classList.remove('lista-anim');
    void l.offsetWidth;
    l.classList.add('lista-anim');
  };
})();
// Extratos: pagamentos (padrão), depósitos e tarifas
(function () {
  let filtroExtrato = 'pagamentos';
  window.extratoVoltar = function () { filtroExtrato = 'pagamentos'; };
  const CORES = { pagamentos: '#8a8f98', assinaturas: '#820ad1', depositos: '#27ae60', tarifas: '#e74c3c' };
  const NOMES = { pagamentos: 'Pagamentos', assinaturas: 'Assinaturas', depositos: 'Depósitos', tarifas: 'Tarifas' };
  const SVG = function (d) { return "<svg viewBox='0 0 24 24' width='22' height='22' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>" + d + '</svg>'; };
  const ICONES = {
    pagamentos: SVG("<rect x='2' y='5' width='20' height='14' rx='3'/><path d='M2 10h20'/>"),
    assinaturas: SVG("<path d='M20 11a8 8 0 0 0-14-4M4 4v4h4'/><path d='M4 13a8 8 0 0 0 14 4M20 20v-4h-4'/>"),
    depositos: SVG("<path d='M3 10l9-6 9 6'/><path d='M5 10v8M9.5 10v8M14.5 10v8M19 10v8'/><path d='M3 21h18'/>"),
    tarifas: SVG("<path d='M19 5L5 19'/><circle cx='7' cy='7' r='2.5'/><circle cx='17' cy='17' r='2.5'/>")
  };
  const STATUS_DEP = { paid: ['Pago', 'ok'], pending: ['Pendente', 'espera'], in_transit: ['A caminho', 'espera'], canceled: ['Cancelado', 'cinza'], failed: ['Falhou', 'ruim'] };
  const STATUS_BT = { available: 'Debitado', pending: 'Pendente' };
  const STATUS_AS = { active: ['Ativa', 'ok'], trialing: ['Em teste', 'espera'], past_due: ['Atrasada', 'ruim'], unpaid: ['Não paga', 'ruim'], canceled: ['Cancelada', 'ruim'], incomplete: ['Incompleta', 'espera'], incomplete_expired: ['Expirada', 'ruim'], not_started: ['Agendada', 'espera'], paused: ['Pausada', 'cinza'] };
  const dinheiro = function (v) { return adminDinheiro(Math.abs(v)); };
  const dados = function () { return window.adminExtrato || { depositos: [], tarifas: [], transacoes: [] }; };
  const dh = function (ms) { return new Date(ms).toLocaleString('pt-BR'); };

  document.getElementById('admin-filtros').addEventListener('click', function (e) {
    if (!e.target.closest('.flt-ext')) filtroExtrato = 'pagamentos';
  }, true);
    const filtrosOriginal = adminDesenharFiltros;
  adminDesenharFiltros = function () {
    filtrosOriginal.apply(this, arguments);
    const box = document.getElementById('admin-filtros');
    if (!box || !window.adminExtrato) return;
    if (filtroExtrato !== 'pagamentos') {
      Array.prototype.forEach.call(box.children, function (g) {
        if (g.classList.contains('flt-ext')) return;
        if (window.__fltCol) { g.style.display = 'none'; g.style.maxHeight = '0px'; g.style.margin = '0'; g.style.padding = '0'; g.style.borderWidth = '0'; g.style.opacity = '0'; return; }
        setTimeout(function () { window.__fltCol = true; }, 0);
        g.style.transition = 'opacity .25s ease, max-height .3s ease, margin .3s ease, padding .3s ease, border-width .3s ease';
        g.style.overflow = 'hidden';
        g.style.maxHeight = g.offsetHeight + 'px';
        void g.offsetHeight;
        g.style.opacity = '0';
        g.style.maxHeight = '0px';
        g.style.margin = '0';
        g.style.padding = '0';
        g.style.borderWidth = '0';
        setTimeout(function () { g.style.display = 'none'; }, 320);
      });
    } else {
      Array.prototype.forEach.call(box.children, function (g) {
        g.style.display = '';
        g.style.visibility = '';
        g.style.opacity = '';
        g.style.maxHeight = '';
        g.style.margin = '';
        g.style.pointerEvents = ''; window.__fltCol = false;
      });
    }
    const g = document.createElement('div');
    g.className = 'flt-grupo flt-ext';
    const h = document.createElement('div');
    h.className = 'flt-titulo';
    const tt = document.createElement('span');
    tt.textContent = 'Extratos';
    h.appendChild(tt);
    const c = document.createElement('div');
    c.className = 'flt-chips';
    ['pagamentos', 'assinaturas', 'depositos', 'tarifas'].forEach(function (k) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'flt-chip' + (filtroExtrato === k ? ' ativo' : '');
      const bol = document.createElement('span');
      bol.className = 'flt-bolinha';
      bol.innerHTML = ICONES[k];
      bol.style.cssText = 'display:inline-flex;align-items:center;color:' + (filtroExtrato === k ? 'var(--fundo, #000)' : 'inherit') + ';';
      const t = document.createElement('span');
      t.textContent = NOMES[k];
      const n = document.createElement('span');
      n.className = 'flt-n';
      n.textContent = String(k === 'pagamentos' ? (adminItens || []).length : dados()[k].length);
      b.appendChild(bol);
      b.appendChild(t);
      b.appendChild(n);
      b.onclick = function () { if (filtroExtrato === k) return; som.clique(); window.__vindoDeExtrato = (filtroExtrato !== 'pagamentos' && k === 'pagamentos'); filtroExtrato = k; adminPagina = 1; adminDesenharLista(); };
      c.appendChild(b);
    });
    g.appendChild(h);
    g.appendChild(c);
        box.insertBefore(g, box.firstChild);
    if (box.dataset.extOk === '1') g.style.animation = 'none';
    box.dataset.extOk = '1';
    if (window.__extVisto && box.dataset.visto === '1') {
      g.style.animation = 'none';
    }
    box.dataset.visto = '1';
    if (filtroExtrato === 'pagamentos' && window.__vindoDeExtrato) {
      window.__vindoDeExtrato = false;
      Array.prototype.forEach.call(box.children, function (gr) {
        if (gr.classList.contains('flt-ext')) return;
        gr.style.opacity = '0';
        gr.style.transition = 'none';
        void gr.offsetHeight;
        gr.style.transition = 'opacity .35s ease';
        gr.style.opacity = '1';
      });
    }
    window.__extVisto = true;
  };
  function linhaExtrato(k, x) {
    const cor = CORES[k];
    const el = document.createElement('div');
    el.className = 'pg';
    const linha = document.createElement('div');
    linha.className = 'pg-linha';
    const esq = document.createElement('div');
    esq.className = 'pg-esq';
    const logo = document.createElement('div');
    logo.className = 'pg-logo';
    logo.style.cssText = 'color:' + cor + ';border-color:' + cor + ';font-weight:700;font-size:18px;';
    let sinal = '';
    let selo = '';
    let classe = '';
    if (k === 'depositos') { logo.textContent = '↓'; sinal = '+'; const s = STATUS_DEP[x.status] || [x.status, 'cinza']; selo = s[0]; classe = s[1]; }
    else if (k === 'assinaturas') { logo.textContent = '↻'; sinal = ''; const s = STATUS_AS[x.status] || [x.status, 'cinza']; selo = s[0]; classe = s[1]; }
    else { logo.textContent = '−'; sinal = '-'; selo = x.tipoNome; classe = 'ruim'; }
    const textos = document.createElement('div');
    const valor = document.createElement('div');
    valor.className = 'pg-valor';
    valor.textContent = sinal + ' ' + dinheiro(x.valor);
    valor.style.color = cor;
    const data = document.createElement('div');
    data.className = 'pg-data';
    data.textContent = dh(x.criado);
    textos.appendChild(valor);
    textos.appendChild(data);
    esq.appendChild(logo);
    esq.appendChild(textos);
    const dir = document.createElement('div');
    dir.className = 'pg-dir';
    const st = document.createElement('span');
    st.className = 'pg-status ' + classe;
    st.textContent = selo;
    dir.appendChild(st);
    linha.appendChild(esq);
    linha.appendChild(dir);
    const det = document.createElement('div');
    det.className = 'pg-detalhe';
    const item = function (r, t) { if (t === '' || t == null) return; det.appendChild(adminItem(r, function (b) { adminTexto(b, t, r === 'ID' ? 'quebra' : ''); })); };
    item('ID', x.id);
        if (k === 'depositos') {
      item('Valor', dinheiro(x.valor));
      det.appendChild(adminItem('Status', function (b) { adminTexto(b, selo, 'st-cor ' + classe); }));
      item('Chegada prevista', x.data ? dataUtc(x.data) : '');
      item('Destino', x.destino);
      item('Método', x.metodo === 'instant' ? 'Instantâneo' : (x.metodo ? 'Padrão' : ''));
      item('Tipo', x.automatico ? 'Automático' : 'Manual');
      item('Descrição', x.descricao);
      item('Motivo da falha', x.motivoFalha);
    } else if (k === 'assinaturas') {
      item('Valor', dinheiro(x.valor));
      det.appendChild(adminItem('Status', function (b) { adminTexto(b, selo, 'st-cor ' + classe); }));
      item('Recorrência', 'A cada ' + (x.intervalo || 1) + ' ' + ({ day: 'dia(s)', week: 'semana(s)', month: 'mês(es)', year: 'ano(s)' }[x.unidade] || x.unidade || ''));
      item('Criada em', x.criado ? dh(x.criado) : '');
      item('Próxima cobrança', x.proxima ? dataUtc(x.proxima) : '');
      item('Cliente', x.clienteNome);
      item('E-mail', x.clienteEmail);
            if (x.temCartao && x.final) det.appendChild(adminItem('Forma de pagamento', function (b) {
        const bk = ADMIN_BANDEIRAS[String(x.bandeira || '').toLowerCase()];
        if (!bk) { adminTexto(b, 'Cartão'); return; }
        const lg = adminImagem('https://cdn.simpleicons.org/' + bk, x.bandeira, 'pg-logo-g');
        if (bk === 'mastercard') { lg.style.width = '26px'; lg.style.height = '20px'; }
        if (bk === 'visa') { lg.style.width = '40px'; lg.style.height = '27px'; }
        b.appendChild(lg);
      }));
          det.appendChild(adminItem('Cartão cadastrado', function (b) {
        if (x.temCartao && x.final) {
          const nomeB = String(x.bandeira || '').toLowerCase();
          adminTexto(b, '•••• ' + x.final);
          const lx = document.createElement('button');
          lx.type = 'button';
          lx.className = 'pg-lixeira';
          lx.title = 'Excluir cartão';
          lx.setAttribute('aria-label', 'Excluir cartão');
          lx.innerHTML = `<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6'/></svg>`;
          lx.onclick = function (ev) { ev.stopPropagation(); adminExcluirCartao(x, lx); };
          b.appendChild(lx);
        } else { adminTexto(b, '-'); }
      }));
      item('IP', x.ip);
      item('Local', x.local);
      item('Dispositivo', x.dispositivo);
                const areaB = document.createElement('div');
      areaB.className = 'pg-botoes';
      const temCarB = !!(x.temCartao && x.final);
      const mkB = function (texto, classe, onclick, desligado) {
        const y = document.createElement('button');
        y.type = 'button';
        y.className = 'admin-botao ' + classe;
        y.textContent = texto;
        y.disabled = !!desligado;
        y.onclick = onclick;
        return y;
      };
      const ativaB = ['active', 'trialing', 'past_due', 'incomplete', 'unpaid'].indexOf(x.status) !== -1;
            if (x.status === 'not_started') {
        areaB.appendChild(mkB('Cobrar agora', 'pg-btn-lilas', function (ev) { adminCobrarAgendada(x, ev.currentTarget); }, false));
        det._rfCaixas = [areaB];
      }
        if (x.status === 'canceled') {
        areaB.appendChild(mkB('Reativar', 'pg-btn-lilas', function (ev) { adminReativar(x, ev.currentTarget); }, false));
        det._rfCaixas = [areaB];
      }
      if (ativaB) {
        if (!temCarB) areaB.appendChild(mkB('Cadastrar forma de pagamento', 'pg-btn-azul', function () { adminCadastrarCartao(x); }, false));
        areaB.appendChild(mkB('Cobrar agora', 'pg-btn-verde', function (ev) { adminAntecipar(x, ev.currentTarget); }, !temCarB));
        areaB.appendChild(mkB('Alterar recorrência', 'pg-btn-cinza', function (ev) { adminAlterarRecorrencia(x, ev.currentTarget); }, !temCarB));
        areaB.appendChild(mkB('Cancelar assinatura', 'pg-btn-vermelho', function (ev) { adminCancelarAssinatura(x, ev.currentTarget); }, false));
        ccMontarBotoes(areaB, x, temCarB);
        det._rfCaixas = [areaB];
      }
    } else {
      item('Tipo', x.tipoNome);
      item('Valor debitado', dinheiro(x.valor));
      det.appendChild(adminItem('Situação', function (b) { adminTexto(b, STATUS_BT[x.status] || x.status, 'st-cor ' + (x.status === 'available' ? 'ok' : 'espera')); }));
      item('Disponível em', x.disponivelEm ? dh(x.disponivelEm) : '');
      item('Descrição', x.descricao);
      item('Origem', x.fonte);
    }
    linha.onclick = function () {
      som.clique();
      detalheAbrir(document.createElement('div'), det);
            document.getElementById('dt-titulo').textContent = k === 'depositos' ? 'Detalhes do depósito' : (k === 'assinaturas' ? 'Detalhes da assinatura' : 'Detalhes da tarifa');
    };
    el.appendChild(linha);
    el.appendChild(det);
    return el;
  }
  const listaOriginal = adminDesenharLista;
  adminDesenharLista = function () {
    listaOriginal.apply(this, arguments);
    if (filtroExtrato === 'pagamentos') return;
    const k = filtroExtrato;
    const lista = document.getElementById('admin-lista');
    const paginas = document.getElementById('admin-paginas');
    const todos = dados()[k] || [];
    lista.innerHTML = '';
    paginas.innerHTML = '';
    if (!todos.length) {
      const v = document.createElement('div');
      v.className = 'flt-vazio';
      v.textContent = (k === 'assinaturas' && window.assinaturasErro) ? 'Erro da Stripe: ' + window.assinaturasErro : 'Nenhum registro neste extrato.';
      lista.appendChild(v);
      return;
    }
    const total = Math.ceil(todos.length / ADMIN_POR_PAGINA);
    if (adminPagina > total) adminPagina = total;
    const ini0 = (adminPagina - 1) * ADMIN_POR_PAGINA;
    todos.slice(ini0, ini0 + ADMIN_POR_PAGINA).forEach(function (x) { lista.appendChild(linhaExtrato(k, x)); });
    if (total <= 1) return;
    let ini = Math.max(1, adminPagina - 2);
    let fim = ini + 4;
    if (fim > total) { fim = total; ini = Math.max(1, fim - 4); }
    for (let i = ini; i <= fim; i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'admin-pag' + (i === adminPagina ? ' ativa' : '');
      b.textContent = String(i);
      b.onclick = function () { if (adminPagina === i) return; som.clique(); adminPagina = i; adminDesenharLista(); };
      paginas.appendChild(b);
    }
  };
})();
(function () {
  document.getElementById('admin-filtros').addEventListener('click', function (e) {
    const chip = e.target.closest('.flt-ext .flt-chip');
    if (!chip || window.__fadeChip || chip.classList.contains('ativo')) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    window.__fadeChip = true;
    const lista = document.getElementById('admin-lista');
    const pag = document.getElementById('admin-paginas');
    lista.style.transition = 'opacity .25s ease';
    pag.style.transition = 'opacity .25s ease';
    lista.style.opacity = '0';
    pag.style.opacity = '0';
    setTimeout(function () {
      lista.style.transition = 'none';
      pag.style.transition = 'none';
      lista.style.opacity = '';
      pag.style.opacity = '';
      chip.click();
      window.__fadeChip = false;
    }, 260);
  }, true);
})();
// Não deixa a tela subir ao trocar de página ou filtro
(function () {
  const original = adminDesenharLista;
  adminDesenharLista = function () {
    const y = adminModal.scrollTop;
    const w = window.scrollY;
    const l = document.getElementById('admin-lista');
    l.style.minHeight = l.offsetHeight + 'px';
    original.apply(this, arguments);
    adminModal.scrollTop = y;
    window.scrollTo(0, w);
    requestAnimationFrame(function () {
      adminModal.scrollTop = y;
      window.scrollTo(0, w);
      l.style.minHeight = '';
    });
  };
})();
// Atualizar: tudo sai e volta junto, incluindo os extratos
(function () {
  const btn = document.getElementById('admin-atualizar');
  const original = btn.onclick;
  btn.onclick = async function () {
    if (window.extratoVoltar) window.extratoVoltar();
    document.querySelector('.flt-ext') && document.querySelector('.flt-ext').click();
    const ext = document.getElementById('admin-filtros');
    ext.style.transition = 'opacity .45s ease, transform .45s ease';
    return original.apply(this, arguments);
  };
})();
// Antecipar: cobra agora, uma vez, sem mudar o calendário
async function adminAntecipar(p, botao) {
  if (!confirm('Antecipar a cobrança de ' + adminDinheiro(p.valor) + ' agora?')) return;
  botao.disabled = true;
  rbUltimoId = p.id;
  rbAbrir('carregando', 'Antecipando...', 'Aguarde, não feche esta tela.');
  som.enviar();
  try {
    const r = await fetch('/api/admin-pagamentos', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + adminToken }, body: JSON.stringify({ acao: 'antecipar', id: p.assinaturaId || p.id }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'Não foi possível antecipar');
    await espera(1500);
    await rbAtualizarAntes(p.id);
    som.sucesso();
    vibrar([60, 40, 60]);
    rbAbrir('ok', 'Cobrança antecipada', adminDinheiro(p.valor) + ' cobrado com sucesso.');
    fogos();
  } catch (e) {
    som.erro();
    vibrar([200, 80, 200]);
    rbAbrir('erro', 'Cobrança não concluída', 'Motivo: ' + (traduzirMotivo(e.message) || e.message) + '.');
  }
  botao.disabled = false;
}
// Alterar dia: muda a recorrência da assinatura daqui pra frente
async function adminAlterarRecorrencia(p, botao) {
  const n = prompt('Cobrar a cada quantos dias?', String(p.intervalo || 1));
  if (!n) return;
  const dias = parseInt(n, 10);
  if (!dias || dias < 1) { som.aviso(); alert('Número inválido.'); return; }
  if (!confirm('Mudar a cobrança para a cada ' + dias + ' dia(s)?')) return;
  botao.disabled = true;
  rbUltimoId = p.id;
  rbAbrir('carregando', 'Alterando...', 'Aguarde, não feche esta tela.');
  som.enviar();
  try {
    const r = await fetch('/api/admin-pagamentos', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + adminToken }, body: JSON.stringify({ acao: 'alterar-recorrencia', id: p.assinaturaId || p.id, intervalo: dias, unidade: 'day' }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'Não foi possível alterar');
    await espera(1500);
    await rbAtualizarAntes(p.id);
    som.sucesso();
    vibrar([60, 40, 60]);
    rbAbrir('ok', 'Recorrência alterada', 'Agora cobra a cada ' + dias + ' dia(s).');
  } catch (e) {
    som.erro();
    vibrar([200, 80, 200]);
    rbAbrir('erro', 'Alteração não concluída', 'Motivo: ' + (traduzirMotivo(e.message) || e.message) + '.');
  }
  botao.disabled = false;
}
// ---------- Cadastrar cartão na assinatura (tela azul) ----------
let ccCampo = null; let ccCompleto = false; let ccAssinatura = null;
function ccAbrir(estado, titulo, texto) {
  const m = document.getElementById('cc-modal');
  m.className = 'aberto ' + (estado || '');
  document.getElementById('cc-titulo').textContent = titulo;
  document.getElementById('cc-texto').textContent = texto || '';
  const ic = document.getElementById('cc-icone');
  if (estado === 'carregando') ic.innerHTML = `<div class='roda'></div>`;
  else if (estado === 'ok') ic.innerHTML = `<svg viewBox='0 0 120 120'><circle cx='60' cy='60' r='54' fill='#fff'/><path class='traco' pathLength='100' d='M36 62 L54 80 L86 44'/></svg>`;
  else ic.innerHTML = '';
}
function ccFechar() { document.getElementById('cc-modal').className = ''; }
function adminCadastrarCartao(p) {
  ccAssinatura = p;
  document.getElementById('cc-3ds').checked = false;
  ccAbrir('', 'Cadastrar cartão', 'Digite os dados do cartão do cliente.');
  if (!ccCampo) {
    ccCampo = elements.create('card', { hidePostalCode: true });
    ccCampo.on('change', function (e) { ccCompleto = !!e.complete; });
  }
  ccCompleto = false;
  ccCampo.unmount();
  ccCampo.mount('#cc-campo');
}
document.getElementById('cc-fechar').onclick = function () { som.clique(); ccFechar(); };
document.getElementById('cc-3ds').onchange = function () { som.clique(); };
document.getElementById('cc-salvar').onclick = async function () {
  const p = ccAssinatura;
  if (!p) return;
  if (!ccCompleto) { som.erro(); document.getElementById('cc-texto').textContent = 'Preencha número, validade e CVV.'; return; }
  const tresDs = document.getElementById('cc-3ds').checked;
  const cabecalho = { 'Content-Type': 'application/json', Authorization: 'Bearer ' + adminToken };
  ccAbrir('carregando', 'Cadastrando...', 'Aguarde, não feche esta tela.');
  som.enviar();
  try {
    const r1 = await fetch('/api/admin-pagamentos', { method: 'POST', headers: cabecalho, body: JSON.stringify({ acao: 'cartao-preparar', id: p.assinaturaId || p.id, tresDs: tresDs }) });
    const d1 = await r1.json();
    if (!r1.ok) throw new Error(d1.erro || 'Não foi possível preparar');
    const res = await stripe.confirmCardSetup(d1.clientSecret, { payment_method: { card: ccCampo, billing_details: { name: p.clienteNome || undefined, email: p.clienteEmail || undefined } } });
    if (res.error) throw new Error(res.error.message);
    const r2 = await fetch('/api/admin-pagamentos', { method: 'POST', headers: cabecalho, body: JSON.stringify({ acao: 'cartao-salvar', id: p.assinaturaId || p.id, setupId: d1.setupId }) });
    const d2 = await r2.json();
    if (!r2.ok) throw new Error(d2.erro || 'Não foi possível salvar');
    await rbAtualizarAntes(p.id);
    som.sucesso();
    vibrar([60, 40, 60]);
    ccAbrir('ok', 'Sucesso', 'Cartão cadastrado.');
    fogos();
    await espera(3000);
    ccFechar();
  } catch (e) {
    som.erro();
    vibrar([200, 80, 200]);
    ccAbrir('', 'Cartão não cadastrado', 'Motivo: ' + (traduzirMotivo(e.message) || e.message) + '.');
  }
};
// ---------- Tela do cartão: versão nova (sobrepõe a anterior) ----------
var ccNum = null, ccExp = null, ccCvc = null;
var ccPronto = { n: false, e: false, c: false };
var ccCont = 0;
function ccRosto(modo, x) {
  const olhos = document.getElementById('cc-olhos');
  const palp = document.getElementById('cc-palpebras');
  if (!olhos || !palp) return;
  olhos.style.display = modo === 'fecha' ? 'none' : '';
  palp.style.display = modo === 'fecha' ? '' : 'none';
  const dx = Math.max(-1, Math.min(1, x || 0)) * 6;
  document.querySelectorAll('#cc-rosto .pupila').forEach(function (n) { n.style.transform = 'translate(' + dx + 'px, 5px)'; });
}
function ccAbrir(estado, titulo, texto) {
  estado = estado || 'form';
  const m = document.getElementById('cc-modal');
  m.className = 'aberto ' + estado;
  m.style.background = estado === 'carregando' ? 'var(--laranja)' : estado === 'ok' ? 'var(--verde)' : estado === 'erro' ? 'var(--vermelho)' : '';
  document.getElementById('cc-titulo').textContent = titulo;
  document.getElementById('cc-texto').textContent = texto || '';
  const ic = document.getElementById('cc-icone');
  ic.style.display = 'block';
  if (estado === 'carregando') ic.innerHTML = `<div class='roda'></div>`;
  else if (estado === 'ok') ic.innerHTML = `<svg viewBox='0 0 120 120'><circle cx='60' cy='60' r='54' fill='#fff'/><path class='traco' pathLength='100' d='M36 62 L54 80 L86 44'/></svg>`;
  else if (estado === 'erro') ic.innerHTML = `<svg viewBox='0 0 120 120'><circle cx='60' cy='60' r='54' fill='#fff'/><path d='M42 42 L78 78 M78 42 L42 78' fill='none' stroke='#e5484d' stroke-width='9' stroke-linecap='round'/></svg>`;
  else ic.innerHTML = `<svg id='cc-rosto' viewBox='0 0 120 120'><circle cx='60' cy='60' r='54' fill='#fff'/><g id='cc-olhos'><circle cx='42' cy='50' r='11' fill='#eaf2ff' stroke='#1f6feb' stroke-width='3'/><circle cx='78' cy='50' r='11' fill='#eaf2ff' stroke='#1f6feb' stroke-width='3'/><circle class='pupila' cx='42' cy='50' r='5' fill='#1f2d4a' style='transition:transform .25s ease'/><circle class='pupila' cx='78' cy='50' r='5' fill='#1f2d4a' style='transition:transform .25s ease'/></g><g id='cc-palpebras' style='display:none' fill='none' stroke='#1f2d4a' stroke-width='4' stroke-linecap='round'><path d='M30 52 Q42 62 54 52'/><path d='M66 52 Q78 62 90 52'/></g><path d='M46 84 Q60 94 74 84' fill='none' stroke='#1f2d4a' stroke-width='4' stroke-linecap='round'/></svg>`;
  const form = document.getElementById('cc-form');
  form.style.display = estado === 'carregando' ? 'none' : 'block';
  Array.prototype.forEach.call(form.children, function (n) {
    if (n.id === 'cc-fechar') return;
    n.style.display = estado === 'form' ? '' : 'none';
  });
  document.getElementById('cc-fechar').textContent = estado === 'form' ? 'Cancelar' : 'Fechar';
  if (estado === 'form') ccRosto('olhar', -1);
}
function ccFechar() {
  const m = document.getElementById('cc-modal');
  m.className = '';
  m.style.background = '';
}
function adminCadastrarCartao(p) {
  ccAssinatura = p;
  document.getElementById('cc-3ds').checked = false;
  ccPronto = { n: false, e: false, c: false };
  ccCont = 0;
  const nome = document.getElementById('cc-nome');
  const email = document.getElementById('cc-email');
  if (nome) nome.value = p.clienteNome || '';
  if (email) email.value = p.clienteEmail || '';
  ccAbrir('form', 'Cadastrar cartão', 'Digite os dados do cartão do cliente.');
  if (!ccNum) {
    const est = { style: { base: { color: '#1f2d4a', fontSize: '16px', '::placeholder': { color: '#7b8aa8' } }, invalid: { color: '#e5484d' } } };
    ccNum = elements.create('cardNumber', Object.assign({ showIcon: true }, est));
    ccExp = ccEl.create('cardExpiry', est);
    ccCvc = ccEl.create('cardCvc', est);
    ccNum.on('change', function (e) { ccPronto.n = !!e.complete; ccCont = Math.min(ccCont + 1, 16); ccRosto('olhar', -1 + ccCont / 8); });
    ccExp.on('change', function (e) { ccPronto.e = !!e.complete; });
    ccCvc.on('change', function (e) { ccPronto.c = !!e.complete; });
    ccNum.on('focus', function () { ccRosto('olhar', -1 + ccCont / 8); });
    ccExp.on('focus', function () { ccRosto('olhar', 0.8); });
    ccCvc.on('focus', function () { ccRosto('fecha'); });
    ccCvc.on('blur', function () { ccRosto('olhar', 0.8); });
  }
  ccNum.unmount(); ccExp.unmount(); ccCvc.unmount();
  ccNum.mount('#cc-num'); ccExp.mount('#cc-exp'); ccCvc.mount('#cc-cvc');
  ccNum.clear(); ccExp.clear(); ccCvc.clear();
}
document.getElementById('cc-fechar').onclick = function () {
  som.clique();
  const m = document.getElementById('cc-modal');
  if (m.classList.contains('erro')) { ccAbrir('form', 'Cadastrar cartão', 'Digite os dados do cartão do cliente.'); return; }
  ccFechar();
};
document.getElementById('cc-salvar').onclick = async function () {
  const p = ccAssinatura;
  if (!p) return;
  if (!(ccPronto.n && ccPronto.e && ccPronto.c)) { som.erro(); ccTriste(); document.getElementById('cc-texto').textContent = 'Preencha número, validade e CVV.'; return; }
  const tresDs = document.getElementById('cc-3ds').checked;
  const nome = (document.getElementById('cc-nome').value || '').trim();
  const email = (document.getElementById('cc-email').value || '').trim();
  const cabecalho = { 'Content-Type': 'application/json', Authorization: 'Bearer ' + adminToken };
  ccAbrir('carregando', 'Cadastrando...', 'Aguarde, não feche esta tela.');
  som.enviar();
  try {
    const r1 = await fetch('/api/admin-pagamentos', { method: 'POST', headers: cabecalho, body: JSON.stringify({ acao: 'cartao-preparar', id: p.assinaturaId || p.id, tresDs: tresDs }) });
    const d1 = await r1.json();
    if (!r1.ok) throw new Error(d1.erro || 'Não foi possível preparar');
    const res = await stripe.confirmCardSetup(d1.clientSecret, { payment_method: { card: ccNum, billing_details: { name: nome || undefined, email: email || undefined, address: { country: 'BR', postal_code: ((document.getElementById('cc-cep') || {}).value || '').replace(/\D/g, '') || undefined, line1: (((document.getElementById('cc-rua') || {}).value || '') + ' ' + ((document.getElementById('cc-numend') || {}).value || '')).trim() || undefined, city: ((document.getElementById('cc-cidade') || {}).value || '').trim() || undefined, state: ((document.getElementById('cc-uf') || {}).value || '').trim().toUpperCase() || undefined } } } });
    if (res.error) throw new Error(res.error.message);
    const r2 = await fetch('/api/admin-pagamentos', { method: 'POST', headers: cabecalho, body: JSON.stringify({ acao: 'cartao-salvar', id: p.assinaturaId || p.id, setupId: d1.setupId }) });
    const d2 = await r2.json();
    if (!r2.ok) throw new Error(d2.erro || 'Não foi possível salvar');
    await rbAtualizarAntes(p.id);
    som.sucesso();
    vibrar([60, 40, 60]);
    ccAbrir('ok', 'Sucesso', 'Cartão cadastrado.');
    fogos();
  } catch (e) {
    som.erro();
    vibrar([200, 80, 200]);
    ccAbrir('erro', 'Cartão não cadastrado', 'Motivo: ' + (traduzirMotivo(e.message) || e.message) + '.');
  }
};
function ccMontarBotoes(area, x, temCartao) {
  area.innerHTML = '';
  const mk = function (texto, classe, onclick) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'admin-botao ' + classe;
    b.textContent = texto;
    b.onclick = onclick;
    return b;
  };
  if (!temCartao) {
    const mais = mk('', 'pg-btn-azul pg-btn-mais', function () { adminCadastrarCartao(x); });
    mais.title = 'Cadastrar forma de pagamento';
    mais.setAttribute('aria-label', 'Cadastrar forma de pagamento');
    mais.innerHTML = `<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='3.4' stroke-linecap='round'><path d='M12 5 V19 M5 12 H19'/></svg>`;
    area.appendChild(mais);
    const xb = mk('', 'pg-btn-x', function (ev) { adminCancelarAssinatura(x, ev.currentTarget); });
    xb.innerHTML = XGROSSO;
    xb.title = 'Cancelar assinatura';
    xb.setAttribute('aria-label', 'Cancelar assinatura');
    area.appendChild(xb);
    return;
  }
  area.appendChild(mk('Cobrar agora', 'pg-btn-verde', function (ev) { adminAntecipar(x, ev.currentTarget); }));
  area.appendChild(mk('Alterar recorrência', 'pg-btn-cinza', function (ev) { adminAlterarRecorrencia(x, ev.currentTarget); }));
  area.appendChild(mk('Alterar forma de pagamento', 'pg-btn-azul', function () { adminCadastrarCartao(x); }));
  area.appendChild(mk('Cancelar assinatura', 'pg-btn-vermelho', function (ev) { adminCancelarAssinatura(x, ev.currentTarget); }));
}
function ccTriste() {
  const s = document.getElementById('cc-rosto');
  if (!s) return;
  const boca = s.lastElementChild;
  boca.setAttribute('d', 'M46 90 Q60 76 74 90');
  ccRosto('olhar', 0);
  setTimeout(function () {
    boca.setAttribute('d', 'M46 84 Q60 94 74 84');
    ccRosto('olhar', 0.8);
  }, 1200);
}
(function () {
  const cep = document.getElementById('cc-cep');
  if (!cep) return;
  const caixa = document.createElement('div');
  caixa.id = 'cc-end';
  caixa.style.display = 'none';
  caixa.innerHTML = `<label class='cc-rot' for='cc-rua'>Rua</label><input id='cc-rua' class='cc-input' type='text' autocomplete='off'><label class='cc-rot' for='cc-numend'>Número e complemento</label><input id='cc-numend' class='cc-input' type='text' autocomplete='off'><label class='cc-rot' for='cc-cidade'>Cidade</label><input id='cc-cidade' class='cc-input' type='text' autocomplete='off'><label class='cc-rot' for='cc-uf'>Estado (UF)</label><input id='cc-uf' class='cc-input' type='text' maxlength='2' autocomplete='off'>`;
  cep.insertAdjacentElement('afterend', caixa);
  cep.addEventListener('input', async function () {
    const v = cep.value.replace(/\D/g, '').slice(0, 8);
    cep.value = v.length > 5 ? v.slice(0, 5) + '-' + v.slice(5) : v;
    if (v.length < 8) { caixa.style.display = 'none'; return; }
    caixa.style.display = 'block';
    try {
      const r = await fetch('https://viacep.com.br/ws/' + v + '/json/');
      const d = await r.json();
      if (!d.erro) {
        document.getElementById('cc-rua').value = d.logradouro || '';
        document.getElementById('cc-cidade').value = d.localidade || '';
        document.getElementById('cc-uf').value = d.uf || '';
      }
    } catch (e) {}
  });
})();
// ---------- Cartão em passos (versão final, sobrepõe as anteriores) ----------
var ccNum, ccExp, ccCvc, ccPronto, ccPasso = 1, ccStripe = null, ccContE = 0;
function ccFaceSvg(boca) {
  return `<svg id='cc-rosto' viewBox='0 0 120 120'><circle cx='60' cy='60' r='54' fill='#fff'/><g id='cc-olhos'><circle cx='42' cy='50' r='11' fill='#eaf2ff' stroke='#1f6feb' stroke-width='3'/><circle cx='78' cy='50' r='11' fill='#eaf2ff' stroke='#1f6feb' stroke-width='3'/><circle class='pupila' cx='42' cy='50' r='5' fill='#1f2d4a' style='transition:transform .25s ease'/><circle class='pupila' cx='78' cy='50' r='5' fill='#1f2d4a' style='transition:transform .25s ease'/></g><g id='cc-palpebras' style='display:none' fill='none' stroke='#1f2d4a' stroke-width='4' stroke-linecap='round'><path d='M30 52 Q42 62 54 52'/><path d='M66 52 Q78 62 90 52'/></g><path d='` + boca + `' fill='none' stroke='#1f2d4a' stroke-width='4' stroke-linecap='round'/></svg>`;
}
function ccReset() {
  document.querySelectorAll('.cc-passo').forEach(function (n) { n.classList.remove('ativo', 'saindo'); });
  document.querySelector('.cc-passo[data-p="1"]').classList.add('ativo');
  ccPasso = 1;
}
function ccFoco(n) {
  try {
    if (n === 1) ccNum.focus();
    else if (n === 2) ccExp.focus();
    else if (n === 3) document.getElementById('cc-nome').focus();
    else if (n === 4) document.getElementById('cc-email').focus();
    else if (n === 5) document.getElementById('cc-cep').focus();
  } catch (e) {}
}
function ccIr(n) {
  const atual = document.querySelector('.cc-passo.ativo');
  const prox = document.querySelector('.cc-passo[data-p="' + n + '"]');
  if (!prox) return;
  ccPasso = n;
  if (atual && atual !== prox) {
    atual.classList.add('saindo');
    setTimeout(function () { atual.classList.remove('ativo', 'saindo'); prox.classList.add('ativo'); ccFoco(n); }, 250);
  } else { prox.classList.add('ativo'); ccFoco(n); }
}
function ccValida(n) {
  if (n === 1) return !!ccPronto.n;
  if (n === 2) return !!(ccPronto.e && ccPronto.c);
  if (n === 3) return (document.getElementById('cc-nome').value || '').trim().length > 2;
  if (n === 4) return /\S+@\S+\.\S+/.test(document.getElementById('cc-email').value || '');
  return true;
}
function ccAbrir(estado, titulo, texto) {
  estado = estado || 'form';
  const m = document.getElementById('cc-modal');
  m.className = 'aberto ' + estado;
  m.style.background = estado === 'carregando' ? 'var(--laranja)' : estado === 'ok' ? 'var(--verde)' : estado === 'erro' ? 'var(--vermelho)' : '';
  document.getElementById('cc-titulo').textContent = titulo;
  document.getElementById('cc-texto').textContent = texto || '';
  const ic = document.getElementById('cc-icone');
  ic.style.display = 'block';
  if (estado === 'carregando') ic.innerHTML = `<div class='roda'></div>`;
  else if (estado === 'ok') ic.innerHTML = ccFaceSvg('M42 78 Q60 100 78 78');
  else if (estado === 'erro') ic.innerHTML = `<svg viewBox='0 0 120 120'><circle cx='60' cy='60' r='54' fill='#fff'/><path d='M42 42 L78 78 M78 42 L42 78' fill='none' stroke='#e5484d' stroke-width='9' stroke-linecap='round'/></svg>`;
  else ic.innerHTML = ccFaceSvg('M46 84 Q60 94 74 84');
  const form = document.getElementById('cc-form');
  form.style.display = estado === 'carregando' ? 'none' : 'block';
  Array.prototype.forEach.call(form.children, function (n) {
    if (n.id === 'cc-fechar') return;
    n.style.display = estado === 'form' ? '' : 'none';
  });
  document.getElementById('cc-fechar').textContent = estado === 'form' ? 'Voltar' : (estado === 'erro' ? 'Corrigir' : 'Fechar');
  if (estado === 'form') ccRosto('olhar', -1);
  if (estado === 'ok') document.querySelectorAll('#cc-rosto .pupila').forEach(function (n) { n.style.transform = 'translate(0,0)'; });
}
function adminCadastrarCartao(p) {
  ccAssinatura = p;
  ccPronto = { n: false, e: false, c: false };
  ccCont = 0; ccContE = 0;
  ['cc-cep', 'cc-rua', 'cc-numend', 'cc-cidade', 'cc-uf'].forEach(function (i) { const el = document.getElementById(i); if (el) el.value = ''; });
  const en = document.getElementById('cc-end'); if (en) en.style.display = 'none';
  document.getElementById('cc-nome').value = p.clienteNome || '';
  document.getElementById('cc-email').value = p.clienteEmail || '';
  ccReset();
  ccAbrir('form', 'Cadastrar cartão', 'Digite os dados do cartão do cliente.');
  if (!ccNum) {
    ccStripe = Stripe(CHAVE_PUBLICAVEL, { locale: 'pt-BR' });
    const ccEl = ccStripe.elements();
    const est = { style: { base: { color: '#1f2d4a', fontSize: '16px', '::placeholder': { color: '#7b8aa8' } }, invalid: { color: '#e5484d' } } };
    ccNum = ccEl.create('cardNumber', Object.assign({ showIcon: true, placeholder: 'Número do cartão' }, est));
    ccExp = ccEl.create('cardExpiry', Object.assign({ placeholder: 'Validade' }, est));
    ccCvc = ccEl.create('cardCvc', Object.assign({ placeholder: 'CVV' }, est));
    ccNum.on('change', function (e) { ccPronto.n = !!e.complete; if (e.empty) ccCont = 0; else ccCont = Math.min(ccCont + 1, 16); ccRosto('olhar', -1 + ccCont / 8); });
    ccExp.on('change', function (e) { ccPronto.e = !!e.complete; if (e.empty) ccContE = 0; else ccContE = Math.min(ccContE + 1, 5); ccRosto('olhar', -1 + ccContE * 0.4); });
    ccCvc.on('change', function (e) { ccPronto.c = !!e.complete; });
    ccNum.on('focus', function () { ccRosto('olhar', -1 + ccCont / 8); });
    ccExp.on('focus', function () { ccRosto('olhar', -1 + ccContE * 0.4); });
    ccCvc.on('focus', function () { ccRosto('fecha'); });
    ccCvc.on('blur', function () { ccRosto('olhar', 0.8); });
  }
  ccNum.unmount(); ccExp.unmount(); ccCvc.unmount();
  ccNum.mount('#cc-num'); ccExp.mount('#cc-exp'); ccCvc.mount('#cc-cvc');
  ccNum.clear(); ccExp.clear(); ccCvc.clear();
  setTimeout(function () { try { ccNum.focus(); } catch (e) {} }, 400);
}
document.querySelectorAll('.cc-seta').forEach(function (b) {
  if (b.id === 'cc-salvar') return;
  b.onclick = function () {
    som.clique();
    if (!ccValida(ccPasso)) { som.erro(); ccTriste(); return; }
    ccIr(ccPasso + 1);
  };
});
document.getElementById('cc-form').addEventListener('keydown', function (e) {
  if (e.key !== 'Enter') return;
  const b = document.querySelector('.cc-passo.ativo .cc-seta');
  if (b) { e.preventDefault(); b.click(); }
});
(function () {
  const f = document.getElementById('cc-form');
  function olhar(el) {
    const v = el.value || '';
    const pos = el.selectionStart == null ? v.length : el.selectionStart;
    ccRosto('olhar', -1 + 2 * Math.min(pos / 28, 1));
  }
  ['input', 'focusin', 'keyup', 'click'].forEach(function (ev) {
    f.addEventListener(ev, function (e) { if (e.target.classList && e.target.classList.contains('cc-input')) olhar(e.target); });
  });
})();
document.getElementById('cc-fechar').onclick = function () {
  som.clique();
  const m = document.getElementById('cc-modal');
  if (m.classList.contains('erro')) {
    ccReset();
    ccAbrir('form', 'Cadastrar cartão', 'Digite os dados do cartão do cliente.');
    ccFoco(1);
    return;
  }
  ccFechar();
};
document.getElementById('cc-salvar').onclick = async function () {
  const p = ccAssinatura;
  if (!p) return;
  if (!ccValida(1)) { som.erro(); ccTriste(); ccIr(1); return; }
  if (!ccValida(2)) { som.erro(); ccTriste(); ccIr(2); return; }
  if (!ccValida(3)) { som.erro(); ccTriste(); ccIr(3); return; }
  if (!ccValida(4)) { som.erro(); ccTriste(); ccIr(4); return; }
  const tresDs = false;  const repetirCx = document.getElementById('cc-repetir');
  const repetirValor = Number((document.getElementById('cc-rep-valor') || {}).value);
  const repetir = !!(repetirCx && repetirCx.checked);
  if (repetir && !(repetirValor >= 0.5)) { som.erro(); ccTriste(); document.getElementById('cc-rep-valor').focus(); return; }
  document.getElementById('cc-3ds').checked = tresDs;
  const nome = (document.getElementById('cc-nome').value || '').trim();
  const email = (document.getElementById('cc-email').value || '').trim();
  const val = function (i) { return ((document.getElementById(i) || {}).value || '').trim(); };
  const cabecalho = { 'Content-Type': 'application/json', Authorization: 'Bearer ' + adminToken };
  ccAbrir('carregando', 'Cadastrando forma de pagamento', 'Aguarde, não feche esta tela.');
  som.enviar();
  try {
    const r1 = await fetch('/api/admin-pagamentos', { method: 'POST', headers: cabecalho, body: JSON.stringify({ acao: 'cartao-preparar', id: p.assinaturaId || p.id, tresDs: tresDs }) });
    const d1 = await r1.json();
    if (!r1.ok) throw new Error(d1.erro || 'Não foi possível preparar');
    const res = await ccStripe.confirmCardSetup(d1.clientSecret, { payment_method: { card: ccNum, billing_details: { name: nome || undefined, email: email || undefined, address: { country: 'BR', postal_code: val('cc-cep').replace(/\D/g, '') || undefined, line1: (val('cc-rua') + ' ' + val('cc-numend')).trim() || undefined, city: val('cc-cidade') || undefined, state: val('cc-uf').toUpperCase() || undefined } } } });
    if (res.error) throw new Error(res.error.message);
    const r2 = await fetch('/api/admin-pagamentos', { method: 'POST', headers: cabecalho, body: JSON.stringify({ acao: 'cartao-salvar', id: p.assinaturaId || p.id, setupId: d1.setupId }) });
    const d2 = await r2.json();
    if (!r2.ok) throw new Error(d2.erro || 'Não foi possível salvar');
    await rbAtualizarAntes(p.id);
    som.sucesso();
    vibrar([60, 40, 60]);
    ccAbrir('ok', 'Sucesso', repetir ? 'Forma de pagamento cadastrada. Nova cobrança em 1 minuto.' : 'Forma de pagamento cadastrada.');
    fogos();
    if (repetir) {
      fetch('/api/admin-pagamentos', { method: 'POST', headers: cabecalho, body: JSON.stringify({ acao: 'cartao-repetir', id: p.assinaturaId || p.id, valor: repetirValor, espera: 60 }) }).then(function () { return adminCarregar(); }).catch(function () {});
    }
    if (repetir) {
      fetch('/api/admin-pagamentos', { method: 'POST', headers: cabecalho, body: JSON.stringify({ acao: 'cartao-repetir', id: p.assinaturaId || p.id, valor: repetirValor, espera: 60 }) }).then(function () { return adminCarregar(); }).catch(function () {});
    }
    fogos();
  } catch (e) {
    som.erro();
    vibrar([200, 80, 200]);
    ccAbrir('erro', 'Cartão não cadastrado', 'Motivo: ' + (traduzirMotivo(e.message) || e.message) + '.');
  }
};
// ---------- Cartão: passos com voltar, deslizar e olhinho maior ----------
function ccRosto(modo, x) {
  const olhos = document.getElementById('cc-olhos');
  const palp = document.getElementById('cc-palpebras');
  if (!olhos || !palp) return;
  olhos.style.display = modo === 'fecha' ? 'none' : '';
  palp.style.display = modo === 'fecha' ? '' : 'none';
  olhos.querySelectorAll('circle:not(.pupila)').forEach(function (c) { c.setAttribute('r', '15'); });
  const dx = Math.max(-1, Math.min(1, x || 0)) * 8.5;
  document.querySelectorAll('#cc-rosto .pupila').forEach(function (n) { n.setAttribute('r', '4.5'); n.style.transform = 'translate(' + dx + 'px, 3px)'; });
}
function ccReset() {
  window.__ccAnim = false;
  document.querySelectorAll('.cc-passo').forEach(function (n) { n.classList.remove('ativo', 'saindo', 'sai-esq', 'sai-dir', 'entra-esq', 'entra-dir'); });
  document.querySelector('.cc-passo[data-p="1"]').classList.add('ativo');
  ccPasso = 1;
}
function ccIr(n) {
  if (window.__ccAnim) return;
  const atual = document.querySelector('.cc-passo.ativo');
  const prox = document.querySelector('.cc-passo[data-p="' + n + '"]');
  if (!prox || prox === atual) return;
  const volta = n < ccPasso;
  ccPasso = n;
  window.__ccAnim = true;
  const entrar = function () {
    prox.classList.remove('sai-esq', 'sai-dir');
    prox.classList.add('ativo', volta ? 'entra-esq' : 'entra-dir');
    ccFoco(n);
    setTimeout(function () { prox.classList.remove('entra-esq', 'entra-dir'); window.__ccAnim = false; }, 210);
  };
  if (atual) {
    atual.classList.remove('ativo', 'entra-esq', 'entra-dir');
    atual.classList.add(volta ? 'sai-dir' : 'sai-esq');
    setTimeout(function () { atual.classList.remove('sai-esq', 'sai-dir'); entrar(); }, 170);
  } else { entrar(); }
}
(function () {
  const passos = document.querySelectorAll('.cc-passo');
  const salvar = document.getElementById('cc-salvar');
  const p5 = document.querySelector('.cc-passo[data-p="5"]');
  const fim = document.getElementById('cc-end');
  if (salvar && p5 && p5.contains(salvar)) { /* já está no último passo */ }
  passos.forEach(function (passo) {
    if (passo.querySelector('.cc-linha')) return;
    const n = parseInt(passo.getAttribute('data-p'), 10);
    const avancar = passo.querySelector('.cc-seta');
    const linha = document.createElement('div');
    linha.className = 'cc-linha';
    const meio = document.createElement('div');
    meio.className = 'cc-meio';
    Array.prototype.slice.call(passo.childNodes).forEach(function (no) { if (no !== avancar) meio.appendChild(no); });
    if (n > 1) {
      const v = document.createElement('button');
      v.type = 'button';
      v.className = 'cc-seta cc-volta';
      v.setAttribute('aria-label', 'Voltar');
      v.innerHTML = `<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'><path d='M19 12 H5 M11 6 L5 12 L11 18'/></svg>`;
      v.onclick = function () { som.clique(); ccIr(ccPasso - 1); };
      linha.appendChild(v);
    }
    linha.appendChild(meio);
    if (avancar) linha.appendChild(avancar);
    passo.appendChild(linha);
  });
})();
(function () {
  const original = adminCadastrarCartao;
  adminCadastrarCartao = function (p) {
    original(p);
    if (ccExp && !window.__ccExpLigado) {
      window.__ccExpLigado = true;
      ccExp.on('change', function (e) { if (e.complete) { try { ccCvc.focus(); } catch (er) {} } });
    }
  };
})();
// ---------- Endereço em passos: rua, número, cidade, estado ----------
function ccFoco(n) {
  const ids = { 3: 'cc-nome', 4: 'cc-email', 5: 'cc-cep', 6: 'cc-rua', 7: 'cc-numend', 8: 'cc-cidade', 9: 'cc-uf' };
  try {
    if (n === 1) ccNum.focus();
    else if (n === 2) ccExp.focus();
    else if (ids[n]) document.getElementById(ids[n]).focus();
  } catch (e) {}
}
(function () {
  const icoSeta = `<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'><path d='M5 12 H19 M13 6 L19 12 L13 18'/></svg>`;
  const icoOk = `<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'><path d='M5 12.5 L10 17.5 L19 7'/></svg>`;
  const icoVolta = `<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'><path d='M19 12 H5 M11 6 L5 12 L11 18'/></svg>`;
  const passos = document.querySelector('.cc-passos');
  const salvar = document.getElementById('cc-salvar');
  const cep = document.getElementById('cc-cep');
  if (!passos || !salvar || !cep || document.querySelector('.cc-passo[data-p="9"]')) return;
  const mk = function (classe, html, label, fn) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = classe;
    b.setAttribute('aria-label', label);
    b.innerHTML = html;
    b.onclick = fn;
    return b;
  };
  const temCep = function () { return (cep.value || '').replace(/\D/g, '').length === 8; };
  const seta5 = mk('cc-seta', icoOk, 'Avançar', function () {
    som.clique();
    if (temCep()) ccIr(6); else document.getElementById('cc-salvar').click();
  });
  seta5.classList.add('cc-concluir');
  salvar.parentNode.replaceChild(seta5, salvar);
  const atualiza = function () {
    seta5.innerHTML = temCep() ? icoSeta : icoOk;
    seta5.classList.toggle('cc-concluir', !temCep());
  };
  cep.addEventListener('input', atualiza);
  const antigo = document.getElementById('cc-end');
  [['cc-rua', 6], ['cc-numend', 7], ['cc-cidade', 8], ['cc-uf', 9]].forEach(function (c) {
    const n = c[1];
    const inp = document.getElementById(c[0]);
    if (!inp) return;
    const rot = inp.previousElementSibling;
    const passo = document.createElement('div');
    passo.className = 'cc-passo';
    passo.setAttribute('data-p', String(n));
    const linha = document.createElement('div');
    linha.className = 'cc-linha';
    const meio = document.createElement('div');
    meio.className = 'cc-meio';
    if (rot) meio.appendChild(rot);
    meio.appendChild(inp);
    linha.appendChild(mk('cc-seta cc-volta', icoVolta, 'Voltar', function () { som.clique(); ccIr(ccPasso - 1); }));
    linha.appendChild(meio);
    linha.appendChild(n === 9 ? salvar : mk('cc-seta', icoSeta, 'Avançar', function () { som.clique(); ccIr(ccPasso + 1); }));
    passo.appendChild(linha);
    passos.appendChild(passo);
  });
  if (antigo && antigo.parentNode) antigo.parentNode.removeChild(antigo);
  const abrir = adminCadastrarCartao;
  adminCadastrarCartao = function (p) { abrir(p); atualiza(); };
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    const m = document.getElementById('cc-modal');
    if (!m || !m.classList.contains('form') || !e.target.closest || !e.target.closest('.cc-passo')) return;
    const b = document.querySelector('.cc-passo.ativo .cc-seta:not(.cc-volta)');
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    b.click();
  }, true);
})();
// ---------- Carinha fluida, triste até editar, motivo em português ----------
var __ccTriste = false;
function ccBoca(triste) {
  const s = document.getElementById('cc-rosto');
  if (!s) return;
  const b = s.lastElementChild;
  const d = triste ? 'M46 90 Q60 76 74 90' : 'M46 84 Q60 94 74 84';
  b.style.transition = 'd .35s ease';
  b.style.d = "path('" + d + "')";
  b.setAttribute('d', d);
}
function ccRosto(modo, x, y) {
  const olhos = document.getElementById('cc-olhos');
  const palp = document.getElementById('cc-palpebras');
  if (!olhos) return;
  if (palp) palp.style.display = 'none';
  olhos.style.display = '';
  olhos.style.transition = 'transform .3s ease';
  olhos.style.transformOrigin = '60px 50px';
  olhos.style.transform = modo === 'fecha' ? 'scaleY(.1)' : 'scaleY(1)';
  olhos.querySelectorAll('circle:not(.pupila)').forEach(function (c) { c.setAttribute('r', '15'); });
  const cartao = document.getElementById('cc-num');
  const dy = y != null ? y : (cartao && cartao.contains(document.activeElement) ? 7 : 2);
  const dx = Math.max(-1, Math.min(1, x || 0)) * 7;
  document.querySelectorAll('#cc-rosto .pupila').forEach(function (n) {
    n.setAttribute('r', '5');
    n.style.transition = 'transform .3s ease';
    n.style.transform = 'translate(' + dx + 'px, ' + dy + 'px)';
  });
}
function ccAlegre() { if (__ccTriste) { __ccTriste = false; ccBoca(false); } }
ccRosto = function (modo, x, y) {
  const olhos = document.getElementById('cc-olhos');
  const palp = document.getElementById('cc-palpebras');
  if (!olhos) return;
  if (palp) palp.style.display = 'none';
  olhos.style.display = '';
  olhos.style.transition = 'transform .3s ease';
  olhos.style.transformOrigin = '60px 50px';
  olhos.style.transform = modo === 'fecha' ? 'scaleY(.1)' : 'scaleY(1)';
  const cartao = document.getElementById('cc-num');
  const dy = y != null ? y : (cartao && cartao.contains(document.activeElement) ? 7 : 2);
  const dx = Math.max(-1, Math.min(1, x || 0)) * 10;
  document.querySelectorAll('#cc-rosto .pupila').forEach(function (n) {
    n.style.transition = 'transform .3s ease';
    n.style.transform = 'translate(' + dx + 'px, ' + dy + 'px)';
  });
};
(function () {
  const cad = adminCadastrarCartao;
  adminCadastrarCartao = function (p) {
    cad(p);
    if (ccNum && !window.__ccOlhoLigado) {
      window.__ccOlhoLigado = true;
      ccNum.on('change', function (e) {
        if (e.empty) ccCont = 0;
        else if (e.complete) ccCont = 16;
        ccRosto('olhar', -1 + ccCont / 8);
      });
    }
  };
})();
ccRosto = function (modo, x, y) {
  const olhos = document.getElementById('cc-olhos');
  const palp = document.getElementById('cc-palpebras');
  if (!olhos) return;
  if (palp) palp.style.display = 'none';
  olhos.style.display = '';
  olhos.style.transition = 'transform .3s ease';
  olhos.style.transformOrigin = '60px 50px';
  olhos.style.transform = modo === 'fecha' ? 'scaleY(.1)' : 'scaleY(1)';
  olhos.querySelectorAll('circle:not(.pupila)').forEach(function (c) { c.setAttribute('r', '15'); });
  const cartao = document.getElementById('cc-num');
  let dy = y != null ? y : (cartao && cartao.contains(document.activeElement) ? 4 : 1);
  let dx = Math.max(-1, Math.min(1, x || 0)) * 9;
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len > 8.5) { dx = dx * 8.5 / len; dy = dy * 8.5 / len; }
  document.querySelectorAll('#cc-rosto .pupila').forEach(function (n) {
    n.setAttribute('r', '4.5');
    n.style.transition = 'transform .3s ease';
    n.style.transform = 'translate(' + dx + 'px, ' + dy + 'px)';
  });
};
ccRosto = function (modo, x, y) {
  const olhos = document.getElementById('cc-olhos');
  const palp = document.getElementById('cc-palpebras');
  if (!olhos) return;
  const fecha = modo === 'fecha';
  olhos.style.display = '';
  olhos.style.transform = 'none';
  olhos.style.transition = 'opacity .25s ease';
  olhos.style.opacity = fecha ? '0' : '1';
  if (palp) {
    palp.style.display = '';
    palp.style.transition = 'opacity .25s ease';
    palp.style.opacity = fecha ? '1' : '0';
  }
  olhos.querySelectorAll('circle:not(.pupila)').forEach(function (c) { c.setAttribute('r', '15'); });
  const f = document.getElementById('cc-form');
  let dy = y != null ? y : (f && f.contains(document.activeElement) ? 4 : 1);
  let dx = Math.max(-1, Math.min(1, x || 0)) * 9;
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len > 8.5) { dx = dx * 8.5 / len; dy = dy * 8.5 / len; }
  document.querySelectorAll('#cc-rosto .pupila').forEach(function (n) {
    n.setAttribute('r', '4.5');
    n.style.transition = 'transform .3s ease';
    n.style.transform = 'translate(' + dx + 'px, ' + dy + 'px)';
  });
};
(function () {
  const cad = adminCadastrarCartao;
  adminCadastrarCartao = function (p) {
    cad(p);
    if (ccExp && !window.__ccOlho2) {
      window.__ccOlho2 = true;
      ccNum.on('change', function (e) { if (e.error) ccTriste(); else ccAlegre(); });
      ccExp.on('focus', function () { ccRosto('olhar', -0.3, 5); });
      ccExp.on('change', function (e) {
        ccRosto('olhar', -0.6 + ccContE * 0.25, 5);
        if (e.error) ccTriste(); else ccAlegre();
      });
      ccCvc.on('focus', function () { ccRosto('fecha'); });
      ccCvc.on('blur', function () { ccRosto('olhar', 0.8, 5); });
    }
  };
})();
function ccTriste() { __ccTriste = true; ccBoca(true); ccRosto('olhar', 0, 2); }
(function () {
  const abrir = ccAbrir;
  ccAbrir = function (e, t, x) {
    abrir(e, t, x);
    if ((e || 'form') === 'form') { __ccTriste = false; ccRosto('olhar', 0, 2); }
  };
  const cad = adminCadastrarCartao;
  adminCadastrarCartao = function (p) {
    cad(p);
    if (!window.__ccLimpa) {
      window.__ccLimpa = true;
      [ccNum, ccExp, ccCvc].forEach(function (c) { c.on('change', ccAlegre); });
      document.getElementById('cc-form').addEventListener('input', ccAlegre);
    }
  };
  const tm = traduzirMotivo;
  traduzirMotivo = function (t) {
    const r = tm(t);
    if (r === String(t || '') && /\b(the|your|card|is|was|not|please|error|invalid|declined|failed)\b/i.test(r)) return 'Não foi possível validar o cartão';
    return r;
  };
})();
(function () {
  const o = rbAtualizarAntes;
  rbAtualizarAntes = async function (id) {
    try { await o(id); } catch (e) { console.error('rbAtualizarAntes', e); }
  };
})();
async function adminReativar(p, botao) {
  if (!confirm('Reativar esta assinatura? Vai criar uma nova e cobrar o cartão salvo agora.')) return;
  botao.disabled = true;
  rbUltimoId = p.id;
  rbAbrir('erro', 'Reativando...', 'Aguarde, não feche esta tela.', false);
  document.getElementById('rb-icone').innerHTML = `<div class='roda'></div>`;
  som.enviar();
  try {
    const r = await fetch('/api/admin-pagamentos', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + adminToken }, body: JSON.stringify({ acao: 'reativar-assinatura', id: p.assinaturaId || p.id }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'Não foi possível reativar');
    await espera(1500);
    await rbAtualizarAntes(null);
    som.sucesso();
    vibrar([60, 40, 60]);
    rbAbrir('ok', 'Assinatura reativada', 'Uma nova assinatura foi criada.');
  } catch (e) {
    som.erro();
    vibrar([200, 80, 200]);
    rbAbrir('erro', 'Reativação não concluída', 'Motivo: ' + (traduzirMotivo(e.message) || e.message) + '.');
  }
  botao.disabled = false;
}
(function () {
  const m = adminMostrar;
  adminMostrar = function (logado) {
    if (!logado) { if (window.extratoVoltar) window.extratoVoltar(); adminPagina = 1; }
    return m.apply(this, arguments);
  };
})();
async function adminReativar(p, botao) {
  if (!confirm('Reativar esta assinatura? Vai criar uma nova e cobrar o cartão salvo agora.')) return;
  botao.disabled = true;
  rbUltimoId = p.id;
  rbAbrir('carregando', 'Reativando', 'Aguarde, não feche esta tela.', false);
  document.getElementById('reembolso-modal').classList.add('azul');
  som.enviar();
  try {
    const r = await fetch('/api/admin-pagamentos', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + adminToken }, body: JSON.stringify({ acao: 'reativar-assinatura', id: p.assinaturaId || p.id }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'Não foi possível reativar');
    await espera(1500);
    await rbAtualizarAntes(null);
    som.sucesso();
    vibrar([60, 40, 60]);
    rbAbrir('ok', 'Assinatura reativada', 'Uma nova assinatura foi criada.');
  } catch (e) {
    som.erro();
    vibrar([200, 80, 200]);
    rbAbrir('erro', 'Reativação não concluída', 'Motivo: ' + (traduzirMotivo(e.message) || e.message) + '.');
  }
  botao.disabled = false;
}
async function adminCobrarAgendada(p, botao) {
  if (!confirm('Cobrar agora? A assinatura começa hoje e o cartão é cobrado na hora.')) return;
  botao.disabled = true;
  rbUltimoId = p.id;
  rbAbrir('carregando', 'Cobrando...', 'Aguarde, não feche esta tela.', false);
  som.enviar();
  try {
    const r = await fetch('/api/admin-pagamentos', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + adminToken }, body: JSON.stringify({ acao: 'cobrar-agendada', id: p.id }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'Não foi possível cobrar');
    await espera(1500);
    await rbAtualizarAntes(null);
    som.sucesso();
    vibrar([60, 40, 60]);
    rbAbrir('ok', 'Assinatura iniciada', 'A primeira cobrança foi feita.');
  } catch (e) {
    som.erro();
    vibrar([200, 80, 200]);
    rbAbrir('erro', 'Cobrança não concluída', 'Motivo: ' + (traduzirMotivo(e.message) || e.message) + '.');
  }
  botao.disabled = false;
}
(function () {
  const t = traduzirMotivo;
  traduzirMotivo = function (m) {
    const r = t(m);
    if (String(r).indexOf('validar o cartão') !== -1) { console.warn('Motivo original:', m); return 'Não foi possível concluir. Tente novamente'; }
    return r;
  };
})();
async function adminDuplicar(p, botao) {
  if (!confirm('Duplicar esta assinatura? Vai criar uma nova, idêntica, e cobrar o cartão salvo agora.')) return;
  botao.disabled = true;
  rbUltimoId = p.id;
  rbAbrir('carregando', 'Duplicando...', 'Aguarde, não feche esta tela.', false);
  som.enviar();
  try {
    const r = await fetch('/api/admin-pagamentos', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + adminToken }, body: JSON.stringify({ acao: 'duplicar-assinatura', id: p.assinaturaId || p.id }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'Não foi possível duplicar');
    await espera(1500);
    await rbAtualizarAntes(p.id);
    som.sucesso();
    vibrar([60, 40, 60]);
    rbAbrir('ok', 'Assinatura duplicada', 'Uma nova assinatura idêntica foi criada.');
  } catch (e) {
    som.erro();
    vibrar([200, 80, 200]);
    rbAbrir('erro', 'Duplicação não concluída', 'Motivo: ' + (traduzirMotivo(e.message) || e.message) + '.');
  }
  botao.disabled = false;
}
function ccMontarBotoes(area, x, temCartao) {
  area.innerHTML = '';
  const mk = function (texto, classe, onclick) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'admin-botao ' + classe;
    b.textContent = texto;
    b.onclick = onclick;
    return b;
  };
  const xb = mk('', 'pg-btn-x', function (ev) { adminCancelarAssinatura(x, ev.currentTarget); });
  xb.innerHTML = XGROSSO;
  xb.title = 'Cancelar assinatura';
  xb.setAttribute('aria-label', 'Cancelar assinatura');
  if (!temCartao) {
    const mais = mk('', 'pg-btn-azul pg-btn-mais', function () { adminCadastrarCartao(x); });
    mais.title = 'Cadastrar forma de pagamento';
    mais.setAttribute('aria-label', 'Cadastrar forma de pagamento');
    mais.innerHTML = `<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='3.4' stroke-linecap='round'><path d='M12 5 V19 M5 12 H19'/></svg>`;
    area.appendChild(mais);
    area.appendChild(xb);
    return;
  }
  area.appendChild(mk('Cobrar agora', 'pg-btn-verde', function (ev) { adminAntecipar(x, ev.currentTarget); }));
  area.appendChild(mk('Alterar recorrência', 'pg-btn-cinza', function (ev) { adminAlterarRecorrencia(x, ev.currentTarget); }));
  area.appendChild(mk('Alterar forma de pagamento', 'pg-btn-azul', function () { adminCadastrarCartao(x); }));
  const dup = mk('', 'pg-btn-copiar', function (ev) { adminDuplicar(x, ev.currentTarget); });
dup.title = 'Duplicar assinatura';
dup.setAttribute('aria-label', 'Duplicar assinatura');
dup.innerHTML = "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'><rect x='9' y='9' width='11' height='11' rx='2'/><path d='M5 15V6a2 2 0 0 1 2-2h9'/></svg>";
area.appendChild(dup);
  area.appendChild(xb);
function ccFechar() {
  const m = document.getElementById('cc-modal');
  m.classList.remove('aberto');
  setTimeout(function () {
    if (!m.classList.contains('aberto')) { m.className = ''; m.style.background = ''; }
  }, 500);
}
async function adminExcluirCartao(p, botao) {
  if (!confirm('Excluir o cartão cadastrado desta assinatura?')) return;
  botao.disabled = true;
  try {
    const r = await fetch('/api/admin-pagamentos', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + adminToken }, body: JSON.stringify({ acao: 'cartao-excluir', id: p.assinaturaId || p.id, pmId: p.pmId || '' }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'Não foi possível excluir');
    som.sucesso();
    p.temCartao = false;
    p.final = '';
    const texto = botao.previousElementSibling;
    if (texto) texto.textContent = '-';
    botao.remove();
    const corpo = document.getElementById('dt-corpo');
    const areas = corpo ? corpo.querySelectorAll('.pg-botoes') : [];
    areas.forEach(function (a) { ccMontarBotoes(a, p, false); });
  } catch (e) {
    som.erro();
    alert('Não foi possível excluir o cartão: ' + e.message);
    botao.disabled = false;
  }
}
// Cobrar assinatura incompleta no cartão cadastrado
async function adminCobrarAssinatura(p, botao) {
  if (!confirm('Cobrar ' + adminDinheiro(p.valor) + ' do cliente agora?')) return;
  botao.disabled = true;
  rbUltimoId = p.id;
  rbAbrir('carregando', 'Cobrando...', 'Aguarde, não feche esta tela.');
  som.enviar();
  try {
    const r = await fetch('/api/admin-pagamentos', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + adminToken }, body: JSON.stringify({ acao: 'cobrar-assinatura', id: p.assinaturaId || p.id }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'Não foi possível cobrar');
    await espera(1500);
    await rbAtualizarAntes(p.id);
    som.sucesso();
    vibrar([60, 40, 60]);
    rbAbrir('ok', 'Cobrança aprovada', adminDinheiro(p.valor) + ' cobrado com sucesso.');
    fogos();
  } catch (e) {
    som.erro();
    vibrar([200, 80, 200]);
    rbAbrir('erro', 'Cobrança não concluída', 'Motivo: ' + (traduzirMotivo(e.message) || e.message) + '.');
  }
  botao.disabled = false;
}
// Cancelar assinatura incompleta
window.__cancelados = window.__cancelados || {};
(function () {
  const carregar = adminCarregar;
  adminCarregar = async function () {
    const r = await carregar.apply(this, arguments);
    const ex = window.adminExtrato;
    if (ex && ex.assinaturas) ex.assinaturas.forEach(function (a) { if (window.__cancelados[a.id]) a.status = 'canceled'; });
    return r;
  };
})();
async function adminCancelarAssinatura(p, botao) {
  if (!confirm('Cancelar esta assinatura? Isso é definitivo.')) return;
  botao.disabled = true;
  rbUltimoId = p.id;
  rbAbrir('erro', 'Cancelando...', 'Aguarde, não feche esta tela.', false);
  document.getElementById('rb-icone').innerHTML = `<div class='roda'></div>`;
  som.enviar();
  try {
    const r = await fetch('/api/admin-pagamentos', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + adminToken }, body: JSON.stringify({ acao: 'cancelar-assinatura', id: p.assinaturaId || p.id }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.erro || 'Não foi possível cancelar');
    window.__cancelados[p.assinaturaId || p.id] = true;
    await espera(1500);
    await rbAtualizarAntes(p.id);
    som.sucesso();
    vibrar([60, 40, 60]);
    rbAbrir('ok', 'Assinatura cancelada', '');
  } catch (e) {
    som.erro();
    vibrar([200, 80, 200]);
    rbAbrir('erro', 'Cancelamento não concluído', 'Motivo: ' + (traduzirMotivo(e.message) || e.message) + '.');
  }
  botao.disabled = false;
}
(function () {
  const cx = document.getElementById('cc-repetir');
  const area = document.getElementById('cc-rep-area');
  if (cx) cx.addEventListener('change', function () { area.style.display = cx.checked ? '' : 'none'; });
  const c2 = document.getElementById('repetir');
  const a2 = document.getElementById('area-repetir');
  if (c2) c2.addEventListener('change', function () {
    a2.style.display = c2.checked ? '' : 'none';
    const v = document.getElementById('repetir-valor');
    if (c2.checked && v && !v.value) v.value = document.getElementById('valor').value || '';
  });
})();
ccRosto = function (modo, x, y) {
  const olhos = document.getElementById('cc-olhos');
  const palp = document.getElementById('cc-palpebras');
  if (!olhos) return;
  const fecha = modo === 'fecha';
  olhos.style.display = '';
  olhos.style.transformBox = 'fill-box';
  olhos.style.transformOrigin = 'center';
  olhos.style.transition = 'transform .35s ease';
  olhos.style.transform = fecha ? 'scaleY(0.08)' : 'scaleY(1)';
  olhos.style.opacity = '1';
  if (palp) palp.style.display = 'none';
  olhos.querySelectorAll('circle:not(.pupila)').forEach(function (c) { c.setAttribute('r', '15'); });
  const dy = y != null ? y : 2;
  let dx = Math.max(-1, Math.min(1, x || 0)) * 9;
  const len = Math.sqrt(dx * dx + dy * dy);
  let ddx = dx, ddy = dy;
  if (len > 8.5) { ddx = dx * 8.5 / len; ddy = dy * 8.5 / len; }
  document.querySelectorAll('#cc-rosto .pupila').forEach(function (n) {
    n.setAttribute('r', '4.5');
    n.style.transition = 'transform .25s ease';
    n.style.transform = 'translate(' + ddx + 'px, ' + ddy + 'px)';
  });
};
(function () {
  const alvo = document.getElementById('cc-form');
  if (!alvo) return;
  function pos(el) {
    const v = el.value || '';
    const p = el.selectionStart == null ? v.length : el.selectionStart;
    ccRosto('olhar', -1 + 2 * Math.min(p / 28, 1));
  }
  ['input', 'keyup', 'click'].forEach(function (ev) {
    alvo.addEventListener(ev, function (e) { if (e.target.classList && e.target.classList.contains('cc-input')) pos(e.target); });
  });
})();
(function () {
  const passos = document.querySelector('.cc-passos');
  const salvar = document.getElementById('cc-salvar');
  const cep = document.getElementById('cc-cep');
  const p5 = document.querySelector('.cc-passo[data-p="5"]');
  const p9 = document.querySelector('.cc-passo[data-p="9"]');
  const rotulo = document.querySelector('.cc-rep');
  const area = document.getElementById('cc-rep-area');
  if (!passos || !salvar || !cep || !p5 || !p9 || !rotulo || !area) return;
  if (document.querySelector('.cc-passo[data-p="10"]')) return;
  const icoSeta = "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'><path d='M5 12 H19 M13 6 L19 12 L13 18'/></svg>";
  const icoVolta = "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'><path d='M19 12 H5 M11 6 L5 12 L11 18'/></svg>";
  const mk = function (classe, html, label, fn) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = classe;
    b.setAttribute('aria-label', label);
    b.innerHTML = html;
    b.onclick = fn;
    return b;
  };
  const temCep = function () { return (cep.value || '').replace(/\D/g, '').length === 8; };
  const passo = document.createElement('div');
  passo.className = 'cc-passo';
  passo.setAttribute('data-p', '10');
  const linha = document.createElement('div');
  linha.className = 'cc-linha';
  const meio = document.createElement('div');
  meio.className = 'cc-meio';
  meio.appendChild(rotulo);
  meio.appendChild(area);
  linha.appendChild(mk('cc-seta cc-volta', icoVolta, 'Voltar', function () { som.clique(); ccIr(temCep() ? 9 : 5); }));
  linha.appendChild(meio);
  linha.appendChild(salvar);
  passo.appendChild(linha);
  passos.appendChild(passo);
  const seta9 = mk('cc-seta', icoSeta, 'Avançar', function () { som.clique(); ccIr(10); });
  p9.querySelector('.cc-linha').appendChild(seta9);
  const velha = p5.querySelector('.cc-seta:not(.cc-volta)');
  if (velha) {
    const nova = velha.cloneNode(false);
    nova.className = 'cc-seta';
    nova.setAttribute('aria-label', 'Avançar');
    nova.innerHTML = icoSeta;
    nova.onclick = function () { som.clique(); ccIr(temCep() ? 6 : 10); };
    velha.parentNode.replaceChild(nova, velha);
  }
})();
(function () {
  let trancado = false;
  ccRosto = function (modo, x, y) {
    const olhos = document.getElementById('cc-olhos');
    const palp = document.getElementById('cc-palpebras');
    if (!olhos) return;
    if (modo === 'fecha') trancado = true;
    else if (modo === 'abre') trancado = false;
    else if (trancado) return;
    const fecha = modo === 'fecha';
    olhos.style.display = '';
    olhos.style.transform = 'none';
    olhos.style.transition = 'opacity .25s ease';
    olhos.style.opacity = fecha ? '0' : '1';
    if (palp) {
      palp.style.display = '';
      palp.style.transition = 'opacity .25s ease';
      palp.style.opacity = fecha ? '1' : '0';
    }
    olhos.querySelectorAll('circle:not(.pupila)').forEach(function (c) { c.setAttribute('r', '15'); });
    const dy = y != null ? y : 3;
    let dx = Math.max(-1, Math.min(1, x || 0)) * 9;
    const len = Math.sqrt(dx * dx + dy * dy);
    let ddx = dx, ddy = dy;
    if (len > 8.5) { ddx = dx * 8.5 / len; ddy = dy * 8.5 / len; }
    document.querySelectorAll('#cc-rosto .pupila').forEach(function (n) {
      n.setAttribute('r', '4.5');
      n.style.transition = 'transform .3s ease';
      n.style.transform = 'translate(' + ddx + 'px, ' + ddy + 'px)';
    });
  };
  function ligar() {
    if (!ccNum || !ccExp || !ccCvc) return;
    if (ccNum.__olho) return;
    ccNum.__olho = true;
    let cont = 0;
    ccNum.on('focus', function () { ccRosto('abre'); ccRosto('olhar', -1, 4); });
    ccNum.on('change', function (e) {
      if (e.empty) cont = 0;
      else cont = e.complete ? 16 : Math.min(cont + 1, 15);
      ccRosto('olhar', -1 + 2 * (cont / 16), 4);
    });
    ccExp.on('focus', function () { ccRosto('abre'); ccRosto('olhar', -0.3, 4); });
    ccExp.on('change', function (e) { ccRosto('olhar', e.empty ? -0.6 : 0.3, 4); });
    ccCvc.on('focus', function () { ccRosto('fecha'); });
    ccCvc.on('blur', function () { ccRosto('abre'); ccRosto('olhar', 0.8, 3); });
  }
  const orig = adminCadastrarCartao;
  adminCadastrarCartao = function (p) {
    trancado = false;
    orig(p);
    setTimeout(ligar, 700);
  };
  const irOrig = ccIr;
  ccIr = function (n) {
    if (n !== 2) ccRosto('abre');
    irOrig(n);
  };
})();
(function () {
  const desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  function fmt(c) {
    const s = String(c).padStart(3, '0');
    const r = s.slice(0, -2).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return r + ',' + s.slice(-2);
  }
  ['valor', 'repetir-valor', 'sq-valor', 'cc-rep-valor'].forEach(function (id) {
    const el = document.getElementById(id);
    if (!el || el.__mascara) return;
    el.__mascara = true;
    el.type = 'text';
    el.setAttribute('inputmode', 'numeric');
    Object.defineProperty(el, 'value', {
      get: function () {
        const d = desc.get.call(el).replace(/\D/g, '');
        return d && Number(d) > 0 ? (Number(d) / 100).toFixed(2) : '';
      },
      set: function (v) {
        const n = parseFloat(v);
        desc.set.call(el, v === '' || isNaN(n) ? '' : fmt(Math.round(n * 100)));
      }
    });
    el.addEventListener('input', function () {
      let d = desc.get.call(el).replace(/\D/g, '').replace(/^0+/, '').slice(0, 11);
      desc.set.call(el, d ? fmt(Number(d)) : '');
    });
  });
})();
(function () {
  const a = document.getElementById('seu-ip');
  const l = document.getElementById('seu-local');
  if (!a || !l) return;
  if (a.textContent.trim()) return;
  a.classList.add('oculto-ip');
  l.classList.add('oculto-ip');
  let feito = false;
  function mostrar() {
    if (feito) return;
    feito = true;
    obs.disconnect();
    a.classList.remove('oculto-ip');
    l.classList.remove('oculto-ip');
  }
  const obs = new MutationObserver(function () {
    if (a.textContent.trim()) setTimeout(mostrar, 250);
  });
  obs.observe(a, { childList: true, characterData: true, subtree: true });
  setTimeout(mostrar, 6000);
})();
(function () {
  const base = ccRosto;
  let valorFoco = false;
  ccRosto = function (modo, x, y) {
    if (modo === 'olhar') {
      if (valorFoco) y = 7;
      else if (ccPasso === 1 || ccPasso === 2) y = Math.max(y == null ? 0 : y, 6);
    }
    return base(modo, x, y);
  };
  const v = document.getElementById('cc-rep-valor');
  if (v && !v.__olho) {
    v.__olho = true;
    v.addEventListener('focus', function () { valorFoco = true; ccRosto('olhar', 0, 7); });
    v.addEventListener('blur', function () { valorFoco = false; ccRosto('olhar', 0, 2); });
  }
})();
(function () {
  const ids = ['linha-cartao', 'area-cartao', 'area-pagador', 'area-extrato', 'area-bin', 'area-cep'];
  let atual = 'pix';
  function fim(el, mostrar) {
    el.style.transition = '';
    el.style.maxHeight = '';
    el.style.overflow = '';
    el.style.opacity = '';
    el.style.display = mostrar ? 'block' : 'none';
  }
  function anima(el, mostrar) {
    clearTimeout(el.__t);
    el.style.overflow = 'hidden';
    if (mostrar) {
      el.style.display = 'block';
      const alvo = el.scrollHeight;
      el.style.transition = 'none';
      el.style.maxHeight = '0px';
      el.style.opacity = '0';
      void el.offsetHeight;
      el.style.transition = 'opacity .3s ease, max-height .3s ease';
      el.style.maxHeight = alvo + 'px';
      el.style.opacity = '1';
    } else {
      el.style.transition = 'none';
      el.style.maxHeight = el.offsetHeight + 'px';
      void el.offsetHeight;
      el.style.transition = 'opacity .25s ease, max-height .3s ease';
      el.style.maxHeight = '0px';
      el.style.opacity = '0';
    }
    el.__t = setTimeout(function () { fim(el, mostrar); }, 330);
  }
  escolher = function (m) {
    const mudou = m !== atual;
    metodo = m;
    btnPix.classList.toggle('ativo', m === 'pix');
    btnCard.classList.toggle('ativo', m === 'card');
    ids.forEach(function (id) {
      const el = document.getElementById(id);
      if (!el) return;
      if (mudou) anima(el, m === 'card');
      else el.style.display = m === 'card' ? 'block' : 'none';
    });
    atual = m;
    botaoPagar.textContent = textoBotao(m);
    msg.textContent = '';
  };
})();
