/* =====================================================================
   Seletor próprio para todo <select> do Caderno
   ---------------------------------------------------------------------
   A lista nativa do navegador (azul do sistema, sem cantos, fora do
   estilo) não abre mais. O <select> continua na página, com a cara que
   já tem (pílula de status, campo de área, idioma do leitor), e guarda o
   valor; ao tocar nele, uma lista no estilo do Caderno sai de baixo do
   botão, deslizando. Escolher grava o valor e dispara 'change' e 'input',
   então quem já ouvia o <select> continua funcionando sem mudar nada.

   A lista é um popover (camada de cima, acima até de pop-ups modais) e
   nasce dentro do <dialog> aberto em que o <select> estiver, para não
   ficar inerte atrás dele.
   ===================================================================== */
'use strict';

(() => {
  const CHECK = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  let aberto = null;   // { sel, lista, itens, foco }

  function fechar(devolverFoco = true){
    if (!aberto) return;
    const { sel, lista } = aberto;
    aberto = null;
    sel.classList.remove('sel-aberto');
    sel.removeAttribute('aria-expanded');
    lista.classList.add('saindo');
    const fim = () => { try { lista.hidePopover(); } catch (e) {} lista.remove(); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) fim();
    else { lista.addEventListener('animationend', fim, { once: true }); setTimeout(fim, 220); }
    if (devolverFoco) sel.focus({ preventScroll: true });
  }

  function escolher(i){
    if (!aberto) return;
    const { sel, itens } = aberto;
    const op = itens[i] && itens[i].op;
    if (op && !op.disabled && sel.value !== op.value){
      sel.value = op.value;
      sel.dispatchEvent(new Event('input', { bubbles: true }));
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }
    fechar();
  }

  function marcar(i){
    if (!aberto) return;
    const { itens } = aberto;
    if (!itens.length) return;
    aberto.foco = (i + itens.length) % itens.length;
    itens.forEach((it, k) => it.el.classList.toggle('foco', k === aberto.foco));
    itens[aberto.foco].el.scrollIntoView({ block: 'nearest' });
  }

  function posicionar(){
    if (!aberto) return;
    const { sel, lista } = aberto;
    const r = sel.getBoundingClientRect();
    const W = innerWidth, H = innerHeight, m = 8;
    lista.style.minWidth = Math.max(r.width, 168) + 'px';
    lista.style.maxHeight = '';
    const lw = Math.min(lista.offsetWidth, W - 2 * m);
    let left = Math.min(Math.max(m, r.left), W - lw - m);
    /* no celular a ilha fica embaixo: a lista para antes dela */
    let pe = H;
    const ilha = document.querySelector('body > .nav');
    if (ilha && !sel.closest('dialog')){ const ir = ilha.getBoundingClientRect(); if (ir.height && ir.top > H / 2) pe = ir.top; }
    const abaixo = pe - r.bottom - m, acima = r.top - m;
    const alto = lista.scrollHeight;
    /* sai de baixo do botão; só sobe quando embaixo não cabe e em cima cabe mais */
    const sobe = alto > abaixo && acima > abaixo;
    const max = Math.max(120, (sobe ? acima : abaixo) - 6);
    lista.style.maxHeight = max + 'px';
    lista.style.left = left + 'px';
    lista.dataset.lado = sobe ? 'cima' : 'baixo';
    if (sobe){ lista.style.top = ''; lista.style.bottom = (H - r.top + 6) + 'px'; }
    else { lista.style.bottom = ''; lista.style.top = (r.bottom + 6) + 'px'; }
  }

  function abrir(sel){
    if (aberto && aberto.sel === sel){ fechar(); return; }
    fechar(false);
    if (sel.disabled) return;
    const lista = document.createElement('div');
    lista.className = 'sel-lista';
    lista.setAttribute('role', 'listbox');
    if (sel.getAttribute('aria-label')) lista.setAttribute('aria-label', sel.getAttribute('aria-label'));
    lista.popover = 'manual';
    const itens = [];
    for (const no of sel.children){
      const grupo = no.tagName === 'OPTGROUP' ? no : null;
      if (grupo){
        const t = document.createElement('div');
        t.className = 'sel-grupo';
        t.textContent = grupo.label;
        lista.append(t);
      }
      for (const op of grupo ? grupo.children : [no]){
        if (op.tagName !== 'OPTION' || op.hidden) continue;
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('role', 'option');
        b.className = 'sel-item' + (op.selected ? ' on' : '');
        b.setAttribute('aria-selected', String(op.selected));
        b.disabled = op.disabled;
        b.innerHTML = '<span></span>' + CHECK;
        b.firstChild.textContent = op.textContent;
        /* opção com cor (as áreas da rotina): a bolinha e o destaque na cor dela */
        if (op.dataset.cor){ b.classList.add('com-cor'); b.style.setProperty('--cor', op.dataset.cor); }
        /* opção com descrição (os status dos planos): uma linha que diz o que ela faz */
        if (op.dataset.desc){ const d = document.createElement('small'); d.textContent = op.dataset.desc; b.firstChild.append(d); b.classList.add('com-desc'); }
        const i = itens.length;
        b.addEventListener('click', () => escolher(i));
        b.addEventListener('pointermove', () => { if (aberto && aberto.foco !== i) marcar(i); });
        itens.push({ op, el: b });
        lista.append(b);
      }
    }
    /* o tema do leitor (sépia, noite) vale para a lista que nasce dentro dele */
    const casa = sel.closest('dialog[open]') || sel.closest('.reader') || document.body;
    casa.append(lista);
    try { lista.showPopover(); } catch (e) {}
    aberto = { sel, lista, itens, foco: -1 };
    sel.classList.add('sel-aberto');
    sel.setAttribute('aria-expanded', 'true');
    posicionar();
    const atual = itens.findIndex(it => it.op.selected);
    marcar(atual >= 0 ? atual : 0);
  }

  /* Abrir: o toque/clique no <select> não abre a lista do sistema */
  document.addEventListener('mousedown', (e) => {
    const sel = e.target.closest && e.target.closest('select');
    if (sel && !sel.multiple && sel.size <= 1){
      e.preventDefault();
      sel.focus({ preventScroll: true });
      abrir(sel);
      return;
    }
    if (aberto && !aberto.lista.contains(e.target)) fechar(false);
  }, true);
  /* toque: alguns navegadores móveis abrem o seletor no clique, não no mousedown */
  document.addEventListener('click', (e) => {
    const sel = e.target.closest && e.target.closest('select');
    if (sel && !sel.multiple && sel.size <= 1) e.preventDefault();
  }, true);

  document.addEventListener('keydown', (e) => {
    if (aberto){
      const { itens } = aberto;
      if (e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); fechar(); return; }
      if (e.key === 'ArrowDown'){ e.preventDefault(); marcar(aberto.foco + 1); return; }
      if (e.key === 'ArrowUp'){ e.preventDefault(); marcar(aberto.foco - 1); return; }
      if (e.key === 'Home'){ e.preventDefault(); marcar(0); return; }
      if (e.key === 'End'){ e.preventDefault(); marcar(itens.length - 1); return; }
      if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); escolher(aberto.foco); return; }
      if (e.key === 'Tab'){ fechar(false); return; }
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey){
        const k = e.key.toLowerCase();
        const n = itens.length;
        for (let d = 1; d <= n; d++){
          const i = (aberto.foco + d) % n;
          if (itens[i].op.textContent.trim().toLowerCase().startsWith(k)){ marcar(i); break; }
        }
      }
      return;
    }
    const sel = e.target;
    if (sel && sel.tagName === 'SELECT' && !sel.multiple && sel.size <= 1 &&
        (e.key === ' ' || e.key === 'Enter' || ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && e.altKey))){
      e.preventDefault();
      abrir(sel);
    }
  }, true);

  addEventListener('resize', () => fechar(false));
  document.addEventListener('scroll', (e) => {
    if (aberto && !aberto.lista.contains(e.target)) posicionar();
  }, true);
  /* o <select> saiu da página (a tela redesenhou): a lista vai junto */
  setInterval(() => { if (aberto && !aberto.sel.isConnected) fechar(false); }, 400);
})();
