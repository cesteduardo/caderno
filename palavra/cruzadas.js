/* =====================================================================
   Cruzadas: grade, pistas, digitação e dicas
   ---------------------------------------------------------------------
   A grade do dia sai de montaCruz (comum.js), com até 14 palavras da
   lista dividida com o Caça-palavras: de 3 a 10 letras, nenhuma resposta
   do Termo, nenhuma do Caça de hoje. A pista é o significado; a dica, a
   etimologia e, se pedir de novo, uma letra.

   Como o Termo: a casa atual acende na cor de destaque, e a palavra certa
   vira verde-azulada e trava. Palavra completa e errada só treme, sem
   dizer qual letra está errada.

   Cada tecla mexe só na casa dela e nas palavras que passam por ela: a
   grade inteira só é desenhada ao abrir ou trocar de partida.
   ===================================================================== */
'use strict';
{
const T = {
  pt: { titulo: 'Palavras cruzadas', termo: 'Palavra: a de cinco letras', caca: 'Caça-palavras', cruzadas: 'Palavras cruzadas', termoC: 'Palavra', cacaC: 'Caça', cruzadasC: 'Cruzadas',
    ajuda: 'Como jogar', est: 'Estatísticas', ajustes: 'Ajustes', fechar: 'Voltar ao Caderno', idioma: 'Idioma', fecha: 'Fechar', outro: 'Outro', verbetes: 'Verbetes',
    anterior: 'Pista anterior', proxima: 'Próxima pista', dica: 'Dica: a etimologia e, de novo, uma letra',
    carrega: 'Carregando…', erro: 'Não consegui carregar as palavras. Recarregue a página.',
    conta: (a, n) => `<b>${a}</b> de ${n}`, extra: k => `Extra ${k}`, dicas: n => n === 1 ? '1 dica' : `${n} dicas`,
    horiz: 'Horizontais', vert: 'Verticais', dirs: { h: 'horizontal', v: 'vertical' }, origem: 'Origem:',
    vazio: 'Resolva uma palavra e a etimologia dela aparece aqui.', maisUma: 'Mais uma vez em Dica, e uma letra aparece.', dicaB: 'Dica',
    sig: 'Significado', eti: 'Etimologia', uso: 'Exemplo', trad: 'Em inglês',
    todas: (t, d) => `Completa em ${t}${d ? '' : ', sem dicas'}`,
    facil: 'Modo fácil', facilD: 'Cada palavra começa com a primeira letra dada. Não conta como dica.',
    pt: 'Pistas em português', ptD: 'A pista vira a tradução da palavra, em vez do significado em inglês.',
    escuro: 'Tema escuro', escuroD: 'O mesmo do Caderno: mudar aqui muda lá.',
    sonsD: 'Os sons seguem os Ajustes da Palavra (Silêncio, Notas, Macio ou Claro, e o volume).',
    feitos: 'concluídas', seq: 'dias seguidos', melhorT: 'melhor tempo', semDica: 'sem dicas',
    estNota: 'Conta as cruzadas do dia, em cada idioma. As extras não entram.',
    ajudaHtml: () => `<p>Dez palavras por dia, de <strong>3 a 10 letras</strong>, com a pista no significado. Nenhuma é resposta da Palavra, e nenhuma aparece no Caça-palavras do mesmo dia.</p>
      <p>Toque numa casa para escolher a palavra; toque de novo para trocar entre horizontal e vertical. As setas ao lado da pista passam para a próxima.</p>
      <p>Palavra certa <strong>fica verde</strong> e mostra a etimologia. Completa e errada, ela treme: alguma letra não é aquela.</p>
      <p>Travou? O botão de brilho mostra a <strong>etimologia</strong> como dica; tocando de novo, dá uma letra.</p>
      <p>No teclado: letras, Backspace, setas, espaço para trocar a direção, Enter ou Tab para a próxima pista. Acentos e cedilha entram sozinhos.</p>` },
  en: { titulo: 'Crossword', termo: 'Word: the five-letter game', caca: 'Word search', cruzadas: 'Crossword', termoC: 'Word', cacaC: 'Search', cruzadasC: 'Crossword',
    ajuda: 'How to play', est: 'Statistics', ajustes: 'Settings', fechar: 'Back to Caderno', idioma: 'Language', fecha: 'Close', outro: 'Another', verbetes: 'Entries',
    anterior: 'Previous clue', proxima: 'Next clue', dica: 'Hint: the etymology and, again, a letter',
    carrega: 'Loading…', erro: "Couldn't load the words. Reload the page.",
    conta: (a, n) => `<b>${a}</b> of ${n}`, extra: k => `Extra ${k}`, dicas: n => n === 1 ? '1 hint' : `${n} hints`,
    horiz: 'Across', vert: 'Down', dirs: { h: 'across', v: 'down' }, origem: 'Origin:',
    vazio: 'Solve a word and its etymology shows up here.', maisUma: 'Tap Hint once more for a letter.', dicaB: 'Hint',
    sig: 'Meaning', eti: 'Etymology', uso: 'Example', trad: 'In Portuguese',
    todas: (t, d) => `Finished in ${t}${d ? '' : ', no hints'}`,
    facil: 'Easy mode', facilD: 'Every word starts with its first letter given. That is not counted as a hint.',
    pt: 'Clues in Portuguese', ptD: 'The clue becomes the translation of the word instead of its meaning in English.',
    escuro: 'Dark theme', escuroD: 'Shared with Caderno: changing it here changes it there.',
    sonsD: 'Sounds follow the settings of the five-letter game (Off, Notes, Soft or Crisp, and the volume).',
    feitos: 'completed', seq: 'day streak', melhorT: 'best time', semDica: 'no hints',
    estNota: "Counts each day's crossword, per language. Extras don't count.",
    ajudaHtml: () => `<p>Ten words a day, <strong>3 to 10 letters</strong> long, with the meaning as the clue. None is an answer in the five-letter game, and none appears in the same day's word search.</p>
      <p>Tap a square to choose the word; tap it again to switch between across and down. The arrows by the clue move to the next one.</p>
      <p>A correct word <strong>turns green</strong> and shows its etymology. Complete but wrong, it shakes: some letter is not right.</p>
      <p>Stuck? The sparkle button shows the <strong>etymology</strong> as a hint; tapping again gives a letter.</p>
      <p>On a keyboard: letters, Backspace, arrows, space to switch direction, Enter or Tab for the next clue.</p>` }
};

const CHAVE = 'caderno-cruzadas';
let S = { lang: /^pt/i.test(navigator.language || 'pt') ? 'pt' : 'en', op: { facil: false, pt: false }, jogos: {}, est: {}, k: {} };
let DN = diaNum(), P = null, cur = null, verEti = -1;
let EL = [], OK = new Set(), TR = new Set();        // casas na tela; palavras resolvidas; casas travadas
const t = () => T[S.lang];
const seta = d => d === 'h' ? '→' : '↓';
function grava() { try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch (e) {} }
const largo = matchMedia('(min-width:860px)');      // lado a lado, com as listas e a ficha ao lado da grade
const gravaLogo = () => { clearTimeout(gravaLogo.h); gravaLogo.h = setTimeout(grava, 400); };

/* ---------- partida ---------- */
const kAtual = () => S.k[S.lang + DN] || 0;
const chave = () => `${S.lang}|${DN}|${kAtual()}`;
function jogo() {
  const c = chave(), n = P.cel.length, s = hash(P.pal.map(p => p.w).join());
  let G = S.jogos[c];
  /* guardada de outra grade (a lista mudou): recomeça */
  if (!G || G.s !== s) G = S.jogos[c] = { s, l: '.'.repeat(n), rev: [], dicas: 0, ult: -1, ms: 0, fim: false };
  return G;
}
function monta(l, k) {
  const ws = k ? Palavras.extras(l, DN, 'cruz', k, 14) : Palavras.doDia(l, DN).cruz;
  return montaCruz(ws, hash(`cruz-${l}-${DN}-${k}`));
}
const letra = c => { const x = jogo().l[c]; return x === '.' ? '' : x; };
const cheia = i => P.pal[i].cs.every(c => letra(c));
const certa = i => P.pal[i].cs.every((c, j) => letra(c) === P.pal[i].L[j]);
const pista = i => { const v = Palavras.verbete(S.lang, P.pal[i].w); return S.lang === 'en' && S.op.pt ? v.t : v.s; };

/* ---------- desenho ---------- */
function desenha() {
  const G = jogo(), cz = $('#cruz');
  cz.style.setProperty('--w', P.larg);
  cz.innerHTML = P.cel.map((o, c) => o ? `<div class="cel" data-c="${c}">${o.n ? `<b>${o.n}</b>` : ''}<span></span></div>` : '<i></i>').join('');
  EL = [...cz.children];
  OK = new Set(P.pal.map((_, i) => i).filter(certa));
  TR = new Set(G.rev); for (const i of OK) for (const c of P.pal[i].cs) TR.add(c);
  P.cel.forEach((o, c) => { if (o) pinta(c); });
  cur = null; verEti = -1;
  desenhaListas(); ficha(); placar();
  document.body.classList.toggle('fim', G.fim); $('#fimBarra').hidden = !G.fim;
  ajusta();
  if (!G.fim) irPara(P.ordem.find(i => !OK.has(i)) ?? P.ordem[0]);
}
function pinta(c) {
  const e = EL[c], G = jogo();
  e.lastChild.textContent = letra(c);
  e.classList.toggle('ok', emOk(c));
  e.classList.toggle('rev', G.rev.includes(c));
}
const calmo = matchMedia('(prefers-reduced-motion: reduce)');
const pula = (e, delay = 0) => { if (!calmo.matches) e.animate([{ transform: 'none' }, { transform: 'scale(1.12)' }, { transform: 'none' }], { duration: 260, delay, easing: 'cubic-bezier(.32,.72,0,1)' }); };
const sacode = e => { if (!calmo.matches) e.animate([0, -5, 5, -5, 5, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 380 }); };
const emOk = c => { const o = P.cel[c]; return (o.h >= 0 && OK.has(o.h)) || (o.v >= 0 && OK.has(o.v)); };
function desenhaListas() {
  const lado = (d, tit) => `<section><span class="eyebrow">${tit}</span><ol>${P.ordem.filter(i => P.pal[i].d === d).map(itemLista).join('')}</ol></section>`;
  $('#listas').innerHTML = lado('h', t().horiz) + lado('v', t().vert);
}
const itemLista = i => { const p = P.pal[i], ok = OK.has(i); return `<li data-p="${i}" class="${ok ? 'ok' : ''}"><button type="button"><b>${p.n}</b><span>${ok ? `<em>${esc(p.w)}</em> · ` : ''}${esc(pista(i))}</span></button></li>`; };
const li = i => $(`#listas [data-p="${i}"]`);
function mostraPista() {
  if (!cur) return;
  const i = palAtual(), p = P.pal[i];
  $('#pista').innerHTML = `<b aria-hidden="true">${p.n} ${seta(p.d)}</b><span>${esc(pista(i))}</span>`;
  $('#pista').setAttribute('aria-label', `${p.n} ${t().dirs[p.d]}: ${pista(i)}`);
  document.querySelectorAll('#listas li.on').forEach(x => x.classList.remove('on'));
  const it = li(i);
  if (it) { it.classList.add('on'); if (largo.matches) it.scrollIntoView({ block: 'nearest' }); }
}
/* O mesmo lugar mostra a dica pedida (a etimologia da palavra atual, com a
   resposta escondida) ou o verbete da última resolvida: no celular, a faixa
   acima da pista; no computador, a ficha ao lado. */
function ficha() {
  const G = jogo(), tt = t(), d = cur && verEti === palAtual() ? verEti : -1;
  $('#bDica').classList.toggle('on', d >= 0);
  if (d >= 0) {
    const p = P.pal[d], e = esc(escondeResposta(Palavras.verbete(S.lang, p.w).e, p.w));
    $('#achou').innerHTML = `<b>${tt.origem}</b> ${e}`;
    $('#ficha').innerHTML = `<article class="vb"><h3>${p.n} ${seta(p.d)}</h3><p class="cl">${esc(pista(d))}</p><dl><dt>${tt.eti}</dt><dd class="eti">${e}</dd></dl><p class="nota">${tt.maisUma}</p></article>`;
    return;
  }
  const p = P.pal[G.ult];
  $('#ficha').innerHTML = p ? fichaHtml(S.lang, p.w, tt) : `<p class="vazio">${tt.vazio}</p>`;
  $('#achou').innerHTML = p ? `<b>${esc(p.w)}</b> <i>·</i> ${esc(Palavras.verbete(S.lang, p.w).e)}` : `<i>${tt.vazio}</i>`;
}
function placar() {
  const tt = t(), G = jogo(), k = kAtual();
  $('#conta').innerHTML = tt.conta(OK.size, P.pal.length);
  $('#extra').textContent = k ? tt.extra(k) : '';
  $('#dicas').textContent = G.dicas ? tt.dicas(G.dicas) : '';
  mostraTempo();
}
const mostraTempo = () => { if (P) $('#relogio').textContent = '· ' + tempo(C.agora()); };
const C = cronometro(() => P && jogo(), mostraTempo, grava);
/* A casa cresce até a grade caber na largura e na altura entre a ilha e a
   pista. Em tela baixa, não fica menor que 27 px (o dedo precisa acertar):
   aí a grade rola, e a palavra atual vem sempre para a vista (rola). */
function ajusta() {
  if (!P) return;
  const a = $('#area'), lg = largo.matches;
  const W = Math.min(lg ? a.clientWidth - 48 - 28 - 380 : a.clientWidth - 32, 600), H = a.clientHeight - (lg ? 36 : 24) - 44;
  if (W <= 0 || H <= 0) return;                    // escondido: nada a medir
  const cL = Math.floor((W - 2 * (P.larg - 1)) / P.larg), cA = Math.floor((H - 2 * (P.alt - 1)) / P.alt);
  $('#cruz').style.setProperty('--c', Math.min(46, cL, lg ? Math.max(cA, 20) : Math.max(cA, 27)) + 'px');
}
function rola() {
  const a = $('#area'), cs = P.pal[palAtual()].cs, ra = a.getBoundingClientRect();
  const t0 = EL[cs[0]].getBoundingClientRect().top - ra.top - 8, b1 = ra.bottom - EL[cs[cs.length - 1]].getBoundingClientRect().bottom - 8;
  const y = t0 < 0 ? t0 : b1 < 0 ? Math.min(-b1, t0) : 0;
  if (y) a.scrollBy({ top: y, behavior: calmo.matches ? 'auto' : 'smooth' });
}
new ResizeObserver(() => { cancelAnimationFrame(ajusta.q); ajusta.q = requestAnimationFrame(ajusta); }).observe($('#area'));

/* ---------- cursor ---------- */
const palAtual = () => P.cel[cur.c][cur.d];
function foco(c, d) {
  const o = P.cel[c]; if (!o) return;
  if (o[d] < 0) d = d === 'h' ? 'v' : 'h';
  const ant = cur && palAtual();
  if (cur) { for (const x of P.pal[ant].cs) EL[x].classList.remove('pal'); EL[cur.c].classList.remove('cur'); }
  cur = { c, d };
  const i = palAtual();
  for (const x of P.pal[i].cs) EL[x].classList.add('pal');
  EL[c].classList.add('cur');
  if (ant !== i) { const tinha = verEti >= 0; verEti = -1; mostraPista(); if (tinha) ficha(); if (!largo.matches) rola(); }
}
/* começa na primeira casa vazia da palavra */
function irPara(i) { const p = P.pal[i]; foco(p.cs.find(c => !letra(c)) ?? p.cs[0], p.d); }
function proxima(passo) {
  if (!cur) return;
  const ord = P.ordem, i0 = ord.indexOf(palAtual()), n = ord.length;
  for (let k = 1; k <= n; k++) { const i = ord[((i0 + passo * k) % n + n) % n]; if (!OK.has(i) || OK.size === n) { irPara(i); return; } }
}
const vira = () => { if (cur) foco(cur.c, cur.d === 'h' ? 'v' : 'h'); };
function anda(dx, dy) {
  if (!cur) return;
  const d = dx ? 'h' : 'v';
  if (cur.d !== d && P.cel[cur.c][d] >= 0) { foco(cur.c, d); return; }      // a seta na outra direção só vira
  let x = cur.c % P.larg + dx, y = Math.floor(cur.c / P.larg) + dy;
  while (x >= 0 && x < P.larg && y >= 0 && y < P.alt) { const c = y * P.larg + x; if (P.cel[c]) { foco(c, d); return; } x += dx; y += dy; }
}

/* ---------- digitar ---------- */
function poe(c, L) { const G = jogo(); G.l = G.l.slice(0, c) + (L || '.') + G.l.slice(c + 1); pinta(c); gravaLogo(); }
function digita(L) {
  if (!P || jogo().fim || !cur) return;
  const i = palAtual(), p = P.pal[i];
  if (OK.has(i)) return;
  let c = cur.c;
  if (TR.has(c)) {
    /* casa travada: digitou a mesma letra (quem escreve a palavra inteira), só anda;
       outra letra vai para a próxima casa livre (quem escreve só o que falta) */
    if (letra(c) === L) { avanca(c); return; }
    const livre = p.cs.slice(p.cs.indexOf(c) + 1).find(x => !TR.has(x));
    if (livre == null) return;
    c = livre;
  }
  Som.tecla();
  poe(c, L); pula(EL[c]);
  const novas = confere(c);
  if (jogo().fim) return;
  if (novas.includes(i)) proxima(1); else avanca(c);
}
function avanca(c) {
  const p = P.pal[palAtual()], j = p.cs.indexOf(c);
  if (j + 1 < p.cs.length) foco(p.cs[j + 1], p.d);
  else { const vazia = p.cs.find(x => !letra(x)); foco(vazia ?? c, p.d); }
}
function apaga() {
  if (!P || jogo().fim || !cur) return;
  const p = P.pal[palAtual()], j = p.cs.indexOf(cur.c);
  if (letra(cur.c) && !TR.has(cur.c)) { Som.apaga(); poe(cur.c, ''); return; }
  if (j > 0) { const c = p.cs[j - 1]; if (letra(c) && !TR.has(c)) { Som.apaga(); poe(c, ''); } foco(c, p.d); }
}
/* confere as palavras que passam pela casa; devolve as que acabaram de fechar certas */
function confere(c) {
  const o = P.cel[c], novas = [];
  for (const i of [o.h, o.v]) {
    if (i < 0 || OK.has(i) || !cheia(i)) continue;
    if (certa(i)) { OK.add(i); for (const x of P.pal[i].cs) TR.add(x); novas.push(i); }
    else { Som.erro(); P.pal[i].cs.forEach(x => sacode(EL[x])); }
  }
  if (!novas.length) return novas;
  const G = jogo(); G.ult = novas[novas.length - 1];
  for (const i of novas) {
    P.pal[i].cs.forEach((x, j) => { pinta(x); pula(EL[x], j * 35); });
    const it = li(i); if (it) it.outerHTML = itemLista(i);
  }
  Som.acha(OK.size - 1);
  ficha(); placar();
  if (OK.size === P.pal.length) termina();
  return novas;
}
function termina() {
  C.para();
  const G = jogo(); G.fim = true;
  if (!kAtual()) contaDia(S, S.lang, DN, G.ms, !G.dicas);
  grava();
  document.body.classList.add('fim'); $('#fimBarra').hidden = false;
  if (cur) { for (const x of P.pal[palAtual()].cs) EL[x].classList.remove('pal'); EL[cur.c].classList.remove('cur'); cur = null; }
  setTimeout(() => { Som.fim(); aviso(t().todas(tempo(G.ms), G.dicas), 2800); }, 420);
}

/* ---------- dicas: primeiro a etimologia, depois uma letra ---------- */
function dica() {
  if (!P || jogo().fim || !cur) return;
  const i = palAtual();
  if (OK.has(i)) { proxima(1); return; }
  if (verEti !== i) { verEti = i; Som.dica(); ficha(); return; }
  const G = jogo(), p = P.pal[i];
  const c = letra(cur.c) === P.cel[cur.c].L ? p.cs.find(x => letra(x) !== P.cel[x].L) : cur.c;
  if (c == null) return;
  G.rev.push(c); G.dicas++; TR.add(c);
  poe(c, P.cel[c].L); Som.dica(); placar();
  const novas = confere(c);
  if (jogo().fim) return;
  if (novas.includes(i)) proxima(1); else avanca(c);
}
/* modo fácil: a primeira letra de cada palavra, dada (não conta como dica) */
function comPrimeiras() {
  const G = jogo(); if (G.fim) return;
  for (const p of P.pal) { const c = p.cs[0]; if (TR.has(c)) continue; G.rev.push(c); TR.add(c); poe(c, P.cel[c].L); }
  for (const p of P.pal) confere(p.cs[0]);
  if (!G.fim) irPara(cur ? palAtual() : P.ordem[0]);
}

/* ---------- toques e teclado ---------- */
$('#cruz').addEventListener('pointerdown', e => {
  const x = e.target.closest('[data-c]'); if (!x || !P || jogo().fim || e.button > 0) return;
  e.preventDefault();
  const c = +x.dataset.c, o = P.cel[c];
  if (cur && cur.c === c) { if (o.h >= 0 && o.v >= 0) vira(); return; }
  foco(c, cur && o[cur.d] >= 0 ? cur.d : o.h >= 0 ? 'h' : 'v');
});
$('#pista').addEventListener('click', e => { if (e.detail) e.currentTarget.blur(); vira(); });
$('#bAnt').onclick = e => { if (e.detail) e.currentTarget.blur(); proxima(-1); };
$('#bProx').onclick = e => { if (e.detail) e.currentTarget.blur(); proxima(1); };
$('#bDica').onclick = e => { if (e.detail) e.currentTarget.blur(); dica(); };
$('#listas').addEventListener('click', e => {
  const x = e.target.closest('[data-p]'); if (!x) return;
  const i = +x.dataset.p; if (e.detail) e.target.closest('button').blur();
  if (OK.has(i)) { jogo().ult = i; verEti = -1; ficha(); if (!largo.matches) verbetes(P.pal[i].w); return; }
  irPara(i);
});
function teclado() {
  const fila = s => `<div class="r">${[...s].map(L => `<button class="k" type="button" data-k="${L}" tabindex="-1"><b>${L}</b></button>`).join('')}`;
  $('#kb').innerHTML = fila('qwertyuiop') + '</div>' + fila('asdfghjkl') + '</div>' + fila('zxcvbnm') + `<button class="k w" type="button" data-k="back" tabindex="-1" aria-label="Backspace">${icone('delete')}</button></div>`;
}
const aperta = k => k === 'back' ? apaga() : digita(k.toUpperCase());
/* no dedo a letra entra ao encostar, não ao soltar */
$('#kb').addEventListener('pointerdown', e => { const b = e.target.closest('[data-k]'); if (!b) return; e.preventDefault(); aperta(b.dataset.k); });
$('#kb').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b && !e.detail) aperta(b.dataset.k); });
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
  const k = e.key, botao = document.activeElement?.closest?.('button');
  if (k === 'Escape') { if (raiz.dataset.embutido) { try { parent.CadernoPalavra?.fechar(); } catch (er) {} } return; }
  if (!P || !cur) return;
  if (k === 'Backspace') { e.preventDefault(); apaga(); }
  else if (k === 'Delete') { e.preventDefault(); if (letra(cur.c) && !TR.has(cur.c)) { Som.apaga(); poe(cur.c, ''); } }
  else if (k === ' ' && !botao) { e.preventDefault(); vira(); }
  else if ((k === 'Enter' || k === 'Tab') && !botao) { e.preventDefault(); proxima(e.shiftKey ? -1 : 1); }
  else if (k === 'ArrowRight') { e.preventDefault(); anda(1, 0); }
  else if (k === 'ArrowLeft') { e.preventDefault(); anda(-1, 0); }
  else if (k === 'ArrowDown') { e.preventDefault(); anda(0, 1); }
  else if (k === 'ArrowUp') { e.preventDefault(); anda(0, -1); }
  else { const L = letras(k); if (/^[A-Z]$/.test(L)) { e.preventDefault(); digita(L); } }
});

