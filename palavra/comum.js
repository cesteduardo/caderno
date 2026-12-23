/* =====================================================================
   O que o Caça-palavras e as Cruzadas têm em comum
   ---------------------------------------------------------------------
   · a lista de palavras dos dois (b-pt.json / b-en.json): de 3 a 10
     letras, nenhuma resposta do Termo, cada uma com pista, etimologia
     e exemplo;
   · o sorteio do dia, igual em todos os aparelhos: o dia pega 24 palavras
     seguidas de uma ordem embaralhada da lista inteira, 10 para o Caça e
     até 14 para as Cruzadas, sem repetir entre os dois, nem de um dia para
     o outro até a lista acabar; aí começa outra ordem (ver ordem());
   · o gerador da grade das Cruzadas (montaCruz);
   · sons, janelas, idioma, aparência, cronômetro, estatística do dia e a
     troca entre os três jogos.
   Fica num arquivo só para o navegador guardar o código pronto e a troca
   entre jogos não repetir trabalho.
   ===================================================================== */
'use strict';
const $ = s => document.querySelector(s);
const raiz = document.documentElement;
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const letras = s => norm(s).toUpperCase();
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const icone = n => typeof ico === 'function' ? ico(n).outerHTML : '';
const tempo = ms => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function hash(s) { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return h >>> 0; }
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
function embaralha(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/* dia contado de 01/12/2026, no fuso do aparelho (o mesmo do Termo) */
function diaNum() { const d = new Date(); return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 11, 1)) / 864e5); }

/* ---------- a lista e o sorteio ---------- */
const Palavras = (() => {
  const B = {}, vindo = {}, ordens = {};
  const BASE = 22, DIA = 24, CACA = 10;          // 23/12/2026, o primeiro dia desta lista
  function carrega(l) {
    if (B[l]) return Promise.resolve(B[l]);
    return vindo[l] ||= fetch('b-' + l + '.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(a => {
      a.mapa = new Map(a.map(x => [x[0], x]));
      return (B[l] = a);
    }).finally(() => { delete vindo[l]; });
  }
  /* s = pista (o significado), e = etimologia, x = exemplo, t = tradução (no inglês) */
  function verbete(l, w) {
    const r = B[l] && B[l].mapa.get(w);
    if (!r) return null;
    return l === 'en' ? { c: r[1], t: r[2], s: r[3], e: r[4], x: r[5] } : { c: r[1], s: r[2], e: r[3], x: r[4] };
  }
  /* A lista é embaralhada uma vez e cortada em quatro blocos; cada volta
     reembaralha só dentro de cada bloco. Assim uma palavra nunca volta antes
     de três quartos da lista passarem (uns 14 dias em inglês, 20 em português). */
  function ordem(l, ciclo) {
    const k = l + ciclo;
    if (ordens[k]) return ordens[k];
    const base = ordens[l] || (ordens[l] = embaralha(B[l].map((_, i) => i), rng(hash(`caderno-lista-${l}`))));
    const q = Math.ceil(base.length / 4), out = [];
    for (let b = 0; b < 4; b++) out.push(...embaralha(base.slice(b * q, (b + 1) * q), rng(hash(`caderno-lista-${l}-${ciclo}-${b}`))));
    return (ordens[k] = out);
  }
  function fila(l, ini, n) {
    const N = B[l].length, out = [], usou = new Set();
    for (let i = ini; out.length < n && i < ini + N * 2; i++) {
      const c = Math.floor(i / N), w = B[l][ordem(l, c)[i - c * N]][0];
      if (!usou.has(w)) { usou.add(w); out.push(w); }
    }
    return out;
  }
  const doDia = (l, dn) => { const s = fila(l, (dn - BASE) * DIA, DIA); return { caca: s.slice(0, CACA), cruz: s.slice(CACA) }; };
  /* “Outro”: palavras fora do dia e dos três dias seguintes, para não gastar nenhuma */
  function extras(l, dn, jogo, k, n) {
    const fora = new Set();
    for (let d = dn; d < dn + 4; d++) { const o = doDia(l, d); o.caca.concat(o.cruz).forEach(w => fora.add(w)); }
    const livres = B[l].map(x => x[0]).filter(w => !fora.has(w));
    return embaralha(livres, rng(hash(`extra-${jogo}-${l}-${dn}-${k}`))).slice(0, n);
  }
  return { carrega, verbete, doDia, extras, lista: l => B[l] };
})();

