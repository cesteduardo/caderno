/* =====================================================================
   Markdown no Ler
   ---------------------------------------------------------------------
   Um arquivo .md vira livro de verdade, não texto corrido: títulos
   (com sumário aninhado e capítulos), listas com níveis e tarefas,
   citações e callouts do Obsidian, blocos de código, tabelas, linhas,
   negrito, itálico, tachado, realce, código em linha, links (os
   internos, [texto](#título), levam ao título), notas de rodapé [^1]
   (abrem numa janela, como as do EPUB), [[ligações]] do Obsidian
   (viram o texto), front matter YAML (dá título e autor) e
   comentários (%% %% e <!-- -->, somem).

   Imagens não são baixadas: um livro do Ler funciona sem internet e a
   paginação não pode mudar depois que a imagem chega. Elas viram um
   link com a legenda, que abre a imagem fora.

   HTML solto no arquivo não é executado: só <br>, <sup>, <sub>, <u>,
   <kbd>, <mark>, <b>, <i>, <em>, <strong>, <s> e <small> passam, sem
   atributos; as outras marcas saem e o texto fica.

   Saída: blocos de topo { html, n, anchors, brk, h }, prontos para
   sectionize() (js/formatos.js). n é o comprimento do texto visível,
   do mesmo jeito que o leitor conta as posições.
   ===================================================================== */
'use strict';

