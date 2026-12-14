/* =====================================================================
   Dica própria para todo [title] do Caderno
   ---------------------------------------------------------------------
   A janelinha do navegador (amarela/cinza do sistema, fora do estilo)
   não aparece mais. Ao passar o mouse, ou chegar pelo teclado, o texto
   do title vira uma dica no estilo do app que sai de baixo do elemento,
   deslizando; só sobe quando embaixo não cabe. O texto continua o mesmo:
   ele só muda de lugar (title → data-dica), e quem não tem nome acessível
   ganha o texto como aria-label, então leitores de tela não perdem nada.
   ===================================================================== */
'use strict';

(() => {
  let alvo = null, el = null, timer = 0, saiuEm = 0;

  /* title → data-dica, na hora em que o elemento é tocado (as telas se
     redesenham e trazem title novos o tempo todo) */
  function adotar(no){
    const t = no.getAttribute('title');
    if (t == null) return;
    no.removeAttribute('title');
    if (!t.trim()) return;
    no.dataset.dica = t;
    if (!no.hasAttribute('aria-label') && !no.hasAttribute('aria-labelledby') && !(no.textContent || '').trim()) no.setAttribute('aria-label', t);
  }
  function achar(de){
    for (let n = de; n && n.nodeType === 1; n = n.parentElement){
      if (n.hasAttribute('title')) adotar(n);
      if (n.dataset && n.dataset.dica) return n;
      if (n === document.body) break;
    }
    return null;
  }

  function fechar(){
    clearTimeout(timer);
    if (!el){ alvo = null; return; }
    const v = el; el = null; alvo = null; saiuEm = performance.now();
    v.classList.add('saindo');
    const fim = () => { try { v.hidePopover(); } catch (e) {} v.remove(); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) fim();
    else { v.addEventListener('animationend', fim, { once: true }); setTimeout(fim, 200); }
  }

  function mostrar(no){
    if (!no.isConnected || alvo !== no) return;
    if (el){ el.remove(); el = null; }
    const d = document.createElement('div');
    d.className = 'dica';
    d.setAttribute('role', 'tooltip');
    d.textContent = no.dataset.dica;
    d.popover = 'manual';
    (no.closest('dialog[open]') || no.closest('.reader') || document.body).append(d);
    try { d.showPopover(); } catch (e) {}
    const r = no.getBoundingClientRect(), W = innerWidth, H = innerHeight, m = 8;
    const w = d.offsetWidth, hh = d.offsetHeight;
    const left = Math.min(Math.max(m, r.left + r.width / 2 - w / 2), W - w - m);
    let pe = H;
    const ilha = document.querySelector('body > .nav');
    if (ilha && !no.closest('.nav')){ const ir = ilha.getBoundingClientRect(); if (ir.height && ir.top > H / 2) pe = ir.top; }
    const sobe = r.bottom + 8 + hh > pe - m && r.top - 8 - hh > m;
    d.dataset.lado = sobe ? 'cima' : 'baixo';
    d.style.left = left + 'px';
    d.style.top = (sobe ? r.top - 8 - hh : r.bottom + 8) + 'px';
    d.style.setProperty('--seta', Math.min(Math.max(12, r.left + r.width / 2 - left), w - 12) + 'px');
    el = d;
  }

  function agendar(no){
    if (alvo === no) return;
    fechar();
    alvo = no;
    /* passando de uma dica para outra, a seguinte abre logo */
    const espera = performance.now() - saiuEm < 300 ? 60 : 420;
    timer = setTimeout(() => mostrar(no), espera);
  }

  document.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse'){ achar(e.target); return; }
    const no = achar(e.target);
    if (no) agendar(no); else if (alvo) fechar();
  }, true);
  document.addEventListener('pointerout', e => {
    if (!alvo) return;
    if (e.relatedTarget && alvo.contains(e.relatedTarget)) return;
    fechar();
  }, true);
  document.addEventListener('focusin', e => {
    const no = achar(e.target);
    if (no && no.matches(':focus-visible')) agendar(no);
  }, true);
  document.addEventListener('focusout', () => { if (alvo) fechar(); }, true);
  /* tocar já tira o title, para o navegador do celular não abrir o dele */
  document.addEventListener('touchstart', e => { achar(e.target); }, { capture: true, passive: true });
  for (const ev of ['pointerdown', 'wheel', 'keydown']) document.addEventListener(ev, () => { if (alvo) fechar(); }, { capture: true, passive: true });
  addEventListener('scroll', () => { if (alvo) fechar(); }, { capture: true, passive: true });
  addEventListener('blur', fechar);
  /* toque longo (celular): mostra a dica; no dock só de ícones, o nome da
     aba. Soltar depois do toque longo não abre a aba por engano. */
  let lp = 0, lpX = 0, lpY = 0, lpMostrou = false;
  document.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return;
    const tab = innerWidth <= 760 && e.target.closest('.nav-tabs button');
    if (tab && !tab.dataset.dica) tab.dataset.dica = tab.textContent.trim();
    const no = tab || achar(e.target);
    clearTimeout(lp); lpMostrou = false;
    if (!no) return;
    lpX = e.clientX; lpY = e.clientY;
    lp = setTimeout(() => { alvo = no; mostrar(no); lpMostrou = true; navigator.vibrate && navigator.vibrate(8); }, 450);
  }, true);
  document.addEventListener('pointermove', e => { if (lp && Math.hypot(e.clientX - lpX, e.clientY - lpY) > 10) clearTimeout(lp); }, { capture: true, passive: true });
  for (const ev of ['pointerup', 'pointercancel']) document.addEventListener(ev, () => {
    clearTimeout(lp);
    if (lpMostrou) setTimeout(() => { if (alvo) fechar(); }, 1100);
  }, true);
  document.addEventListener('click', e => { if (lpMostrou){ lpMostrou = false; e.preventDefault(); e.stopPropagation(); } }, true);
  document.addEventListener('contextmenu', e => { if (lpMostrou || e.target.closest('.nav')) e.preventDefault(); }, true);
  /* o elemento saiu da página (a tela redesenhou): a dica vai junto */
  setInterval(() => { if (alvo && !alvo.isConnected) fechar(); }, 400);
})();