/* ---------- as Cruzadas: grade a partir das palavras ----------
   Monta 40 grades com a mesma semente e fica com a melhor: mais palavras,
   mais cruzamentos, menor área. Só vale palavra que cruza outra, sem
   encostar em nenhuma que não cruze, dentro de 11 × 12 casas. */
function montaCruz(palavras, semente, alvo = 10, LARG = 11, ALT = 12) {
  const r = rng(semente);
  const W = palavras.map(w => ({ w, L: letras(w) }));
  let melhor = null;
  for (let t = 0; t < 40; t++) {
    const resto = embaralha(W.slice(), r), g = new Map(), postas = [];
    const chave = (x, y) => x * 100 + y;
    let x0 = 0, x1 = 0, y0 = 0, y1 = 0;
    const cabe = (L, x, y, h) => {
      const dx = h ? 1 : 0, dy = h ? 0 : 1, n = L.length;
      const X0 = Math.min(x0, x), X1 = Math.max(x1, x + dx * (n - 1)), Y0 = Math.min(y0, y), Y1 = Math.max(y1, y + dy * (n - 1));
      if (X1 - X0 >= LARG || Y1 - Y0 >= ALT) return -1;
      if (g.has(chave(x - dx, y - dy)) || g.has(chave(x + dx * n, y + dy * n))) return -1;
      let cruz = 0;
      for (let i = 0; i < n; i++) {
        const cx = x + dx * i, cy = y + dy * i, c = g.get(chave(cx, cy));
        if (c) { if (c.L !== L[i] || (h ? c.h : c.v)) return -1; cruz++; }
        else if (g.has(chave(cx - dy, cy - dx)) || g.has(chave(cx + dy, cy + dx))) return -1;
      }
      if (postas.length && !cruz) return -1;
      /* cresce pouco a área e puxa para o quadrado */
      const area = (X1 - X0 + 1) * (Y1 - Y0 + 1) - (x1 - x0 + 1) * (y1 - y0 + 1);
      return cruz * 10 - area * .35 - Math.abs((X1 - X0) - (Y1 - Y0)) * .6 + 100;
    };
    const poe = (o, x, y, h) => {
      const dx = h ? 1 : 0, dy = h ? 0 : 1, n = o.L.length;
      for (let i = 0; i < n; i++) {
        const k = chave(x + dx * i, y + dy * i), c = g.get(k) || { L: o.L[i] };
        if (h) c.h = true; else c.v = true;
        g.set(k, c);
      }
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + dx * (n - 1)); y0 = Math.min(y0, y); y1 = Math.max(y1, y + dy * (n - 1));
      postas.push({ w: o.w, L: o.L, x, y, h });
      resto.splice(resto.indexOf(o), 1);
    };
    const ini = resto.find(o => o.L.length >= 6 && o.L.length <= LARG) || resto[0];
    poe(ini, 0, 0, true);
    while (postas.length < alvo && resto.length) {
      let bom = null, nota = -1;
      for (const o of resto) for (const p of postas) {
        const h = !p.h;
        for (let i = 0; i < p.L.length; i++) for (let j = 0; j < o.L.length; j++) if (p.L[i] === o.L[j]) {
          const px = p.x + (p.h ? i : 0), py = p.y + (p.h ? 0 : i);
          const x = h ? px - j : px, y = h ? py : py - j, v = cabe(o.L, x, y, h);
          if (v < 0) continue;
          const s = v + r() * 6;
          if (s > nota) { nota = s; bom = { o, x, y, h }; }
        }
      }
      if (!bom) break;
      poe(bom.o, bom.x, bom.y, bom.h);
    }
    const larg = x1 - x0 + 1, alt = y1 - y0 + 1;
    let cruzes = 0; for (const c of g.values()) if (c.h && c.v) cruzes++;
    const nota = postas.length * 100 + cruzes * 12 - larg * alt * .6 - Math.abs(larg - alt) * 2;
    if (!melhor || nota > melhor.nota) melhor = { nota, postas, x0, y0, larg, alt, cruzes };
  }
  /* casas, números e palavras em ordem */
  const { postas, x0, y0, larg, alt, cruzes } = melhor;
  const cel = Array(larg * alt).fill(null);
  const pal = postas.map(p => {
    const cs = [...p.L].map((_, i) => (p.y - y0 + (p.h ? 0 : i)) * larg + (p.x - x0) + (p.h ? i : 0));
    return { w: p.w, L: p.L, cs, d: p.h ? 'h' : 'v' };
  });
  pal.forEach((p, i) => p.cs.forEach((c, j) => { const o = cel[c] || (cel[c] = { L: p.L[j], h: -1, v: -1, n: 0 }); o[p.d] = i; }));
  const inicios = [...new Set(pal.map(p => p.cs[0]))].sort((a, b) => a - b);
  inicios.forEach((c, i) => { cel[c].n = i + 1; });
  pal.forEach(p => { p.n = cel[p.cs[0]].n; });
  const ordem = pal.map((_, i) => i).sort((a, b) => (pal[a].d === pal[b].d ? pal[a].n - pal[b].n : pal[a].d === 'h' ? -1 : 1));
  return { larg, alt, cel, pal, ordem, cruzes };
}

