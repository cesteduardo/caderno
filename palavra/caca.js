/* =====================================================================
   Caça-palavras: grade, seleção e lista
   ---------------------------------------------------------------------
   As dez palavras do dia vêm da lista dividida com as Cruzadas
   (comum.js): de 3 a 10 letras, nenhuma resposta do Termo, nenhuma que
   esteja nas Cruzadas de hoje. Normal: dez palavras numa grade 11 × 11,
   em todas as direções, também de trás para a frente. Fácil: oito, numa
   10 × 10, para a direita, para baixo e na diagonal descendo. Pistas: a
   lista mostra o significado no lugar da palavra.
   ===================================================================== */
'use strict';
{
const DIRS8 = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]];
const DIRS3 = [[1, 0], [0, 1], [1, 1]];
const CORES = ['#3aa394', '#d3ad69', '#6f9be0', '#d98585', '#9a86d0', '#74ad62', '#e0955a', '#58a9c4', '#c58bb8', '#a7a35a'];
const T = {
  pt: { titulo: 'Caça-palavras', termo: 'Palavra: a de cinco letras', caca: 'Caça-palavras', cruzadas: 'Palavras cruzadas', termoC: 'Palavra', cacaC: 'Caça', cruzadasC: 'Cruzadas',
    ajuda: 'Como jogar', est: 'Estatísticas', ajustes: 'Ajustes', fechar: 'Voltar ao Caderno', idioma: 'Idioma', fecha: 'Fechar', outro: 'Outro',
    carrega: 'Carregando…', erro: 'Não consegui carregar as palavras. Recarregue a página.',
    conta: (a, n) => `<b>${a}</b> de ${n}`, extra: k => `Extra ${k}`,
    vazio: 'Arraste da primeira à última letra, em qualquer direção. Cada palavra achada traz a etimologia.',
    vazioP: 'Cada pista é o significado de uma palavra escondida. Achou, a etimologia aparece aqui.',
    sig: 'Significado', eti: 'Etimologia', uso: 'Exemplo', trad: 'Em inglês',
    todas: t => `Todas achadas, em ${t}`, ja: 'Essa já foi achada',
    facil: 'Modo fácil', facilD: 'Oito palavras, só para a direita, para baixo e na diagonal descendo. No normal são dez, em todas as direções, também de trás para a frente.',
    pistas: 'Pistas no lugar das palavras', pistasD: 'A lista mostra o significado; a palavra só aparece quando você a acha.',
    escuro: 'Tema escuro', escuroD: 'O mesmo do Caderno: mudar aqui muda lá.',
    sonsD: 'Os sons seguem os Ajustes da Palavra (Silêncio, Notas, Macio ou Claro, e o volume).',
    feitos: 'concluídos', seq: 'dias seguidos', melhorT: 'melhor tempo', medioT: 'tempo médio',
    estNota: 'Conta o caça-palavras do dia, em cada idioma. Os extras não entram.',
    ajudaHtml: () => `<p>Dez palavras por dia, de <strong>3 a 10 letras</strong>. Nenhuma é resposta da Palavra, e nenhuma aparece nas Cruzadas do mesmo dia.</p>
      <p>Arraste o dedo ou o mouse da primeira à última letra de uma palavra, em linha reta. Também dá para tocar na primeira letra e depois na última.</p>
      <p>Cada palavra achada mostra o significado, a <strong>etimologia</strong> e um exemplo. Toque numa palavra da lista para ler de novo.</p>
      <span class="eyebrow">Modos</span><div class="lista-m"><b>Normal</b><span>10 palavras, em todas as direções, também de trás para a frente</span><b>Fácil</b><span>8 palavras, para a direita, para baixo e na diagonal descendo</span><b>Pistas</b><span>a lista mostra o significado no lugar da palavra</span></div>
      <p style="margin-top:14px">Uma grade nova por dia em cada idioma. Terminou? Toque em <strong>Outro</strong> para jogar mais, sem contar nas estatísticas. Acentos e cedilha não aparecem na grade.</p>` },
  en: { titulo: 'Word search', termo: 'Word: the five-letter game', caca: 'Word search', cruzadas: 'Crossword', termoC: 'Word', cacaC: 'Search', cruzadasC: 'Crossword',
    ajuda: 'How to play', est: 'Statistics', ajustes: 'Settings', fechar: 'Back to Caderno', idioma: 'Language', fecha: 'Close', outro: 'Another',
    carrega: 'Loading…', erro: "Couldn't load the words. Reload the page.",
    conta: (a, n) => `<b>${a}</b> of ${n}`, extra: k => `Extra ${k}`,
    vazio: 'Drag from the first to the last letter, in any direction. Every word you find brings its etymology.',
    vazioP: 'Each clue is the meaning of a hidden word. Find it and its etymology shows here.',
    sig: 'Meaning', eti: 'Etymology', uso: 'Example', trad: 'In Portuguese',
    todas: t => `All found, in ${t}`, ja: 'Already found',
    facil: 'Easy mode', facilD: 'Eight words, only rightwards, downwards and diagonally down. Normal has ten, in every direction, backwards too.',
    pistas: 'Clues instead of words', pistasD: 'The list shows the meaning; the word appears only once you find it.',
    escuro: 'Dark theme', escuroD: 'Shared with Caderno: changing it here changes it there.',
    sonsD: 'Sounds follow the settings of the five-letter game (Off, Notes, Soft or Crisp, and the volume).',
    feitos: 'completed', seq: 'day streak', melhorT: 'best time', medioT: 'average time',
    estNota: "Counts each day's word search, per language. Extras don't count.",
    ajudaHtml: () => `<p>Ten words a day, <strong>3 to 10 letters</strong> long. None is an answer in the five-letter game, and none appears in the same day's crossword.</p>
      <p>Drag your finger or the mouse from the first to the last letter of a word, in a straight line. You can also tap the first letter and then the last.</p>
      <p>Every word you find shows its meaning, <strong>etymology</strong> and an example. Tap a word in the list to read it again.</p>
      <span class="eyebrow">Modes</span><div class="lista-m"><b>Normal</b><span>10 words, in every direction, backwards too</span><b>Easy</b><span>8 words, rightwards, downwards and diagonally down</span><b>Clues</b><span>the list shows the meaning instead of the word</span></div>
      <p style="margin-top:14px">A new grid every day in each language. Done? Tap <strong>Another</strong> to keep playing, outside the statistics.</p>` }
};