const MD = (() => {
  const RE_FENCE = /^ {0,3}(`{3,}|~{3,})\s*([^`\s]*)/;
  const RE_ATX = /^ {0,3}(#{1,6})(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/;
  const RE_HR = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/;
  const RE_QUOTE = /^ {0,3}>[ \t]?/;
  const RE_LIST = /^( *)([-*+]|\d{1,9}[.)])(?:[ \t]+|$)/;
  const RE_TSEP = /^ *\|? *:?-{2,}:? *(?:\| *:?-{2,}:? *)*\|? *$/;
  const RE_FN = /^\[\^([^\]\s]+)\]:[ \t]?(.*)$/;
  const RE_MATH = /^ {0,3}\$\$/;
  const TAGS_OK = /^<(\/?)(sup|sub|u|kbd|mark|b|i|em|strong|s|small)>$/i;

  const tira = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  /* slug como o GitHub faz (com acentos) e outro sem acentos: os dois levam ao título */
  const slugs = t => {
    const g = t.toLowerCase().trim().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
    return [g, tira(g)];
  };

  /* ---------- em linha ---------- */
  function emLinha(s, ctx, semLink){
    const tk = [];
    const guarda = html => `\u0000${tk.push(html) - 1}\u0000`;
    s = s
      // código em linha: o miolo fica como está
      .replace(/(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/g, (_, __, c) => guarda(`<code>${escH(c.trim())}</code>`))
      // sinais escapados
      .replace(/\\([\\`*_{}\[\]()#+\-.!~|>=<$])/g, (_, c) => guarda(escH(c)))
      .replace(/\\\n/g, () => guarda('<br>'))
      // HTML solto: só as marcas simples, sem atributos
      .replace(/<br\s*\/?>/gi, () => guarda('<br>'))
      .replace(/<\/?[a-z][a-z0-9-]*(?:\s[^<>]*)?\/?>/gi, m => { const k = m.match(TAGS_OK); if (!k) return ''; const tag = k[2].toLowerCase(); return guarda(tag === 'mark' && !k[1] ? '<mark class="md-mk">' : `<${k[1]}${tag}>`); })
      // notas de rodapé
      .replace(/\[\^([^\]\s]+)\]/g, (m, id) => {
        if (!ctx.fn.has(id)) return m;
        if (!ctx.fnOrdem.includes(id)) ctx.fnOrdem.push(id);
        const n = ctx.fnOrdem.indexOf(id) + 1;
        return guarda(`<a class="noteref" data-href="#fn-${escH(id)}">${n}</a>`);
      })
      // [[ligação|texto]] do Obsidian: fica o texto
      .replace(/!?\[\[([^\[\]\n|]+)(?:\|([^\[\]\n]+))?\]\]/g, (_, a, b) => escH((b || a.replace(/#.*$/, '')).trim()));
    if (!semLink){
      s = s
        // imagens: link com a legenda (não são baixadas)
        .replace(/!\[([^\]]*)\]\(\s*<?([^)\s>]+)>?(?:\s+["'(][^)]*["')])?\s*\)/g, (_, alt, url) => {
          const rot = alt.trim() || 'imagem';
          return /^(https?:|data:image\/)/i.test(url) ? guarda(`<a class="md-img" href="${escH(url)}">${escH(rot)}</a>`) : guarda(`<span class="md-img">${escH(rot)}</span>`);
        })
        .replace(/\[((?:[^\[\]]|\[[^\[\]]*\])*)\]\(\s*<?([^)\s>]*)>?(?:\s+["'(][^)]*["')])?\s*\)/g, (_, txt, url) => guarda(link(url, emLinha(txt, ctx, true))))
        .replace(/<((?:https?:\/\/|mailto:)[^\s<>]+)>/gi, (_, u) => guarda(link(u, escH(u))))
        .replace(/(^|[\s(])((?:https?:\/\/|www\.)[^\s<>()]+[^\s<>().,;:!?'"])/gi, (_, a, u) => a + guarda(link(/^www\./i.test(u) ? 'https://' + u : u, escH(u))));
    }
    s = escH(s)
      .replace(/(\*\*\*|___)(?=\S)([\s\S]*?\S)\1/g, '<strong><em>$2</em></strong>')
      .replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^\p{L}\p{N}_])__(?=\S)([\s\S]*?\S)__(?![\p{L}\p{N}_])/gu, '$1<strong>$2</strong>')
      .replace(/\*(?=[^\s*])([\s\S]*?[^\s*])\*/g, '<em>$1</em>')
      .replace(/(^|[^\p{L}\p{N}_])_(?=[^\s_])([\s\S]*?[^\s_])_(?![\p{L}\p{N}_])/gu, '$1<em>$2</em>')
      .replace(/~~(?=\S)([\s\S]*?\S)~~/g, '<s>$1</s>')
      .replace(/==(?=\S)([\s\S]*?\S)==/g, '<mark class="md-mk">$1</mark>')
      .replace(/(?: {2,}|\t)\n/g, '<br>')
      .replace(/\n/g, ' ');
    // restaura (os guardados podem conter outros guardados)
    for (let i = 0; i < 3 && s.includes('\u0000'); i++) s = s.replace(/\u0000(\d+)\u0000/g, (_, k) => tk[k]);
    return s;
  }
  function link(url, html){
    if (/^#/.test(url)){ const [, b] = slugs(decodeURIComponent(url.slice(1)).replace(/-/g, ' ')); return `<a data-href="#${escH(b.replace(/\s/g, '-'))}">${html}</a>`; }
    if (/^(https?:|mailto:)/i.test(url)) return `<a href="${escH(url)}">${html}</a>`;
    return html;   // caminho relativo de outro arquivo: fica o texto
  }

  /* ---------- blocos ---------- */
  /* o que interrompe um parágrafo (lista numerada só se começar em 1, como no CommonMark) */
  const comeca = l => RE_FENCE.test(l) || RE_ATX.test(l) || RE_HR.test(l) || RE_QUOTE.test(l) || RE_MATH.test(l)
    || /^ {0,3}([-*+]|1[.)])[ \t]+\S/.test(l);

  function blocos(L, ctx, topo){
    const out = [];
    let i = 0;
    while (i < L.length){
      const l = L[i];
      if (!l.trim()){ i++; continue; }
      let m;
      /* código cercado */
      if ((m = l.match(RE_FENCE))){
        const cerca = m[1], cod = [];
        i++;
        while (i < L.length && !new RegExp('^ {0,3}' + cerca[0] + '{' + cerca.length + ',}\\s*$').test(L[i])) cod.push(L[i++]);
        i++;
        out.push({ html: `<pre class="md-pre"><code>${escH(cod.join('\n'))}</code></pre>` });
        continue;
      }
      /* fórmula $$ … $$: mostrada como código */
      if (RE_MATH.test(l)){
        const um = l.replace(/^ {0,3}\$\$/, '');
        const cod = [];
        if (/\$\$\s*$/.test(um) && um.trim() !== ''){ cod.push(um.replace(/\$\$\s*$/, '')); i++; }
        else { if (um.trim()) cod.push(um); i++; while (i < L.length && !/\$\$\s*$/.test(L[i])) cod.push(L[i++]); if (i < L.length){ cod.push(L[i].replace(/\$\$\s*$/, '')); i++; } }
        out.push({ html: `<pre class="md-pre md-math"><code>${escH(cod.join('\n').trim())}</code></pre>` });
        continue;
      }
      /* título # */
      if ((m = l.match(RE_ATX))){
        out.push(titulo(m[1].length, m[2] || '', ctx));
        i++; continue;
      }
      /* linha */
      if (RE_HR.test(l)){ out.push({ html: '<hr>' }); i++; continue; }
      /* nota de rodapé (definição) */
      if (topo && (m = l.match(RE_FN))){
        const corpo = [m[2]]; i++;
        while (i < L.length && (/^( {2,}|\t)\S/.test(L[i]) || (!L[i].trim() && i + 1 < L.length && /^( {2,}|\t)\S/.test(L[i + 1])))) corpo.push(L[i++].replace(/^( {1,4}|\t)/, ''));
        ctx.fnCorpo.set(m[1], corpo);
        continue;
      }
      /* citação e callout */
      if (RE_QUOTE.test(l)){
        const dentro = [];
        while (i < L.length && (RE_QUOTE.test(L[i]) || (L[i].trim() && dentro.length && dentro[dentro.length - 1].trim() && !comeca(L[i])))) dentro.push(L[i++].replace(RE_QUOTE, ''));
        let cls = 'md-q', cab = '';
        const co = dentro[0] && dentro[0].match(/^\[!(\w+)\][+-]?\s*(.*)$/);
        if (co){
          dentro.shift();
          cls += ' md-callout';
          const nome = co[2].trim() || ({ note: 'Nota', tip: 'Dica', info: 'Informação', warning: 'Atenção', caution: 'Cuidado', important: 'Importante', quote: 'Citação', example: 'Exemplo', question: 'Pergunta', abstract: 'Resumo', summary: 'Resumo', todo: 'A fazer', success: 'Feito', danger: 'Perigo', bug: 'Erro', failure: 'Falha' })[co[1].toLowerCase()] || co[1];
          cab = `<p class="md-co-t"><strong>${emLinha(nome, ctx)}</strong></p>`;
        }
        out.push({ html: `<blockquote class="${cls}">${cab}${blocos(dentro, ctx).map(b => b.html).join('')}</blockquote>` });
        continue;
      }
      /* lista */
      if ((m = l.match(RE_LIST))){
        const r = lista(L, i, ctx);
        out.push({ html: r.html });
        i = r.i; continue;
      }
      /* tabela */
      if (l.includes('|') && i + 1 < L.length && RE_TSEP.test(L[i + 1])){
        const cel = x => { x = x.trim().replace(/^\|/, '').replace(/(?<!\\)\|$/, ''); return x.split(/(?<!\\)\|/).map(c => c.trim()); };
        const al = cel(L[i + 1]).map(c => /^:-+:$/.test(c) ? 'center' : /-:$/.test(c) ? 'right' : '');
        const td = (tag, c, j) => `<${tag}${al[j] ? ` style="text-align:${al[j]}"` : ''}>${emLinha(c.replace(/\\\|/g, '|'), ctx)}</${tag}>`;
        let html = '<table class="md-t"><thead><tr>' + cel(l).map((c, j) => td('th', c, j)).join('') + '</tr></thead><tbody>';
        i += 2;
        while (i < L.length && L[i].trim() && L[i].includes('|')){ html += '<tr>' + cel(L[i]).map((c, j) => td('td', c, j)).join('') + '</tr>'; i++; }
        out.push({ html: html + '</tbody></table>' });
        continue;
      }
      /* parágrafo (e título sublinhado com === ou ---) */
      const par = [l];
      i++;
      while (i < L.length && L[i].trim()){
        if (/^ {0,3}=+\s*$/.test(L[i])){ out.push(titulo(1, par.join(' '), ctx)); par.length = 0; i++; break; }
        if (/^ {0,3}-+\s*$/.test(L[i])){ out.push(titulo(2, par.join(' '), ctx)); par.length = 0; i++; break; }
        if (comeca(L[i]) || (L[i].includes('|') && i + 1 < L.length && RE_TSEP.test(L[i + 1]))) break;
        par.push(L[i++]);
      }
      if (par.length) out.push({ html: `<p>${emLinha(par.map(x => x.replace(/^[ \t]+/, '')).join('\n'), ctx)}</p>` });
    }
    return out;
  }

  function titulo(nivel, txt, ctx){
    const html = emLinha(txt.trim(), ctx);
    const t = html.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').trim();
    const [g, s] = slugs(t);
    const base = s || 'titulo';
    let id = base, k = 1;
    while (ctx.ids.has(id)) id = `${base}-${k++}`;
    ctx.ids.add(id);
    const anchors = { ['#' + id]: 0 };
    if (g && g !== id && !ctx.ids.has(g)) anchors['#' + g] = 0;
    return { html: `<h${nivel}>${html}</h${nivel}>`, h: nivel, t, id, anchors };
  }

  /* lista: itens no mesmo recuo; o que vem mais recuado é do item */
  function lista(L, i, ctx){
    const m0 = L[i].match(RE_LIST), recuo = m0[1].length, ord = /\d/.test(m0[2]);
    const inicio = ord ? parseInt(m0[2], 10) : 1;
    const itens = [];
    let solta = false;
    while (i < L.length){
      const m = L[i].match(RE_LIST);
      if (!m || m[1].length !== recuo || /\d/.test(m[2]) !== ord) break;
      const larg = m[0].length;
      const corpo = [L[i].slice(larg)];
      i++;
      while (i < L.length){
        const l = L[i];
        if (!l.trim()){
          // linha em branco: continua no item se o que vem depois estiver recuado
          let j = i; while (j < L.length && !L[j].trim()) j++;
          if (j < L.length && L[j].search(/\S/) > recuo && !(RE_LIST.test(L[j]) && L[j].match(RE_LIST)[1].length === recuo)){ solta = true; while (i < j) corpo.push(''), i++; continue; }
          break;
        }
        const ind = l.search(/\S/);
        if (ind > recuo){ corpo.push(l.slice(Math.min(ind, larg))); i++; continue; }
        if (RE_LIST.test(l) || comeca(l)) break;
        corpo.push(l.trim()); i++;   // continuação preguiçosa
      }
      itens.push(corpo);
      // linha em branco entre itens: lista solta
      let j = i; while (j < L.length && !L[j].trim()) j++;
      if (j > i && j < L.length){ const mm = L[j].match(RE_LIST); if (mm && mm[1].length === recuo && /\d/.test(mm[2]) === ord){ solta = true; i = j; } }
    }
    const lis = itens.map(corpo => {
      let tarefa = '';
      const t = corpo[0].match(/^\[([ xX])\][ \t]+/);
      if (t){ corpo[0] = corpo[0].slice(t[0].length); tarefa = t[1] === ' ' ? '<span class="md-tk">☐</span> ' : '<span class="md-tk ok">☑</span> '; }
      let html = blocos(corpo, ctx).map(b => b.html).join('');
      if (!solta) html = html.replace(/^<p>([\s\S]*?)<\/p>/, '$1');
      return `<li${tarefa ? ' class="md-task"' : ''}>${tarefa}${html}</li>`;
    }).join('');
    const tag = ord ? 'ol' : 'ul';
    return { html: `<${tag} class="md-l"${ord && inicio !== 1 ? ` start="${inicio}"` : ''}>${lis}</${tag}>`, i };
  }

  /* front matter YAML: só título e autor interessam */
  function frente(t){
    const m = t.match(/^---[ \t]*\n([\s\S]*?)\n(?:---|\.\.\.)[ \t]*(?:\n|$)/);
    if (!m) return { t, meta: {} };
    const meta = {};
    for (const l of m[1].split('\n')){
      const k = l.match(/^(title|titulo|título|author|autor|authors|autores):\s*(.*)$/i);
      if (k && k[2].trim()) meta[/^(title|t[ií]tulo)$/i.test(k[1]) ? 'title' : 'author'] = k[2].trim().replace(/^\[|\]$/g, '').replace(/^["']|["']$/g, '');
    }
    return { t: t.slice(m[0].length), meta };
  }

  /* O arquivo .txt também é lido como Markdown quando claramente é */
  function pareceMd(t){
    const tit = (t.match(/^ {0,3}#{1,6}[ \t]+\S/gm) || []).length;
    return tit >= 2 || /^ {0,3}(```|~~~)/m.test(t) || /^---\n[\s\S]*?\n---/.test(t) && tit >= 1
      || ((t.match(/\*\*[^*\n]+\*\*/g) || []).length >= 3 && (t.match(/^\s*[-*]\s+\S/gm) || []).length >= 3);
  }

  function ler(texto){
    let { t, meta } = frente(texto);
    t = t.replace(/<!--[\s\S]*?-->/g, '').replace(/%%[\s\S]*?%%/g, '').replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '');
    const L = t.split('\n').map(l => l.replace(/\t/g, '    '));
    // as definições de rodapé são lidas antes, para os [^1] do texto saberem que existem
    const ctx = { fn: new Set(), fnOrdem: [], fnCorpo: new Map(), ids: new Set() };
    for (const l of L){ const m = l.match(RE_FN); if (m) ctx.fn.add(m[1]); }
    const bl = blocos(L, ctx, true);
    // rodapé no fim, na ordem em que as notas aparecem no texto
    const notas = ctx.fnOrdem.filter(id => ctx.fnCorpo.has(id));
    if (notas.length){
      bl.push({ html: '<hr class="md-fnhr">' });
      notas.forEach((id, k) => {
        const corpo = blocos(ctx.fnCorpo.get(id), ctx).map(b => b.html).join('').replace(/^<p>([\s\S]*?)<\/p>/, '$1');
        bl.push({ html: `<div class="fn" data-a="#fn-${escH(id)}"><sup>${k + 1}</sup> ${corpo}</div>`, anchors: { ['#fn-' + id]: 0 } });
      });
    }
    const hs = bl.filter(b => b.h);
    const titulo = meta.title || (hs[0] && hs[0].h === 1 && hs.filter(b => b.h === 1).length === 1 ? hs[0].t : '');
    return { blocos: bl, titulo, autor: meta.author || '' };
  }

  return { ler, pareceMd, emLinha: (s) => emLinha(s, { fn: new Set(), fnOrdem: [], ids: new Set() }) };
})();