/* ---------- verbetes, estatísticas, idioma e ajustes ---------- */
function verbetes(w) {
  $('#vbLista').innerHTML = P.ordem.filter(i => OK.has(i)).map(i => fichaHtml(S.lang, P.pal[i].w, t())).join('') || `<p class="resumo">${t().vazio}</p>`;
  abre('#dVb');
  const alvo = w && [...$('#vbLista').children].find(x => x.dataset.w === w);
  $('#vbLista').scrollTop = alvo ? alvo.offsetTop - $('#vbLista').offsetTop : 0;
}
$('#achou').onclick = e => { e.currentTarget.blur(); if (P) verbetes(P.pal[jogo().ult]?.w); };
$('#bVb').onclick = () => verbetes();
$('#bOutro').onclick = () => { S.k[S.lang + DN] = kAtual() + 1; P = monta(S.lang, kAtual()); desenha(); if (S.op.facil) comPrimeiras(); grava(); C.liga(); };
$('#bEst').onclick = () => {
  const tt = t(), e = S.est[S.lang] || { feitos: 0, seq: 0, ultimo: -9, tempos: [], semDica: 0 }, ts = e.tempos || [];
  const num = [[e.feitos, tt.feitos], [e.ultimo >= DN - 1 ? e.seq : 0, tt.seq], [ts.length ? tempo(Math.min(...ts) * 1000) : '–', tt.melhorT], [e.semDica || 0, tt.semDica]];
  $('#estNum').innerHTML = num.map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join('');
  $('#estNota').textContent = tt.estNota;
  abre('#dEst');
};
$('#idioma').addEventListener('click', e => {
  const b = e.target.closest('[data-l]'); if (!b || b.dataset.l === S.lang) return;
  if (e.detail) b.blur();
  C.para();
  S.lang = b.dataset.l; grava(); poeTextos(t(), S.lang); $('#opPt').hidden = S.lang !== 'en'; comeca();
});
$('#oFacil').onchange = e => { S.op.facil = e.target.checked; grava(); if (P && S.op.facil) comPrimeiras(); };
$('#oPt').onchange = e => { S.op.pt = e.target.checked; grava(); if (P) { desenhaListas(); mostraPista(); } };