const CHAVE = 'caderno-caca';
let S = { lang: /^pt/i.test(navigator.language || 'pt') ? 'pt' : 'en', op: { facil: false, pistas: false }, jogos: {}, est: {}, k: {} };
let DN = diaNum(), P = null, ver = null, ancora = -1, arrasto = null;
const t = () => T[S.lang];
function grava() { try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch (e) {} }

/* ---------- a grade do dia (sempre a mesma para o mesmo dia e modo) ---------- */
const kAtual = () => S.k[S.lang + DN] || 0;
const chave = () => `${S.lang}|${DN}|${kAtual()}|${S.op.facil ? 'f' : 'n'}`;
function jogo() { const c = chave(); return S.jogos[c] || (S.jogos[c] = { achadas: [], ms: 0, fim: false }); }
function monta(l, k) {
  const facil = S.op.facil, n = facil ? 10 : 11, dirs = facil ? DIRS3 : DIRS8;
  const r = rng(hash(`caca-${l}-${DN}-${k}-${facil ? 'f' : 'n'}`));
  const do_dia = k ? Palavras.extras(l, DN, 'caca', k, 10) : Palavras.doDia(l, DN).caca;
  const quer = do_dia.slice(0, facil ? 8 : 10).sort((x, y) => letras(y).length - letras(x).length);
  let melhor = null;
  for (let tentativa = 0; tentativa < 40; tentativa++) {
    const g = Array(n * n).fill(''), postas = [];
    for (const w of quer) {
      const L = letras(w);
      for (let i = 0; i < 400; i++) {
        const [dx, dy] = dirs[Math.floor(r() * dirs.length)];
        const x0 = Math.floor(r() * n), y0 = Math.floor(r() * n), x1 = x0 + dx * (L.length - 1), y1 = y0 + dy * (L.length - 1);
        if (x1 < 0 || x1 >= n || y1 < 0 || y1 >= n) continue;
        const cs = [...L].map((_, j) => (y0 + dy * j) * n + x0 + dx * j);
        if (cs.some((c, j) => g[c] && g[c] !== L[j])) continue;
        /* duas palavras não correm por cima uma da outra na mesma linha */
        if (postas.some(p => p.cs.filter(c => cs.includes(c)).length > 1)) continue;
        cs.forEach((c, j) => { g[c] = L[j]; });
        postas.push({ w, cs }); break;
      }
    }
    if (!melhor || postas.length > melhor.postas.length) melhor = { g, postas };
    if (postas.length === quer.length) break;
  }
  /* o resto da grade com letras tiradas das palavras do idioma: nada de K, W e Y sobrando em português */
  const { g, postas } = melhor, fonte = Palavras.lista(l).map(x => letras(x[0])).join('');
  for (let c = 0; c < g.length; c++) if (!g[c]) g[c] = fonte[Math.floor(r() * fonte.length)];
  return { n, g, postas, palavras: postas.map(p => p.w).sort((x, y) => norm(x).localeCompare(norm(y))) };
}