/* ---------- livro a partir do .md ---------- */
async function parseMd(file, texto){
  const r = MD.ler(texto);
  if (!r.blocos.length) throw new Error('o arquivo está vazio.');
  const tpl = document.createElement('template');
  const hs = r.blocos.filter(b => b.h);
  const min = hs.length ? Math.min(...hs.map(b => b.h)) : 1;
  // capítulo novo em cada título do nível mais alto que se repete (um # único é o título do livro)
  const corte = hs.filter(b => b.h === min).length > 1 ? min : Math.min(6, min + 1);
  const units = r.blocos.map(b => { tpl.innerHTML = b.html; return { html: b.html, n: tpl.content.textContent.length, anchors: b.anchors || {} }; });
  /* Texto curto (uma nota, um artigo) corre seguido, sem página nova a cada
     título; texto longo (um livro) ganha capítulo em cada título de topo. */
  const total = units.reduce((a, u) => a + u.n, 0);
  if (total > 12000) r.blocos.forEach((b, i) => { units[i].brk = !!b.h && b.h <= corte && i > 0; });
  const S = sectionize(units, FRACO ? 9000 : 15000);
  const toc = [];
  for (const b of hs){
    if (b.h > min + 2) continue;
    const a = S.anchors['#' + b.id];
    if (a) toc.push({ l: b.t, s: a[0], c: a[1], d: b.h - min });
  }
  return { type: 'TXT', md: true, title: r.titulo || file.name.replace(/\.[^.]+$/, ''), author: r.autor, cover: null,
    content: { v: PARSER_V, sections: S.sections, lens: S.lens, anchors: S.anchors, imgs: {} }, toc, chars: S.lens.reduce((a, b) => a + b, 0) };
}
