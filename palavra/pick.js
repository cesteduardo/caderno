/* Sorteio das palavras do dia. O mesmo código roda na página e em scripts
   de apoio, para que os verbetes sejam escritos para as palavras certas. */
(function (g) {
  function hash(s) {
    let h = 1779033703 ^ s.length;
    for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
    return h >>> 0;
  }
  function rng(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const cache = {};
  function perm(n, lang, c) {
    const k = lang + ':' + c;
    if (cache[k]) return cache[k];
    const a = Array.from({ length: n }, (_, i) => i), r = rng(hash('grb-palavra-' + lang + '-' + c));
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return cache[k] = a;
  }
  /* Palavras que escaparam do filtro (nomes próprios, estrangeirismos):
     ficam fora do sorteio sem mudar a ordem das outras, nem os dias já
     escritos. */
  const FORA = new Set(['marte', 'guiné', 'perro', 'rasca', 'carte', 'dixie', 'sonny', 'congo', 'rhine', 'morse']);
  /* 13 palavras por dia e idioma: 1 do solo, 2 do dueto, 4 do quarteto, 6 do sexteto. */
  function dayWords(list, lang, dn) {
    const N = list.length, out = [];
    let i = dn * 13;
    while (out.length < 13) {
      const c = Math.floor(i / N), p = ((i % N) + N) % N, w = list[perm(N, lang, c)[p]];
      if (!out.includes(w) && !FORA.has(w)) out.push(w);
      i++;
    }
    return out;
  }
  g.GRPick = { dayWords };
})(typeof window !== 'undefined' ? window : globalThis);