/* ---------- sons: marimba sintetizada e os cliques do teclado, pelos Ajustes do Termo ---------- */
const Som = {
  c: null, b: {}, pacotes: {}, _op: null,
  /* o tipo e o volume moram nos Ajustes do Termo (caderno-palavra); lidos uma vez e relidos quando mudam */
  op() {
    if (this._op) return this._op;
    let o = {};
    try { o = (JSON.parse(localStorage.getItem('caderno-palavra')) || {}).op || {}; } catch (e) {}
    return (this._op = { tipo: o.somTipo || (o.som === false ? 'silencio' : 'creamy'), vol: o.vol == null ? .6 : o.vol });
  },
  relido() { this._op = null; },
  teclado() { const t = this.op().tipo; return t === 'creamy' || t === 'turquesa'; },
  ctx() {
    const o = this.op(); if (o.tipo === 'silencio') return null;
    if (!this.c) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      const c = this.c = new C();
      this.m = c.createGain();
      const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3;
      this.m.connect(comp).connect(c.destination);
      const n = Math.floor(c.sampleRate * 1.1), buf = c.createBuffer(2, n, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
      this.sala = c.createConvolver(); this.sala.buffer = buf;
      const m = c.createGain(); m.gain.value = .2; this.sala.connect(m).connect(this.m);
    }
    this.m.gain.value = .9 * o.vol ** 1.6;
    if (this.c.state === 'suspended') this.c.resume();
    if (this.teclado() && !this.pacotes[o.tipo]) {
      this.pacotes[o.tipo] = true; const b = this.b[o.tipo] = {};
      for (const n of ['GENERIC_R0', 'GENERIC_R1', 'GENERIC_R2', 'GENERIC_R3', 'GENERIC_R4', 'BACKSPACE'])
        fetch('../escrever/sons/' + o.tipo + '/' + n + '.mp3').then(r => r.arrayBuffer()).then(x => this.c.decodeAudioData(x)).then(d => { b[n] = d; }).catch(() => {});
    }
    return this.c;
  },
  saida(g, eco = .5) { g.connect(this.m); if (eco) { const e = this.c.createGain(); e.gain.value = eco; g.connect(e).connect(this.sala); } },
  amostra(n, vol) {
    const c = this.ctx(), b = this.b[this.op().tipo]; if (!c || !b || !b[n]) return;
    const s = c.createBufferSource(), g = c.createGain();
    s.buffer = b[n]; s.playbackRate.value = .95 + Math.random() * .1; g.gain.value = vol;
    s.connect(g); this.saida(g, .15); s.start();
  },
  tecla() { if (this.teclado()) this.amostra('GENERIC_R' + Math.floor(Math.random() * 5), .5); },
  apaga() { if (this.teclado()) this.amostra('BACKSPACE', .5); },
  marimba(f, q = 0, vol = .2, dur = .9) {
    const c = this.ctx(); if (!c) return;
    const t0 = c.currentTime + q, g = c.createGain(), lp = c.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = Math.min(9000, f * 6);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .004); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    for (const [mult, v, d] of [[1, 1, dur], [4, .28, dur * .22], [10, .06, dur * .08]]) {
      const o = c.createOscillator(), og = c.createGain();
      o.type = 'sine'; o.frequency.value = f * mult;
      og.gain.setValueAtTime(v, t0); og.gain.exponentialRampToValueAtTime(.0001, t0 + d);
      o.connect(og).connect(lp); o.start(t0); o.stop(t0 + dur + .05);
    }
    lp.connect(g); this.saida(g);
  },
  madeira(q = 0, vol = .25, freq = 900) {
    const c = this.ctx(); if (!c) return;
    const t0 = c.currentTime + q, n = Math.floor(c.sampleRate * .05), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 4;
    const s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
    s.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = freq; bp.Q.value = 4; g.gain.value = vol;
    s.connect(bp).connect(g); this.saida(g, .3); s.start(t0);
  },
  ESCALA: [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5, 1568, 1760],
  /* cada palavra achada sobe um degrau da escala */
  acha(i) { const f = this.ESCALA[i % this.ESCALA.length]; this.marimba(f, 0, .18); this.marimba(f * 1.5, .09, .12); },
  erro() { this.madeira(0, .3, 420); this.madeira(.11, .26, 380); },
  dica() { this.marimba(440, 0, .12, .6); },
  fim() { [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => this.marimba(f, i * .085, .18, 1.2)); this.marimba(2093, .5, .06, 1.6); },
};
addEventListener('storage', e => { if (e.key === 'caderno-palavra') Som.relido(); });