/* ---------- desenho em partes ----------
   A grade (as letras e as linhas) só é refeita quando a grade muda; achar
   uma palavra acende só as casas e a linha dela, e tocar na lista só troca
   a lista e a ficha. */
let CEL = [], VIVA = null, ancoraVista = -1;
const ponto = c => { const u = 100 / P.n; return [((c % P.n) + .5) * u, (Math.floor(c / P.n) + .5) * u]; };
const grossura = () => 100 / P.n * .74;
function linhaSvg(cs, attrs) {
  const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  const [x1, y1] = ponto(cs[0]), [x2, y2] = ponto(cs[cs.length - 1]);
  for (const [k, v] of Object.entries({ x1, y1, x2, y2, 'stroke-width': grossura(), ...attrs })) l.setAttribute(k, v);
  return l;
}
function desenha() { if (!P) return; desenhaGrade(); desenhaLista(); }
function desenhaGrade() {
  const G = jogo(), ok = new Set(G.achadas.flatMap(a => a.cs));
  $('#letras').style.setProperty('--n', P.n);
  $('#letras').innerHTML = P.g.map((L, c) => `<span class="${ok.has(c) ? 'ok' : ''}${c === ancora ? ' anc' : ''}">${L}</span>`).join('');
  CEL = [...$('#letras').children]; ancoraVista = ancora;
  const svg = $('#linhas'); svg.setAttribute('viewBox', '0 0 100 100'); svg.replaceChildren();
  G.achadas.forEach((a, i) => svg.append(linhaSvg(a.cs, { stroke: CORES[i % CORES.length], 'stroke-opacity': '.42' })));
  VIVA = linhaSvg([0], { class: 'viva', 'stroke-width': 0 }); svg.append(VIVA);
}
function acende(a, i) {
  for (const c of a.cs) CEL[c]?.classList.add('ok');
  $('#linhas').insertBefore(linhaSvg(a.cs, { stroke: CORES[i % CORES.length], 'stroke-opacity': '.42' }), VIVA);
}
function viva(cs) {
  if (!VIVA) return;
  if (!cs || !cs.length) { VIVA.setAttribute('stroke-width', 0); return; }
  const [x1, y1] = ponto(cs[0]), [x2, y2] = ponto(cs[cs.length - 1]);
  VIVA.setAttribute('x1', x1); VIVA.setAttribute('y1', y1); VIVA.setAttribute('x2', x2); VIVA.setAttribute('y2', y2);
  VIVA.setAttribute('stroke-width', grossura());
}
function desenhaLista() {
  const G = jogo(), achou = new Map(G.achadas.map((a, i) => [a.w, i]));
  document.body.classList.toggle('pistas', !!S.op.pistas);
  $('#jogoC').classList.toggle('fim', G.fim);
  $('#lista').innerHTML = P.palavras.map(w => {
    const i = achou.get(w), v = Palavras.verbete(S.lang, w);
    const rot = S.op.pistas ? (i == null ? esc(v.s) : `<em>${esc(w)}</em> · ${esc(v.s)}`) : esc(w);
    return `<button type="button" data-w="${esc(w)}" class="${i == null ? '' : 'ok'}${ver === w ? ' ver' : ''}"${i == null ? ' disabled' : ''}><i${i == null ? '' : ` style="background:${CORES[i % CORES.length]}"`}></i><span>${rot}</span></button>`;
  }).join('');
  ficha();
  placar();
}
function ficha() {
  const tt = t(), G = jogo(), outro = tipo => G.fim ? `<div class="acoes"><button class="btn${tipo}" type="button" data-outro>${icone('refresh-cw')}${tt.outro}</button></div>` : '';
  $('#ficha').innerHTML = ver ? fichaHtml(S.lang, ver, tt) + outro(' ghost')
    : `<p class="vazio">${G.fim ? tt.todas(tempo(G.ms)) : S.op.pistas ? tt.vazioP : tt.vazio}</p>` + outro('');
}
function placar() {
  const tt = t(), G = jogo(), k = kAtual();
  $('#conta').innerHTML = tt.conta(G.achadas.length, P.palavras.length);
  $('#extra').textContent = k ? tt.extra(k) : '';
  $('#bOutro').hidden = !G.fim;
  mostraTempo();
}
const mostraTempo = () => { $('#relogio').textContent = '· ' + tempo(C.agora()); };
const C = cronometro(() => P && jogo(), mostraTempo, grava);

