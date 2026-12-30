<!DOCTYPE html>
<html lang='pt-BR'>
<head>
<meta charset='UTF-8'>
<meta name='viewport' content='width=device-width, initial-scale=1'>
<title>Checkout</title>
<link rel='preconnect' href='https://fonts.googleapis.com'>
<link rel='preconnect' href='https://fonts.gstatic.com' crossorigin>
<link href='https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap' rel='stylesheet'>
<script src='https://js.stripe.com/v3/'></script>
<style>
* { box-sizing: border-box; }
:root { --fundo: #fff; --caixa: #fff; --texto: #222; --suave: #717171; --borda: #ddd; --campo: #fff; --destaque: #222; --destaque-suave: #f7f7f7; --laranja: #ff8000; --verde: #00c04b; --vermelho: #e8180c; --inv-bg: #000; --inv-fg: #fff; }
[data-tema='escuro'] { --fundo: #000; --caixa: #000; --texto: #f5f5f5; --suave: #a0a0a0; --borda: #2e2e2e; --campo: #0d0d0d; --destaque: #fff; --destaque-suave: #1a1a1a; --laranja: #8f5a0f; --verde: #17653a; --vermelho: #8a2a20; --inv-bg: #fff; --inv-fg: #000; }
html, body, button, input, textarea { font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif; }
body { margin: 0; padding: 20px; min-height: 100vh; color: var(--texto); background: var(--fundo); transition: background .4s, color .4s; }
.caixa { max-width: 420px; margin: 40px auto; padding: 28px; background: var(--caixa); color: var(--texto); border: 1px solid var(--borda); border-radius: 24px; transition: background .4s, border-color .4s, color .4s; animation: subir .6s cubic-bezier(.2,.8,.2,1) both; }
h1 { font-size: 22px; font-weight: 700; margin: 0 0 6px; }
label { display: block; margin: 20px 0 8px; font-size: 14px; font-weight: bold; }
small { display: block; margin-top: 8px; font-size: 12.5px; line-height: 1.4; color: var(--suave); }
#seu-ip { font-size: 12px; color: var(--suave); margin: 0 0 2px; min-height: 16px; }
#seu-local { font-size: 12px; color: var(--suave); margin: 0 0 12px; min-height: 16px; }
input[type=number], input[type=text], input[type=password] { width: 100%; height: 50px; padding: 0 20px; font-size: 16px; border: 1px solid var(--borda); border-radius: 999px; background: var(--campo); color: var(--texto); transition: border-color .2s, box-shadow .2s; }
input[type=number]:focus, input[type=text]:focus, input[type=password]:focus { outline: none; border-color: var(--texto); box-shadow: 0 0 0 1px var(--texto); }
input[type=checkbox] { width: 18px; height: 18px; margin: 0; flex-shrink: 0; accent-color: var(--destaque); }
/* Botões Pix e Cartão: com ícone, e cor invertida ao passar o mouse ou ficar ativo */
.metodos { display: flex; gap: 12px; }
.metodos button { flex: 1; display: flex; align-items: center; justify-content: center; gap: 8px; height: 50px; padding: 0 12px; font-size: 16px; cursor: pointer; background: var(--campo); color: var(--texto); border: 1px solid var(--borda); border-radius: 999px; transition: transform .15s, border-color .25s, background .25s, color .25s; }
.metodos button svg { width: 20px; height: 20px; flex-shrink: 0; }
.metodos button:hover, .metodos button.ativo { background: var(--inv-bg); color: var(--inv-fg); border-color: var(--inv-bg); }
.metodos button.ativo { font-weight: bold; }
.metodos button:hover { transform: translateY(-2px); }
.metodos button:active { transform: scale(.96); }
#area-cartao { margin-top: 12px; padding: 15px 20px; background: var(--campo); border: 1px solid var(--borda); border-radius: 999px; }
.linha-campo { display: flex; align-items: center; gap: 12px; }
#bin, #cep { width: 45%; flex-shrink: 0; }
#banco-info, #cep-info { flex: 1; min-width: 0; overflow: hidden; min-height: 50px; display: flex; flex-direction: column; justify-content: center; font-size: 14px; color: var(--suave); }
#cep-info.cep-erro { color: #e74c3c; animation: tremer .45s; }
#area-extrato .opcao { display: flex; align-items: center; gap: 10px; margin: 14px 0 0; font-weight: normal; line-height: 1.35; }
#area-cartao, #area-bin, #area-cep, #area-extrato, #carteira-area, #banco-info > div, #cep-info > div { animation: entrar .35s ease both; }
#carteira-area { margin-bottom: 20px; }
#carteira-area p { text-align: center; color: var(--suave); font-size: 13px; margin: 10px 0 0; }
#mensagem { margin-top: 14px; min-height: 20px; font-size: 14px; color: #c0392b; }
#mensagem.tremer { animation: tremer .45s; }
#tema { position: fixed; top: 18px; right: 18px; width: 46px; height: 46px; border-radius: 50%; border: 1px solid var(--borda); background: var(--caixa); color: var(--texto); font-size: 22px; cursor: pointer; z-index: 1200; transition: transform .2s, background .2s, color .2s, border-color .2s; }
#tema:hover { transform: scale(1.1); background: var(--inv-bg); color: var(--inv-fg); border-color: var(--inv-bg); }
#tema.girando { animation: giro .6s ease; }
@media (max-width: 480px) { body { padding: 12px; } .caixa { margin: 70px auto 24px; padding: 22px; } }
/* Botão de pagar: cor invertida ao passar o mouse */
#pagar { position: relative; display: block; width: 100%; height: 52px; margin: 24px auto 0; padding: 0 14px; font-size: 17px; color: var(--fundo); background: var(--texto); border: 1px solid var(--texto); border-radius: 999px; cursor: pointer; transition: width .35s cubic-bezier(.4,0,.2,1), border-radius .35s, background .25s, color .25s, transform .15s, opacity .2s; }
#pagar:hover:not(:disabled):not([data-cor]) { transform: translateY(-2px); color: var(--texto); background: var(--fundo); }
#pagar:active:not(:disabled) { transform: scale(.98); }
#pagar:disabled { opacity: .7; cursor: not-allowed; }
#pagar.carregando { width: 52px; padding: 0; font-size: 0; color: transparent; opacity: 1; cursor: default; border: 0; }
#pagar.carregando::after { content: ''; position: absolute; inset: 0; border-radius: 50%; background: conic-gradient(from 0deg, #2ecc71, #f5a623, #e74c3c, #2ecc71); opacity: 0; animation: girar 1s linear infinite, anel .25s ease .3s forwards; }
#pagar[data-cor] { border-color: transparent; }
#pagar[data-cor='espera'] { background: var(--laranja); }
#pagar[data-cor='ok'] { background: var(--verde); }
#pagar[data-cor='erro'] { background: var(--vermelho); }
#pagar[data-cor]::after { opacity: 0 !important; }
/* Janela do Pix */
#pix-modal { position: fixed; inset: 0; z-index: 900; display: flex; align-items: center; justify-content: center; padding: 20px; background: rgba(0,0,0,.6); -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px); opacity: 0; pointer-events: none; transition: opacity .35s ease; }
#pix-modal.aberto { opacity: 1; pointer-events: auto; }
.pix-janela { width: 100%; max-width: 380px; max-height: 100%; overflow-y: auto; padding: 26px 24px; text-align: center; color: var(--texto); background: var(--caixa); border: 1px solid var(--borda); border-radius: 24px; transform: scale(.9); opacity: 0; transition: transform .3s cubic-bezier(.2,.8,.2,1), opacity .25s ease; }
#pix-modal.aberto .pix-janela { transform: none; opacity: 1; }
.pix-janela h3 { margin: 0 0 4px; font-size: 20px; }
#pix-valor { margin: 0 0 14px; font-size: 15px; color: var(--suave); }
#pix-qr { width: 200px; height: 200px; padding: 8px; background: #fff; border-radius: 16px; border: 1px solid var(--borda); }
#pix-codigo { display: block; width: 100%; margin-top: 14px; padding: 10px 14px; font-size: 12px; resize: none; color: var(--texto); background: var(--campo); border: 1px solid var(--borda); border-radius: 20px; }
.pix-janela button { display: block; width: 100%; height: 48px; margin-top: 12px; font-size: 16px; font-weight: bold; cursor: pointer; border-radius: 999px; transition: transform .15s, opacity .2s; }
.pix-janela button:active { transform: scale(.97); }
#pix-copiar { color: var(--fundo); background: var(--texto); border: 0; }
#pix-cancelar { color: var(--texto); background: transparent; border: 1px solid var(--borda); }
#pix-status { margin: 16px 0 0; font-size: 14px; color: var(--suave); animation: pulsar 1.4s ease-in-out infinite; }
/* Tela cheia de resultado */
#resultado { position: fixed; inset: 0; z-index: 1000; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; padding: clamp(10px, 2.5vh, 28px) 20px 20px; overflow-y: auto; color: #fff; text-align: center; opacity: 0; pointer-events: none; transition: opacity .4s ease; }
#resultado.mostrar { opacity: 1; pointer-events: auto; }
.camada { position: fixed; inset: 0; z-index: -1; opacity: 0; clip-path: circle(var(--r0, 0px) at var(--ox, 50%) var(--oy, 50%)); }
.camada.abre { clip-path: circle(150vmax at var(--ox, 50%) var(--oy, 50%)); opacity: 1; transition: clip-path 1.1s cubic-bezier(.3,.6,.2,1), opacity .9s ease; }
.camada.ok { background: var(--verde); }
.camada.espera { background: var(--laranja); }
.camada.erro { background: var(--vermelho); }
#linha-titulo { display: flex; align-items: center; justify-content: center; gap: 12px; height: 64px; max-width: 92vw; margin: 0 0 8px; }
#resultado #linha-titulo svg { width: 64px; height: 64px; flex-shrink: 0; transform: scale(.3); transition: transform .6s cubic-bezier(.34,1.56,.64,1) .1s; }
#resultado.mostrar #linha-titulo svg { transform: scale(1); }
#resultado.ok.mostrar #linha-titulo svg { animation: respirar 1.8s ease-in-out 1.3s infinite; }
#resultado.erro #linha-titulo svg { width: 52px; height: 52px; }
#resultado.erro.mostrar #linha-titulo svg { animation: giroX .9s cubic-bezier(.3,1.3,.5,1) .15s both, tremer .5s ease 1.1s; }
#resultado.espera #linha-titulo, #resultado.espera #res-texto { visibility: hidden; }
#resultado .traco { fill: none; stroke: #fff; stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 100; stroke-dashoffset: 100; }
#resultado.mostrar .traco { animation: desenhar .6s ease .45s forwards; }
#resultado.ok .x { display: none; }
#resultado.erro .v { display: none; }
#resultado h2 { font-size: 28px; margin: 0; text-align: left; opacity: 0; transform: scale(.94); }
#res-texto { font-size: 16px; margin: 0 0 8px; max-width: 340px; opacity: 0; transform: scale(.94); }
#resultado.mostrar h2 { animation: surgir .5s ease .6s forwards; }
#res-texto:empty { display: none; }
#resultado.mostrar #res-texto { animation: surgir .5s ease .75s forwards; }
/* Score compacto */
#resultado.sem-score #risco { display: none; }
#risco { width: 280px; margin-top: 0; padding: 10px 18px; color: #333; background: rgba(255,255,255,.96); border-radius: 18px; opacity: 0; transform: translateY(20px) scale(.95); transition: opacity .5s ease, transform .5s cubic-bezier(.34,1.56,.64,1); }
#risco.mostrar { opacity: 1; transform: none; }
#risco svg { display: block; width: 150px; height: auto; margin: 0 auto; }
.risco-titulo { font-size: 11px; letter-spacing: .5px; text-transform: uppercase; color: #777; margin-bottom: 4px; }
#risco-ponteiro { transform-box: view-box; transform-origin: 100px 100px; transform: rotate(-90deg); transition: transform 2.2s cubic-bezier(.22,1.2,.36,1); }
.risco-linha { display: flex; align-items: center; justify-content: center; height: 40px; }
#risco-numero { min-width: 52px; font-size: 32px; font-weight: bold; color: #333; text-align: center; transition: color .5s; }
.selo { display: inline-flex; width: 28px; height: 28px; margin-right: 8px; align-items: center; justify-content: center; border-radius: 50%; color: #fff; font-weight: bold; font-size: 16px; transform: scale(0); transition: transform .5s cubic-bezier(.34,1.56,.64,1); }
.selo.pop { transform: scale(1); }
#risco-rotulo { min-height: 20px; font-size: 14px; font-weight: bold; }
/* Cartão com as informações da transação */
#info { width: 280px; margin-top: 10px; padding: 10px 18px 4px; text-align: left; color: #333; background: rgba(255,255,255,.96); border-radius: 18px; opacity: 0; transform: translateY(10px); transition: opacity .5s ease, transform .5s ease; }
#info.ver { opacity: 1; transform: none; }
.info-titulo { margin-bottom: 4px; text-align: center; font-size: 11px; letter-spacing: .5px; text-transform: uppercase; color: #777; }
.info-linha { display: flex; align-items: center; justify-content: space-between; gap: 10px; height: 30px; font-size: 13px; border-top: 1px solid #eee; }
.info-linha span { flex-shrink: 0; color: #777; }
.info-linha b { display: flex; align-items: center; gap: 6px; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-weight: 600; color: #333; }
.info-linha img { height: 16px; width: auto; max-width: 40px; }
#info-motivo-linha { display: none; }
#resultado.erro #info-motivo-linha { display: flex; }
#info-motivo { display: block; min-width: 0; max-width: 65%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #c0392b; cursor: pointer; }
#info-motivo.aberto { white-space: normal; text-align: right; }
#info-motivo-linha { height: auto; min-height: 30px; }
/* Botões da tela de resultado */
#acoes { width: 280px; margin-top: 10px; opacity: 0; pointer-events: none; transition: opacity .5s ease; }
#acoes.ver { opacity: 1; pointer-events: auto; }
#acoes button { display: block; width: 100%; height: 46px; margin: 0 0 8px; font-size: 16px; font-weight: bold; color: #fff; background: transparent; border: 2px solid #fff; border-radius: 999px; cursor: pointer; transition: background .2s, color .2s, transform .15s; }
#acoes button:hover { background: #fff; color: var(--verde); }
#resultado.erro #acoes button:hover { color: var(--vermelho); }
#acoes button:active { transform: scale(.96); }
#acoes button.escondido { display: none; }
.confete { position: fixed; z-index: 1001; width: 8px; height: 14px; pointer-events: none; will-change: transform, opacity; }
@keyframes subir { from { opacity: 0; transform: scale(.94); } to { opacity: 1; transform: none; } }
@keyframes entrar { from { opacity: 0; transform: scale(.97); } to { opacity: 1; transform: none; } }
@keyframes girar { to { transform: rotate(360deg); } }
@keyframes giro { from { transform: rotate(-180deg) scale(.6); } to { transform: none; } }
@keyframes tremer { 0%,100% { transform: translateX(0); } 20% { transform: translateX(-8px); } 40% { transform: translateX(8px); } 60% { transform: translateX(-6px); } 80% { transform: translateX(6px); } }
@keyframes pulsar { 0%,100% { opacity: 1; } 50% { opacity: .4; } }
@keyframes desenhar { to { stroke-dashoffset: 0; } }
@keyframes surgir { to { opacity: 1; transform: none; } }
@keyframes respirar { 0%,100% { transform: scale(1); } 50% { transform: scale(1.1); } }
@keyframes anel { to { opacity: 1; } }
@keyframes giroX { from { transform: rotate(-360deg) scale(.2); } to { transform: rotate(0deg) scale(1); } }
@keyframes xentra { from { transform: rotate(-180deg) scale(.4); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes checkpop { from { transform: translateY(-2px) rotate(45deg) scale(0); } to { transform: translateY(-2px) rotate(45deg) scale(1); } }
/* Ajuste visual */
#linha-titulo { height: 72px; gap: 14px; margin: 0 0 16px; }
#resultado #linha-titulo svg { width: 58px; height: 58px; }
#resultado.erro #linha-titulo svg { width: 50px; height: 50px; }
#resultado h2 { font-size: clamp(15px, 4.5vw, 18px); font-weight: 700; letter-spacing: -0.02em; white-space: nowrap; line-height: 1.1; }
#res-texto { margin: 0 0 16px; font-size: 15px; line-height: 1.4; letter-spacing: .01em; }
#risco, #info, #acoes { width: 300px; max-width: 100%; margin-left: auto; margin-right: auto; }
#risco { margin-top: 0; }
#info { margin-top: 20px; }
#acoes { margin-top: 20px; }
#acoes button { margin: 0 0 12px; }
#acoes button:last-child { margin-bottom: 0; }
/* Status dentro dos dados da transação */
#linha-titulo, #res-texto { display: none; }
.status-ic { width: 16px; height: 16px; flex-shrink: 0; animation: estatus .5s cubic-bezier(.34,1.56,.64,1) both; }
.status-ic path { fill: none; stroke: currentColor; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 100; stroke-dashoffset: 100; animation: desenhar .6s ease .15s forwards; }
@keyframes estatus { from { transform: scale(.2) rotate(-90deg); } to { transform: none; } }
/* Pix: fundo laranja e janela de vidro translúcido */
#pix-modal { background: var(--laranja); -webkit-backdrop-filter: none; backdrop-filter: none; }
.pix-janela { color: #fff; background: rgba(255,196,110,.4); -webkit-backdrop-filter: blur(7px); backdrop-filter: blur(7px); border: 1px solid rgba(255,255,255,.45); }
#pix-valor, #pix-status { color: rgba(255,255,255,.92); }
#pix-qr { background: rgba(255,255,255,.92); border: 1px solid rgba(255,255,255,.6); }
#pix-codigo { color: #fff; background: rgba(255,255,255,.14); border: 1px solid rgba(255,255,255,.4); }
#pix-copiar { color: #8a5a0b; background: rgba(255,255,255,.92); border: 0; }
#pix-cancelar { color: #fff; background: rgba(255,255,255,.12); border: 1px solid rgba(255,255,255,.5); }
/* Modo escuro: caixas e cores em tons escuros */
[data-tema='escuro'] #risco, [data-tema='escuro'] #info { color: #f5f5f5; background: rgba(20,20,20,.9); border: 1px solid #2e2e2e; }
[data-tema='escuro'] .risco-titulo, [data-tema='escuro'] .info-titulo, [data-tema='escuro'] .info-linha span { color: #9a9a9a; }
[data-tema='escuro'] #risco-numero, [data-tema='escuro'] .info-linha b { color: #f5f5f5; }
[data-tema='escuro'] .info-linha { border-top-color: #2e2e2e; }
[data-tema='escuro'] #info-motivo { color: #ff7b6e; }
[data-tema='escuro'] #risco-ponteiro line { stroke: #f5f5f5; }
[data-tema='escuro'] #risco-ponteiro circle { fill: #f5f5f5; }
[data-tema='escuro'] #risco svg { filter: saturate(.8) brightness(.92); }
[data-tema='escuro'] .pix-janela { background: rgba(255,170,70,.24); border-color: rgba(255,255,255,.22); }
[data-tema='escuro'] #pix-copiar { color: #3a2506; background: rgba(255,255,255,.88); }
/* Pix aprovado: check sobre o QR Code, que esmaece */
#pix-qr-caixa { position: relative; display: inline-block; }
#pix-qr { transition: opacity .9s ease, filter .9s ease; }
#pix-qr-caixa.pago #pix-qr { opacity: .06; filter: blur(4px); }
#pix-check { position: absolute; inset: 0; margin: auto; width: 96px; height: 96px; opacity: 0; transform: scale(.4); transition: opacity .4s ease .1s, transform .6s cubic-bezier(.34,1.56,.64,1) .1s; }
#pix-qr-caixa.pago #pix-check { opacity: 1; transform: none; }
#pix-check path { fill: none; stroke: #fff; stroke-width: 7; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 100; stroke-dashoffset: 100; }
#pix-qr-caixa.pago #pix-check path { animation: desenhar .6s ease .4s forwards; }
[data-tema='escuro'] #pix-check circle { fill: #1f7a45; }
/* Pix: sem borda branca, só os botões têm borda */
.pix-janela, [data-tema='escuro'] .pix-janela { border: 0; }
#pix-qr { border: 0; }
#pix-codigo { border: 0; }
#pix-status { margin: 14px 0 0; line-height: 1.2; }
#pix-valor { margin: 0 0 14px; }
#pix-qr-caixa { display: block; width: 200px; height: 200px; margin: 0 auto; }
#pix-qr { display: block; width: 200px; height: 200px; }
#pix-codigo { margin-top: 14px; padding: 12px 14px; font-size: 12px; line-height: 1.4; text-align: left; word-break: break-all; overflow: hidden; border-radius: 16px; }
.pix-janela button { margin-top: 14px; }
#pix-copiar, #pix-cancelar, [data-tema='escuro'] #pix-copiar { color: #fff; background: transparent; border: 1px solid rgba(255,255,255,.75); transition: background .2s, border-color .2s, transform .15s; }
#pix-copiar:hover, #pix-cancelar:hover, [data-tema='escuro'] #pix-copiar:hover { color: var(--laranja); background: #fff; border-color: #fff; }
[data-tema='escuro'] #pix-cancelar:hover { color: var(--laranja); background: #fff; border-color: #fff; }
/* Sem sombras em lugar nenhum */
*, *::before, *::after { box-shadow: none !important; text-shadow: none !important; }
#resultado #linha-titulo svg { filter: none !important; }
/* ADMIN */
#btn-admin { position: static; height: 46px; padding: 0 20px; border-radius: 999px; border: 1px solid var(--borda); background: var(--caixa); color: var(--texto); font-size: 14px; font-weight: 600; cursor: pointer; transition: background .2s, color .2s, border-color .2s; }
#btn-admin:hover { background: var(--inv-bg); color: var(--inv-fg); border-color: var(--inv-bg); }
#btn-voltar { position: static; height: 46px; padding: 0 20px; border-radius: 999px; border: 1px solid var(--borda); background: var(--caixa); color: var(--texto); font-size: 14px; font-weight: 600; cursor: pointer; white-space: nowrap; overflow: hidden; max-width: 140px; opacity: 1; transform: translateX(0); transition: max-width .4s cubic-bezier(.4,0,.2,1), padding .4s cubic-bezier(.4,0,.2,1), margin .4s cubic-bezier(.4,0,.2,1), opacity .3s ease, transform .4s cubic-bezier(.4,0,.2,1), border-width .4s, background .2s, color .2s, border-color .2s; }
#btn-voltar.fora { max-width: 0; padding-left: 0; padding-right: 0; margin-right: -8px; border-width: 0; opacity: 0; transform: translateX(-40px); pointer-events: none; }
#btn-voltar:hover { background: var(--inv-bg); color: var(--inv-fg); border-color: var(--inv-bg); }
#admin-modal { position: fixed; inset: 0; z-index: 1100; display: none; justify-content: center; padding: 20px; overflow-y: auto; background: var(--fundo); color: var(--texto); }
#admin-modal.aberto { display: flex; }
.admin-caixa { position: relative; width: 100%; max-width: 560px; height: fit-content; margin: 70px auto 30px; padding: 28px; background: var(--caixa); color: var(--texto); border: 1px solid var(--borda); border-radius: 24px; animation: subir .5s cubic-bezier(.2,.8,.2,1) both; }
.admin-topo { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
.admin-topo h1 { margin: 0; }
.admin-caixa:not(.logado) .admin-topo { justify-content: center; margin-bottom: 28px; }
.admin-caixa:not(.logado) .admin-topo h1 { width: 100%; text-align: center; }
.admin-acoes { display: none; align-items: center; gap: 8px; margin-left: auto; }
/* Botões do admin: cor invertida ao passar o mouse */
.admin-botao { height: 44px; padding: 0 20px; font-size: 15px; font-weight: bold; cursor: pointer; color: var(--fundo); background: var(--texto); border: 1px solid var(--texto); border-radius: 999px; transition: transform .15s, opacity .2s, background .2s, color .2s, border-color .2s, width .35s cubic-bezier(.4,0,.2,1); }
.admin-botao:hover:not(:disabled) { transform: translateY(-2px); color: var(--texto); background: var(--fundo); }
.admin-botao:active:not(:disabled) { transform: scale(.97); }
.admin-botao:disabled { opacity: .6; cursor: not-allowed; }
.admin-botao.claro { color: var(--texto); background: transparent; border: 1px solid var(--borda); }
.admin-botao.claro:hover:not(:disabled) { color: var(--inv-fg); background: var(--inv-bg); border-color: var(--inv-bg); }
#admin-fechar, #admin-sair { display: none; }
#admin-barra { height: 0; margin: 0; }
/* Login: tudo centralizado */
#admin-senha { text-align: center; }
#admin-login-area .admin-botao { display: block; position: relative; width: 100%; height: 50px; margin: 14px auto 0; }
#admin-erro { min-height: 20px; margin-top: 12px; font-size: 14px; text-align: center; color: #c0392b; }
#admin-erro:empty { display: none; min-height: 0; margin: 0; }
/* Botão Entrar: vira uma bolinha preta girando e depois um check */
#admin-entrar.carregando, #admin-entrar.concluido { width: 50px; min-width: 50px; height: 50px; padding: 0; margin-left: auto; margin-right: auto; font-size: 0; line-height: 0; color: transparent; opacity: 1; pointer-events: none; transform: none; box-sizing: border-box; overflow: hidden; }
#admin-entrar.carregando { background: var(--inv-bg); border-color: var(--inv-bg); }
#admin-entrar.carregando::after { content: ''; position: absolute; top: 0; right: 0; bottom: 0; left: 0; width: 26px; height: 26px; margin: auto; box-sizing: border-box; border: 3px solid var(--inv-fg); border-top-color: transparent; border-radius: 50%; animation: girar .8s linear infinite; }
#admin-entrar.concluido { background: #27ae60; border-color: #27ae60; }
#admin-entrar.concluido::after { content: ''; position: absolute; top: 0; right: 0; bottom: 0; left: 0; width: 10px; height: 20px; margin: auto; box-sizing: border-box; border: solid #fff; border-width: 0 3px 3px 0; transform: translateY(-2px) rotate(45deg); animation: checkpop .35s cubic-bezier(.34,1.56,.64,1) both; }
#admin-painel.entrando { animation: painelSuave .7s ease both; }
@keyframes painelSuave { from { opacity: 0; transform: scale(.97); } to { opacity: 1; transform: none; } }
/* Ícone de status da conta, ao lado de Pagamentos */
#admin-conta { display: none; align-items: center; margin: 0 0 0 -4px; cursor: default; }
#admin-conta svg { width: 26px; height: 26px; }
#admin-conta.c-ok { color: #27ae60; }
#admin-conta.c-doc { color: #f39c12; }
#admin-conta.c-bloq { color: #e74c3c; }
#admin-conta .c { fill: transparent; stroke: currentColor; stroke-width: 2; transition: fill .2s; }
#admin-conta .g { stroke: currentColor; transition: stroke .2s; }
#admin-conta:hover .c { fill: currentColor; }
#admin-conta:hover .g { stroke: #fff; }
/* Atualizar e Sacar */
#admin-atualizar, #admin-sacar { display: flex; align-items: center; justify-content: center; flex-shrink: 0; height: 40px; background: transparent; }
#admin-atualizar { width: 40px; padding: 0; }
#admin-sacar { padding: 0 18px; font-size: 14px; }
#admin-atualizar:hover:not(:disabled), #admin-sacar:hover:not(:disabled) { transform: none; color: var(--inv-fg); background: var(--inv-bg); border-color: var(--inv-bg); }
#admin-atualizar svg { width: 20px; height: 20px; transition: transform .5s ease; }
#admin-atualizar:hover svg { transform: rotate(180deg); }
#admin-atualizar:active svg { transform: rotate(360deg); }
#admin-atualizar.girando { pointer-events: none; }
#admin-atualizar.girando svg, #admin-atualizar.girando:hover svg, #admin-atualizar.girando:active svg { transition: none; animation: girar .8s linear infinite; }
/* Resumo: espaçamentos iguais em cima e embaixo */
#admin-resumo { margin: 0 0 8px; padding: 0 2px; font-size: 14px; }
.rs-linha { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 2px; color: var(--suave); border-top: 1px solid var(--borda); }
.rs-linha:first-child { border-top: 0; }
.rs-linha b { color: var(--texto); font-weight: 600; text-align: right; }
.rs-data { font-weight: 400; font-size: 12.5px; color: var(--suave); }
.pg { border-top: 1px solid var(--borda); animation: entrar .35s ease both; }
.pg-linha { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 14px 2px; cursor: pointer; }
.pg-esq { display: flex; align-items: center; gap: 12px; min-width: 0; }
.pg-logo { width: 36px; height: 36px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; border: 1px solid var(--borda); border-radius: 50%; overflow: hidden; background: #fff; }
.pg-logo img { width: 22px; height: 22px; object-fit: contain; }
.pg-valor { font-size: 17px; font-weight: 700; }
.pg-data { font-size: 12.5px; color: var(--suave); }
.pg-dir { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
.pg-status { display: inline-flex; align-items: center; justify-content: center; gap: 6px; flex-shrink: 0; min-width: 96px; padding: 5px 12px; font-size: 12.5px; font-weight: 600; border-radius: 999px; border: 1px solid var(--borda); }
.pg-status.ok { color: #27ae60; border-color: #27ae60; }
.pg-status.ruim { color: #e74c3c; border-color: #e74c3c; }
.pg-status.espera { color: #f39c12; border-color: #f39c12; }
.st-cor.ok { color: #27ae60; }
.st-cor.ruim { color: #e74c3c; }
.st-cor.espera { color: #f39c12; }
.pg-detalhe { display: none; margin: 0 0 14px; padding: 6px 16px 14px; border: 1px solid var(--borda); border-radius: 18px; background: var(--destaque-suave); max-height: 70vh; overflow-y: auto; }
.pg.aberto .pg-detalhe { display: block; animation: entrar .3s ease both; }
.pg-item { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 34px; font-size: 13px; border-top: 1px solid var(--borda); }
.pg-item:first-child { border-top: 0; }
.pg-item > span { flex-shrink: 0; color: var(--suave); }
.pg-item > b { display: flex; align-items: center; justify-content: flex-end; gap: 7px; min-width: 0; overflow: hidden; font-weight: 600; text-align: right; }
.pg-item > b > span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pg-item img { width: 22px; height: 18px; object-fit: contain; flex-shrink: 0; }
.pg-item .bandeira { width: 22px; height: 16px; object-fit: cover; border-radius: 3px; }
.pg-item .quebra { white-space: normal; word-break: break-all; font-size: 12px; }
.pg-item .banco-nome { cursor: pointer; }
.pg-item .banco-nome.aberto { white-space: normal; text-overflow: clip; }
.pg-reembolso { margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--borda); }
.pg-reembolso .linha-campo input { height: 44px; }
.pg-reembolso .admin-botao { height: 44px; white-space: nowrap; }
.pg-reembolso small { margin-top: 6px; }
.pg-msg { min-height: 18px; margin-top: 8px; font-size: 13px; color: #c0392b; }
.pg-msg.certo { color: #27ae60; }
#admin-paginas { display: flex; flex-wrap: nowrap; overflow-x: auto; justify-content: safe center; gap: 8px; margin-top: 18px; padding-bottom: 6px; }
.admin-pag { flex-shrink: 0; min-width: 44px; height: 44px; padding: 0 14px; font-size: 15px; cursor: pointer; color: var(--texto); background: var(--campo); border: 1px solid var(--borda); border-radius: 999px; transition: transform .15s, border-color .25s, background .2s, color .2s; }
.admin-pag:hover { transform: translateY(-2px); color: var(--inv-fg); background: var(--inv-bg); border-color: var(--inv-bg); }
.admin-pag.ativa { font-weight: bold; border-color: var(--texto); }
.pg-rf { margin-top: 10px; padding: 4px 12px; border: 1px solid var(--borda); border-radius: 14px; background: var(--campo); }
.pg-rf .pg-status { padding: 2px 10px; }
/* Cartão Dados da transação maior */
#risco, #info, #acoes { width: 340px; }
#info { padding: 14px 22px 8px; }
.info-titulo { margin-bottom: 8px; font-size: 12px; }
.info-linha { height: 40px; font-size: 15px; }
.info-linha img { height: 18px; }
#info-motivo-linha { min-height: 40px; }
/* Botões do canto nas telas laranja, verde e vermelha */
body:has(.camada, #pix-modal.aberto, #reembolso-modal.aberto) #btn-admin,
body:has(.camada, #pix-modal.aberto, #reembolso-modal.aberto) #btn-voltar,
body:has(.camada, #pix-modal.aberto, #reembolso-modal.aberto) #tema {
  background: transparent; color: #fff; border: 1px solid rgba(255,255,255,.75);
  transition: background .2s, color .2s;
}
body:has(.camada, #pix-modal.aberto, #reembolso-modal.aberto) #btn-admin:hover,
body:has(.camada, #pix-modal.aberto, #reembolso-modal.aberto) #btn-voltar:hover,
body:has(.camada, #pix-modal.aberto, #reembolso-modal.aberto) #tema:hover { background: #fff; border-color: #fff; transform: none; }
body:has(.camada.espera, #pix-modal.aberto, #reembolso-modal.carregando) #btn-admin:hover,
body:has(.camada.espera, #pix-modal.aberto, #reembolso-modal.carregando) #btn-voltar:hover,
body:has(.camada.espera, #pix-modal.aberto, #reembolso-modal.carregando) #tema:hover { color: var(--laranja); }
body:has(.camada.ok, #reembolso-modal.ok) #btn-admin:hover,
body:has(.camada.ok, #reembolso-modal.ok) #btn-voltar:hover,
body:has(.camada.ok, #reembolso-modal.ok) #tema:hover { color: var(--verde); }
body:has(.camada.erro, #reembolso-modal.erro) #btn-admin:hover,
body:has(.camada.erro, #reembolso-modal.erro) #btn-voltar:hover,
body:has(.camada.erro, #reembolso-modal.erro) #tema:hover { color: var(--vermelho); }
/* Botão X: mesmo estilo em todas as janelas, gira ao aparecer e ao passar o mouse */
.btn-x { display: flex; align-items: center; justify-content: center; width: 34px; height: 34px; padding: 0; font-size: 16px; line-height: 1; color: var(--texto); background: transparent; border: 1px solid var(--borda); border-radius: 50%; cursor: pointer; transition: transform .3s ease, color .2s, background .2s, border-color .2s; }
.btn-x:hover { transform: rotate(90deg); color: var(--inv-fg); background: var(--inv-bg); border-color: var(--inv-bg); }
.btn-x:active { transform: rotate(90deg) scale(.92); }
.aberto .btn-x { animation: xentra .45s cubic-bezier(.34,1.56,.64,1); }
/* Tela de reembolso */
#reembolso-modal { position: fixed; inset: 0; z-index: 1160; display: flex; align-items: center; justify-content: center; padding: 20px; text-align: center; color: #fff; background: var(--laranja); opacity: 0; pointer-events: none; transition: opacity .35s ease, background 1.2s ease; }
#reembolso-modal.aberto { opacity: 1; pointer-events: auto; }
#reembolso-modal.carregando { background: var(--laranja); }
#reembolso-modal.ok { background: var(--verde); }
#reembolso-modal.erro { background: var(--vermelho); }
.rb-conteudo { width: 100%; max-width: 320px; }
#rb-icone, #sq-icone { width: 72px; height: 72px; margin: 0 auto 20px; }
#rb-icone .roda, #sq-icone .roda { width: 72px; height: 72px; border: 5px solid rgba(255,255,255,.35); border-top-color: #fff; border-radius: 50%; animation: girar .9s linear infinite; }
#rb-icone svg, #sq-icone svg { width: 72px; height: 72px; animation: estatus .5s cubic-bezier(.34,1.56,.64,1) both; }
#rb-icone .traco, #sq-icone .traco { fill: none; stroke: var(--verde); stroke-width: 9; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 100; stroke-dashoffset: 100; animation: desenhar .6s ease .15s forwards; }
#reembolso-modal.erro #rb-icone .traco, #saque-modal.erro #sq-icone .traco { stroke: var(--vermelho); }
#reembolso-modal.erro #rb-icone svg, #saque-modal.erro #sq-icone svg { animation: giroX .9s cubic-bezier(.3,1.3,.5,1) both; }
#rb-icone .xg, #sq-icone .xg { transform-box: fill-box; transform-origin: center; transition: transform .5s ease; }
#rb-icone svg:hover .xg, #sq-icone svg:hover .xg { transform: rotate(180deg); }
#rb-titulo { margin: 0 0 8px; font-size: 22px; font-weight: 700; }
#rb-texto { min-height: 22px; margin: 0 0 24px; font-size: 15px; line-height: 1.4; color: rgba(255,255,255,.92); }
#rb-fechar { display: none; width: 100%; height: 46px; font-size: 16px; font-weight: bold; color: #fff; background: transparent; border: 2px solid #fff; border-radius: 999px; cursor: pointer; transition: background .2s, color .2s, transform .15s; }
#rb-fechar:hover { background: #fff; color: var(--verde); }
#reembolso-modal.erro #rb-fechar:hover { color: var(--vermelho); }
#rb-fechar:active { transform: scale(.96); }
/* Janela de detalhes da transação */
#detalhe-modal { position: fixed; inset: 0; z-index: 1150; display: flex; align-items: center; justify-content: center; padding: 20px; background: rgba(0,0,0,.35); opacity: 0; pointer-events: none; transition: opacity .35s ease; }
#detalhe-modal.aberto { opacity: 1; pointer-events: auto; }
[data-tema='escuro'] #detalhe-modal, [data-tema='escuro'] #saque-modal { background: rgba(0,0,0,.85); }
.dt-janela { position: relative; width: 100%; max-width: 420px; max-height: 100%; overflow-y: auto; padding: 24px; color: var(--texto); background: var(--caixa); border: 1px solid var(--borda); border-radius: 24px; transform: scale(.9); opacity: 0; transition: transform .3s cubic-bezier(.2,.8,.2,1), opacity .25s ease; }
#detalhe-modal.aberto .dt-janela { transform: none; opacity: 1; }
.dt-janela h3 { margin: 0; padding-right: 44px; font-size: 20px; }
#dt-corpo .pg-detalhe { display: block; margin: 14px 0 0; max-height: none; overflow: visible; }
#dt-fechar { position: absolute; top: 18px; right: 18px; }
/* Janela de saque: fundo escurecido, cartão laranja, verde ou vermelho */
#saque-modal { position: fixed; inset: 0; z-index: 1170; display: flex; align-items: center; justify-content: center; padding: 20px; background: rgba(0,0,0,.45); opacity: 0; pointer-events: none; transition: opacity .35s ease; }
#saque-modal.aberto { opacity: 1; pointer-events: auto; }
.sq-janela { position: relative; width: 100%; max-width: 380px; padding: 28px 24px 24px; text-align: center; color: var(--texto); background: var(--caixa); border: 1px solid var(--borda); border-radius: 24px; transform: scale(.9); opacity: 0; transition: transform .3s cubic-bezier(.2,.8,.2,1), opacity .25s ease, background 1.2s ease, color 1.2s ease, border-color 1.2s ease; }
#saque-modal.aberto .sq-janela { transform: none; opacity: 1; }
#saque-modal.carregando .sq-janela { color: #fff; background: var(--laranja); border-color: transparent; }
#saque-modal.ok .sq-janela { color: #fff; background: var(--verde); border-color: transparent; }
#saque-modal.erro .sq-janela { color: #fff; background: var(--vermelho); border-color: transparent; }
#sq-icone { display: none; }
#saque-modal.carregando #sq-icone, #saque-modal.ok #sq-icone, #saque-modal.erro #sq-icone { display: block; }
#sq-titulo { margin: 0 0 8px; font-size: 22px; font-weight: 700; }
#sq-texto { margin: 0; font-size: 15px; line-height: 1.4; color: var(--suave); }
#sq-texto:empty { display: none; }
#saque-modal.carregando #sq-texto, #saque-modal.ok #sq-texto, #saque-modal.erro #sq-texto { color: rgba(255,255,255,.92); }
.sq-campo { display: none; text-align: left; }
#saque-modal.escolher .sq-campo { display: block; }
.sq-campo label { margin: 16px 0 8px; }
.sq-janela .admin-botao { display: none; width: 100%; height: 46px; margin-top: 12px; }
#saque-modal.escolher #sq-confirmar, #saque-modal.escolher #sq-cancelar, #saque-modal.ok #sq-fechar, #saque-modal.erro #sq-fechar { display: block; }
#saque-modal.ok .sq-janela .admin-botao, #saque-modal.erro .sq-janela .admin-botao { color: #fff; background: transparent; border: 2px solid #fff; }
#saque-modal.ok .sq-janela .admin-botao:hover:not(:disabled) { color: var(--verde); background: #fff; }
#saque-modal.erro .sq-janela .admin-botao:hover:not(:disabled) { color: var(--vermelho); background: #fff; }
#sq-x { position: absolute; top: 16px; right: 16px; display: none; }
#saque-modal.escolher #sq-x, #saque-modal.ok #sq-x, #saque-modal.erro #sq-x { display: flex; }
#saque-modal.ok .btn-x, #saque-modal.erro .btn-x { color: #fff; border-color: rgba(255,255,255,.75); }
#saque-modal.ok .btn-x:hover { color: var(--verde); background: #fff; border-color: #fff; }
#saque-modal.erro .btn-x:hover { color: var(--vermelho); background: #fff; border-color: #fff; }
/* Saque: carinha verde sorrindo, botão laranja carregando, explosão verde, recusa treme */
#saque-modal.escolher #sq-icone, #saque-modal.semsaldo #sq-icone, #saque-modal.recusado #sq-icone { display: block; }
#sq-icone .carinha { width: 72px; height: 72px; }
#saque-modal.escolher #sq-icone { color: var(--verde); }
#saque-modal.semsaldo #sq-icone, #saque-modal.recusado #sq-icone { color: var(--vermelho); }
#saque-modal.recusado #sq-icone .carinha { animation: tremer .5s ease both; }
#saque-modal.recusado #sq-texto, #saque-modal.semsaldo #sq-texto { color: var(--suave); }
#saque-modal.recusado #sq-fechar, #saque-modal.recusado #sq-x { display: block; }
#saque-modal.recusado #sq-x { display: flex; }
/* a carinha vira botão laranja carregando */
#sq-icone .btn-carrega { width: 72px; height: 72px; border-radius: 50%; background: var(--laranja); display: flex; align-items: center; justify-content: center; animation: estatus .4s cubic-bezier(.34,1.56,.64,1) both; }
#sq-icone .btn-carrega .roda { width: 36px; height: 36px; border-width: 4px; }
#saque-modal.carregando .sq-janela { background: var(--caixa); color: var(--texto); border-color: var(--borda); }
#saque-modal.carregando #sq-texto { color: var(--suave); }
/* explosão verde: cobre a tela toda a partir do centro */
#sq-explosao { position: fixed; left: 50%; top: 50%; width: 20px; height: 20px; margin: -10px 0 0 -10px; border-radius: 50%; background: var(--verde); transform: scale(0); pointer-events: none; z-index: 0; }
#saque-modal.ok #sq-explosao { animation: explodir .8s cubic-bezier(.5,0,.2,1) forwards; }
@keyframes explodir { to { transform: scale(400); } }
#saque-modal.ok .sq-janela { background: transparent; border-color: transparent; box-shadow: none; z-index: 1; }
/* X das janelas: aparece parado, só gira ao passar o mouse */
.aberto .btn-x { animation: none; }
/* Carinha triste: treme de lado, sem subir de baixo */
@keyframes sqTremer { 0%,100% { transform: translateX(0); } 15% { transform: translateX(-10px); } 30% { transform: translateX(10px); } 45% { transform: translateX(-8px); } 60% { transform: translateX(8px); } 75% { transform: translateX(-4px); } 90% { transform: translateX(4px); } }
#saque-modal.semsaldo #sq-icone svg, #saque-modal.recusado #sq-icone svg { animation: none !important; transform: none !important; opacity: 1 !important; }
#saque-modal.semsaldo #sq-icone .carinha, #saque-modal.recusado #sq-icone .carinha { animation: sqTremer .6s ease-in-out 1 !important; }
/* Ícone da conta sem informação: invertido */
#admin-conta.c-desc { color: #999; }
#admin-conta.c-desc .c { fill: transparent; stroke: #999; }
#admin-conta.c-desc .g { stroke: #999; }
#admin-conta.c-desc:hover .c { fill: #999; }
#admin-conta.c-desc:hover .g { stroke: #fff; }
/* Botões de página sobem sem serem cortados */
#admin-paginas { padding-top: 8px; margin-top: 10px; }

/* Detalhes da transação e saque: o fundo escuro passa por cima dos botões do canto, que ficam em segundo plano */
#cantoEsq { position: fixed; top: 18px; left: 18px; display: flex; align-items: center; gap: 8px; z-index: 1200; }
body:has(#detalhe-modal.aberto, #saque-modal.aberto) #cantoEsq,
body:has(#detalhe-modal.aberto, #saque-modal.aberto) #tema { z-index: 1120; }
/* Ícone da conta no modo escuro: o miolo (check) fica escuro ao passar o mouse */
[data-tema='escuro'] #admin-conta:hover .g, [data-tema='escuro'] #admin-conta.c-desc:hover .g { stroke: var(--fundo); }
/* Botões do canto: só sobem de camada depois que o fundo escuro some por completo */
#cantoEsq { transition: z-index 0s linear .4s; }
#tema { transition: transform .2s, background .2s, color .2s, border-color .2s, z-index 0s linear .4s; }
body:has(#detalhe-modal.aberto, #saque-modal.aberto) #cantoEsq { transition: z-index 0s linear 0s; }
body:has(#detalhe-modal.aberto, #saque-modal.aberto) #tema { transition: transform .2s, background .2s, color .2s, border-color .2s, z-index 0s linear 0s; }
/* Local: mesma estética do IP, com a bandeira à direita do texto */
#seu-local { display: flex; align-items: center; gap: 6px; }
#seu-local img { height: 12px; width: auto; max-width: 20px; border-radius: 2px; flex-shrink: 0; }
</style></head><body>
<div id='cantoEsq'>
  <button type='button' id='btn-voltar' class='fora'>Voltar</button>
  <button type='button' id='btn-admin'>Admin</button>
</div>
<button type='button' id='tema' title='Modo claro ou escuro'></button>
<div class='caixa'>
  <h1>Pagamento</h1>
  <p id='seu-ip'></p>
  <p id='seu-local'></p>
  <div id='carteira-area' style='display:none'>
    <div id='botao-carteira'></div>
    <p>ou pague com Pix ou cartão</p>
  </div>
  <label for='valor'>Valor (R$)</label>
  <input type='number' id='valor' min='0.5' step='0.01' placeholder='0,00'>
  <label>Forma de pagamento</label>
  <div class='metodos'>
    <button type='button' id='btn-pix' class='ativo'><svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M12 2.8 L21.2 12 L12 21.2 L2.8 12 Z'/><path d='M8 8 L10.6 10.6 Q12 12 13.4 10.6 L16 8 M8 16 L10.6 13.4 Q12 12 13.4 13.4 L16 16'/></svg>Pix</button>
    <button type='button' id='btn-card'><svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><rect x='2.5' y='5' width='19' height='14' rx='2.5'/><path d='M2.5 10 H21.5 M6.5 15 H10'/></svg>Cartão</button>
  </div>
  <div id='area-cartao' style='display:none'></div>
  <div id='area-bin' style='display:none'>
    <label for='bin'>Primeiros 6 dígitos do cartão (só para identificar o banco)</label>
    <div class='linha-campo'>
      <input type='text' id='bin' inputmode='numeric' maxlength='6' placeholder='000000'>
      <div id='banco-info'></div>
    </div>
  </div>
  <div id='area-cep' style='display:none'>
    <label for='cep'>CEP do titular do cartão (opcional)</label>
    <div class='linha-campo'>
      <input type='text' id='cep' inputmode='numeric' maxlength='9' placeholder='00000-000'>
      <div id='cep-info'></div>
    </div>
  </div>
  <div id='area-extrato' style='display:none'>
    <label for='extrato'>Como quer que apareça no extrato do cartão</label>
    <input type='text' id='extrato' maxlength='15' placeholder='Ex: MARIA LOJA'>
    <small>Até 15 letras ou números, sem acento. Vai aparecer como DL* e o seu texto.</small>
    <label class='opcao'><input type='checkbox' id='preautorizar'> Só pré-autorizar (reservar o valor, sem cobrar agora)</label>
    <label class='opcao'><input type='checkbox' id='pedir3ds'> Pedir autenticação 3DS</label>
  </div>
  <button id='pagar'>Pagar com Pix</button>
  <div id='mensagem'></div>
</div>
<!-- Janela do Pix -->
<div id='pix-modal'>
  <div class='pix-janela'>
    <h3>Pague com Pix</h3>
    <p id='pix-valor'></p>
    <div id='pix-qr-caixa'>
      <img id='pix-qr' alt='QR Code Pix'>
      <svg id='pix-check' viewBox='0 0 120 120'><circle cx='60' cy='60' r='54' fill='#27ae60'/><path pathLength='100' d='M36 62 L54 80 L86 44'/></svg>
    </div>
    <textarea id='pix-codigo' rows='3' readonly></textarea>
    <button type='button' id='pix-copiar'>Copiar código</button>
    <p id='pix-status'>Aguardando pagamento...</p>
    <button type='button' id='pix-cancelar'>Cancelar</button>
  </div>
</div>
<!-- Tela cheia de resultado -->
<div id='resultado' class='ok'>
  <div id='linha-titulo'>
    <svg viewBox='0 0 120 120'>
      <circle cx='60' cy='60' r='54' fill='none' stroke='rgba(255,255,255,.35)' stroke-width='6'/>
      <path class='traco v' pathLength='100' d='M36 62 L54 80 L86 44'/>
      <path class='traco x' pathLength='100' d='M40 40 L80 80'/>
      <path class='traco x' pathLength='100' d='M80 40 L40 80'/>
    </svg>
    <h2 id='res-titulo'></h2>
  </div>
  <p id='res-texto'></p>
  <div id='risco'>
    <div class='risco-titulo'>Pontuação de risco</div>
    <svg viewBox='0 0 200 110'>
      <g id='risco-arcos'></g>
      <g id='risco-ponteiro'>
        <line x1='100' y1='100' x2='100' y2='34' stroke='#333' stroke-width='4' stroke-linecap='round'/>
        <circle cx='100' cy='100' r='8' fill='#333'/>
      </g>
    </svg>
    <div class='risco-linha'><span id='risco-selo' class='selo'></span><span id='risco-numero'>0</span></div>
    <div id='risco-rotulo'></div>
  </div>
  <div id='info'>
    <div class='info-titulo'>Dados da transação</div>
    <div class='info-linha'><span>Status</span><b id='info-status'>-</b></div>
    <div class='info-linha'><span>Valor</span><b id='info-valor'>-</b></div>
    <div class='info-linha'><span>Pagamento</span><b id='info-forma'>-</b></div>
    <div class='info-linha'><span>Cartão</span><b id='info-final'>-</b></div>
    <div class='info-linha'><span>CEP</span><b id='info-cep'>-</b></div>
    <div class='info-linha'><span>IP</span><b id='info-ip'>-</b></div>
    <div class='info-linha'><span>Local</span><b id='info-local'>-</b></div>
    <div class='info-linha' id='info-motivo-linha'><span>Motivo</span><b id='info-motivo'>-</b></div>
  </div>
  <div id='acoes'>
    <button type='button' id='repetir-botao'>Repetir transação</button>
    <button type='button' id='res-botao'>Tentar de novo</button>
  </div>
</div>
<!-- Painel de administrador -->
<div id='admin-modal'>
  <div class='admin-caixa' id='admin-caixa'>
    <div class='admin-topo'>
      <h1 id='admin-titulo'>Login de administrador</h1>
      <span id='admin-conta'></span>
      <div class='admin-acoes' id='admin-acoes'>
        <button type='button' class='admin-botao claro' id='admin-sacar'>Sacar</button>
        <button type='button' class='admin-botao claro' id='admin-atualizar' title='Atualizar' aria-label='Atualizar'><svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M21 12a9 9 0 1 1-3-6.7'/><path d='M21 4v5h-5'/></svg></button>
      </div>
      <button type='button' class='admin-botao claro' id='admin-fechar'>Fechar</button>
    </div>
    <div id='admin-login-area'>
      <input type='password' id='admin-senha' aria-label='Senha' autocomplete='current-password' placeholder='Digite a senha de administrador'>
      <button type='button' class='admin-botao' id='admin-entrar'>Entrar</button>
    </div>
    <div id='admin-painel' style='display:none'>
      <div id='admin-barra'>
        <button type='button' class='admin-botao claro' id='admin-sair'>Sair</button>
      </div>
      <div id='admin-resumo'></div>
      <div id='admin-lista'></div>
      <div id='admin-paginas'></div>
    </div>
    <div id='admin-erro'></div>
  </div>
</div>
<!-- Detalhes da transação -->
<div id='detalhe-modal'>
  <div class='dt-janela'>
    <button type='button' id='dt-fechar' class='btn-x' aria-label='Fechar'>✕</button>
    <h3 id='dt-titulo'></h3>
    <div id='dt-corpo'></div>
  </div>
</div>
<!-- Tela de reembolso -->
<div id='reembolso-modal'>
  <div class='rb-conteudo'>
    <div id='rb-icone'></div>
    <h2 id='rb-titulo'></h2>
    <p id='rb-texto'></p>
    <button type='button' id='rb-fechar'>Fechar</button>
  </div>
</div>
<!-- Janela de saque -->
<div id='saque-modal'>
  <div id='sq-explosao'></div>
  <div class='sq-janela'>
    <button type='button' id='sq-x' class='btn-x' aria-label='Fechar'>✕</button>
    <div id='sq-icone'></div>
    <h3 id='sq-titulo'></h3>
    <p id='sq-texto'></p>
    <div class='sq-campo'>
      <label for='sq-valor'>Valor do saque (R$)</label>
      <input type='number' id='sq-valor' min='0.01' step='0.01' placeholder='0,00'>
      <small id='sq-disp'></small>
    </div>
    <button type='button' class='admin-botao' id='sq-confirmar'>Confirmar saque</button>
    <button type='button' class='admin-botao claro' id='sq-cancelar'>Cancelar</button>
    <button type='button' class='admin-botao claro' id='sq-fechar'>Fechar</button>
  </div>
</div>
<script src='/app.js'></script>
</body>
</html>