/* ---------- janelas e avisos ---------- */
function aviso(msg, ms = 1800) { const el = $('#aviso'); el.textContent = msg; el.classList.add('in'); clearTimeout(aviso.h); aviso.h = setTimeout(() => el.classList.remove('in'), ms); }
function abre(sel) { const d = $(sel); if (!d.open) { try { d.showModal(); } catch (e) { d.setAttribute('open', ''); } } }
function fecha(sel) { const d = $(sel); if (d.open) d.close(); }
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-fecha]')) fecha('#' + d.id); }));

/* ---------- aparência do Caderno: tema, cor de destaque e fundo ---------- */
function escuro() { const a = raiz.dataset.tema; return a ? a === 'escuro' : matchMedia('(prefers-color-scheme: dark)').matches; }
function aparencia() {
  try { const l = localStorage, d = raiz.dataset;
    const tm = l.getItem('caderno-tema'); if (tm === 'claro' || tm === 'escuro') d.tema = tm; else delete d.tema;
    const c = l.getItem('caderno-cor'); if (c) d.cor = c; else delete d.cor;
    const f = l.getItem('caderno-fundo'); if (f) d.fundo = f; else delete d.fundo; } catch (e) {}
  const x = $('#oEsc'); if (x) x.checked = escuro();
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.body).backgroundColor;
}
$('#oEsc')?.addEventListener('change', e => {
  const t = e.target.checked ? 'escuro' : 'claro';
  try { localStorage.setItem('caderno-tema', t); } catch (er) {}
  aparencia();
  try { parent !== window && (parent.document.documentElement.dataset.tema = t); } catch (er) {}
});
addEventListener('storage', e => { if (/^caderno-(tema|cor|fundo)$/.test(e.key || '')) aparencia(); });
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', aparencia);