/* ---------- seleção: arrastar, ou tocar na primeira e na última ---------- */
function celula(e, r) {
  const n = P.n, x = Math.floor((e.clientX - r.left) / r.width * n), y = Math.floor((e.clientY - r.top) / r.height * n);
  return [Math.max(0, Math.min(n - 1, x)), Math.max(0, Math.min(n - 1, y))];
}
/* a linha reta (horizontal, vertical ou diagonal) que melhor segue o dedo */
function reta(a, b) {
  const n = P.n, ax = a % n, ay = Math.floor(a / n), dx = b[0] - ax, dy = b[1] - ay;
  if (!dx && !dy) return [a];
  const oit = Math.round(Math.atan2(dy, dx) / (Math.PI / 4));
  const ux = Math.round(Math.cos(oit * Math.PI / 4)), uy = Math.round(Math.sin(oit * Math.PI / 4)), cs = [];
  for (let j = 0; j <= Math.max(Math.abs(dx), Math.abs(dy)); j++) { const x = ax + ux * j, y = ay + uy * j; if (x < 0 || x >= n || y < 0 || y >= n) break; cs.push(y * n + x); }
  return cs;
}
function confere(cs) {
  const G = jogo();
  if (cs.length < 2 || G.fim) return false;
  const s = cs.map(c => P.g[c]).join(''), inv = [...s].reverse().join('');
  const w = P.palavras.find(x => { const n = letras(x); return n === s || n === inv; });
  if (!w) return false;
  if (G.achadas.some(a => a.w === w)) { aviso(t().ja); return true; }
  const a = { w, cs };
  G.achadas.push(a); ver = w;
  Som.acha(G.achadas.length - 1);
  acende(a, G.achadas.length - 1);
  if (G.achadas.length === P.palavras.length) termina();
  desenhaLista();
  /* gravar (JSON de todas as partidas) fica para o primeiro respiro: não atrasa o quadro */
  ('requestIdleCallback' in window ? requestIdleCallback : setTimeout)(grava);
  return true;
}
function termina() {
  C.para();
  const G = jogo(); G.fim = true;
  if (!kAtual()) contaDia(S, S.lang, DN, G.ms);
  setTimeout(() => { Som.fim(); aviso(t().todas(tempo(G.ms)), 2600); }, 380);
}
const grade = $('#grade');
grade.addEventListener('pointerdown', e => {
  if (!P || jogo().fim || e.button > 0) return;
  e.preventDefault();
  const r = $('#letras').getBoundingClientRect();   // medida uma vez por arraste, não a cada movimento
  const [x, y] = celula(e, r), c = y * P.n + x;
  arrasto = { c, moveu: false, id: e.pointerId, r, q: 0, ult: null };
  try { grade.setPointerCapture(e.pointerId); } catch (er) {}
  Som.ctx();
  viva([c]);
});
/* o mouse e a caneta mandam dezenas de movimentos por quadro: a linha viva é
   redesenhada uma vez por quadro, com a última posição */
grade.addEventListener('pointermove', e => {
  if (!arrasto || e.pointerId !== arrasto.id) return;
  arrasto.ult = celula(e, arrasto.r);
  if (!arrasto.q) arrasto.q = requestAnimationFrame(() => {
    if (!arrasto) return;
    arrasto.q = 0;
    const cs = reta(arrasto.c, arrasto.ult);
    if (cs.length > 1) arrasto.moveu = true;
    viva(cs);
  });
});
function solta(e) {
  if (!arrasto || e.pointerId !== arrasto.id) return;
  const a = arrasto; arrasto = null;
  if (a.q) cancelAnimationFrame(a.q);
  const fimC = celula(e, a.r), alvo = fimC[1] * P.n + fimC[0];
  if (alvo !== a.c && reta(a.c, fimC).length > 1) a.moveu = true;
  if (a.moveu) {
    const cs = reta(a.c, fimC);
    ancora = -1;
    if (!confere(cs)) erra(cs); else viva(null);
    if (!jogo().fim) desenhaAncora();
    return;
  }
  /* toque: a primeira letra fica marcada; o segundo toque fecha a linha */
  if (ancora < 0 || ancora === alvo) { ancora = ancora === alvo ? -1 : alvo; viva(null); desenhaAncora(); return; }
  const cs = reta(ancora, fimC);
  ancora = -1;
  if (cs[cs.length - 1] !== alvo || !confere(cs)) erra(cs); else viva(null);
  desenhaAncora();
}
grade.addEventListener('pointerup', solta);
grade.addEventListener('pointercancel', e => { if (arrasto && e.pointerId === arrasto.id) { arrasto = null; viva(null); } });
function desenhaAncora() {
  CEL[ancoraVista]?.classList.remove('anc');
  CEL[ancora]?.classList.add('anc');
  ancoraVista = ancora;
}
function erra(cs) {
  viva(null);
  if (!cs || cs.length < 2) return;
  const l = linhaSvg(cs, { class: 'errou' });
  l.style.opacity = '1';
  $('#linhas').append(l);
  requestAnimationFrame(() => requestAnimationFrame(() => { l.style.opacity = '0'; }));
  setTimeout(() => l.remove(), 450);
}