/* ---------- início ---------- */
async function comeca() {
  P = null; cur = null;
  $('#cruz').innerHTML = `<p id="carrega">${t().carrega}</p>`;
  $('#listas').innerHTML = ''; $('#ficha').innerHTML = ''; $('#achou').innerHTML = ''; $('#pista').innerHTML = '';
  const l = S.lang;
  try { await Palavras.carrega(l); } catch (e) { $('#carrega').textContent = t().erro; return; }
  if (l !== S.lang) return;
  P = monta(l, kAtual());
  desenha();
  if (S.op.facil) comPrimeiras();
  C.liga();
}
teclado();
ligaMoldura('cruzadas');
{ let v = null; try { v = JSON.parse(localStorage.getItem(CHAVE)); } catch (e) {}
  if (v && v.op) S = { ...S, ...v, op: { ...S.op, ...v.op }, est: v.est || {}, k: v.k || {} };
  else setTimeout(() => abre('#dAjuda'), 350); }
poda(S, DN);
$('#oFacil').checked = !!S.op.facil; $('#oPt').checked = !!S.op.pt; $('#opPt').hidden = S.lang !== 'en';
poeTextos(t(), S.lang); aparencia(); comeca();
window.CadernoJogo = {
  foco() { window.focus(); aparencia(); Som.relido(); if (diaNum() !== DN) { C.para(); DN = diaNum(); poda(S, DN); grava(); comeca(); } else { ajusta(); C.liga(); } },
  pausa: () => { C.para(); grava(); }, grade: () => P,
};
}