/* ---------- textos no idioma do jogo (data-i = texto, data-ia = rótulo) ---------- */
function poeTextos(tt, lang) {
  raiz.lang = lang === 'pt' ? 'pt-BR' : 'en';
  document.title = tt.titulo;
  document.querySelectorAll('[data-i]').forEach(el => { const v = tt[el.dataset.i]; if (typeof v === 'string') el.textContent = v; });
  document.querySelectorAll('[data-ia]').forEach(el => { const v = tt[el.dataset.ia]; if (v) { el.setAttribute('aria-label', v); el.title = v; } });
  document.querySelectorAll('[data-fecha]').forEach(el => el.setAttribute('aria-label', tt.fecha));
  $('#idioma').setAttribute('aria-label', tt.idioma);
  document.querySelectorAll('#idioma button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === lang));
  $('#ajudaCorpo').innerHTML = tt.ajudaHtml();
}
/* ficha de um verbete: a etimologia vem logo depois do significado, porque é o assunto dos jogos */
function fichaHtml(lang, w, tt) {
  const v = Palavras.verbete(lang, w);
  if (!v) return `<article class="vb"><h3>${esc(w)}</h3></article>`;
  const fs = [[tt.sig, v.s], [tt.eti, v.e, 'eti'], ...(v.t ? [[tt.trad, v.t]] : []), [tt.uso, v.x, 'fr']];
  return `<article class="vb" data-w="${esc(w)}"><h3>${esc(w)}</h3><p class="cl">${esc(v.c)}</p><dl>${fs.map(([k, val, c]) => `<dt${c ? ` class="${c}"` : ''}>${k}</dt><dd${c ? ` class="${c}"` : ''}>${esc(val)}</dd>`).join('')}</dl></article>`;
}

/* na dica das Cruzadas, a própria resposta (ou a forma antiga igual a ela) vira reticências */
function escondeResposta(txt, w) {
  const n = norm(w);
  return txt.replace(/[\p{L}\p{M}ʼ]+/gu, x => norm(x).startsWith(n) ? '···' : x);
}

/* ---------- cronômetro: só corre com a tela à vista ---------- */
function cronometro(pega, mostra, grava) {
  let corre = 0, tique = 0;
  const C = {
    agora() { const G = pega(); return G ? G.ms + (corre ? performance.now() - corre : 0) : 0; },
    liga() { const G = pega(); if (!G || G.fim || corre || document.hidden) return; corre = performance.now(); clearInterval(tique); tique = setInterval(mostra, 1000); },
    para() { if (!corre) return; const G = pega(); if (G) G.ms += performance.now() - corre; corre = 0; clearInterval(tique); grava(); },
  };
  document.addEventListener('visibilitychange', () => { document.hidden ? C.para() : C.liga(); });
  addEventListener('pagehide', () => C.para());
  return C;
}

/* ---------- estatística do dia, por idioma: cada dia conta uma vez só ---------- */
function contaDia(S, l, dn, ms, semDica) {
  const e = S.est[l] || (S.est[l] = { feitos: 0, seq: 0, melhor: 0, ultimo: -1, tempos: [] });
  if (e.ultimo === dn) return e;
  e.feitos++;
  e.seq = e.ultimo === dn - 1 ? e.seq + 1 : 1; e.melhor = Math.max(e.melhor, e.seq); e.ultimo = dn;
  e.tempos.push(Math.round(ms / 1000)); if (e.tempos.length > 60) e.tempos.shift();
  if (semDica) e.semDica = (e.semDica || 0) + 1;
  return e;
}
const poda = (S, dn) => { for (const c in S.jogos) if (+c.split('|')[1] < dn - 2) delete S.jogos[c]; for (const c in S.k) if (+c.slice(2) < dn) delete S.k[c]; };

/* ---------- troca entre Termo, Caça e Cruzadas ----------
   No Caderno, cada jogo é um quadro que fica aberto: trocar é só mostrar o
   outro. Aberto sozinho no navegador, troca de página. */
const PAGINAS = { termo: 'index.html', caca: 'caca.html', cruzadas: 'cruzadas.html' };
function trocaJogo(j) {
  try { if (parent !== window && parent.CadernoPalavra?.troca) { parent.CadernoPalavra.troca(j); return; } } catch (e) {}
  try { localStorage.setItem('caderno-jogo', j); } catch (e) {}
  location.replace(PAGINAS[j] + location.search);
}
function ligaMoldura(este) {
  $('#jogos').addEventListener('click', e => { const b = e.target.closest('[data-j]'); if (!b) return; if (e.detail) b.blur(); if (b.dataset.j !== este) trocaJogo(b.dataset.j); });
  $('#bAjuda').onclick = () => abre('#dAjuda');
  $('#bAj').onclick = () => { aparencia(); abre('#dAj'); };
  $('#bFechar').onclick = () => { try { parent.CadernoPalavra?.fechar(); } catch (e) {} };
}