$('#lista').addEventListener('click', e => {
  const b = e.target.closest('[data-w]'); if (!b || b.disabled) return;
  ver = ver === b.dataset.w ? null : b.dataset.w;
  desenhaLista();
});
document.addEventListener('click', e => {
  if (!e.target.closest('[data-outro], #bOutro')) return;
  S.k[S.lang + DN] = kAtual() + 1; ver = null; ancora = -1;
  P = monta(S.lang, kAtual()); grava(); desenha(); C.liga();
});

/* ---------- estatísticas, idioma e ajustes ---------- */
$('#bEst').onclick = () => {
  const tt = t(), e = S.est[S.lang] || { feitos: 0, seq: 0, ultimo: -9, tempos: [] }, ts = e.tempos || [];
  const num = [[e.feitos, tt.feitos], [e.ultimo >= DN - 1 ? e.seq : 0, tt.seq], [ts.length ? tempo(Math.min(...ts) * 1000) : '–', tt.melhorT], [ts.length ? tempo(ts.reduce((a, b) => a + b, 0) / ts.length * 1000) : '–', tt.medioT]];
  $('#estNum').innerHTML = num.map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join('');
  $('#estNota').textContent = tt.estNota;
  abre('#dEst');
};
$('#idioma').addEventListener('click', e => {
  const b = e.target.closest('[data-l]'); if (!b || b.dataset.l === S.lang) return;
  if (e.detail) b.blur();
  C.para();
  S.lang = b.dataset.l; grava(); poeTextos(t(), S.lang); comeca();
});
$('#oFacil').onchange = e => { C.para(); S.op.facil = e.target.checked; grava(); comeca(); };
$('#oPistas').onchange = e => { S.op.pistas = e.target.checked; grava(); if (P) desenhaLista(); };
addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]') || e.key !== 'Escape') return;
  if (ancora >= 0) { ancora = -1; desenhaAncora(); return; }
  if (raiz.dataset.embutido) { try { parent.CadernoPalavra?.fechar(); } catch (er) {} }
});

/* ---------- início ---------- */
async function comeca() {
  ver = null; ancora = -1; P = null;
  $('#letras').innerHTML = `<p id="carrega" style="grid-column:1/-1;grid-row:1/-1;place-self:center;color:var(--r3)">${t().carrega}</p>`;
  $('#lista').innerHTML = ''; $('#ficha').innerHTML = ''; $('#linhas').innerHTML = '';
  const l = S.lang;
  try { await Palavras.carrega(l); } catch (e) { $('#carrega').textContent = t().erro; return; }
  if (l !== S.lang) return;
  P = monta(l, kAtual());
  /* partida guardada de outra grade (a lista mudou): recomeça */
  if (jogo().achadas.some(a => !P.palavras.includes(a.w))) delete S.jogos[chave()];
  desenha(); C.liga();
}
ligaMoldura('caca');
{ let v = null; try { v = JSON.parse(localStorage.getItem(CHAVE)); } catch (e) {}
  if (v && v.op) S = { ...S, ...v, op: { ...S.op, ...v.op }, est: v.est || {}, k: v.k || {} }; }
poda(S, DN);
$('#oFacil').checked = !!S.op.facil; $('#oPistas').checked = !!S.op.pistas;
poeTextos(t(), S.lang); aparencia(); comeca();
window.CadernoJogo = {
  foco() { window.focus(); aparencia(); Som.relido(); if (diaNum() !== DN) { C.para(); DN = diaNum(); poda(S, DN); grava(); comeca(); } else C.liga(); },
  pausa: () => C.para(), grade: () => P,
};
}
