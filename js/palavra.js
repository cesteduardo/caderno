/* =====================================================================
   Palavra: o jogo diário de cinco letras (palavra/), aberto por cima
   do Caderno, como o Escritor. Um iframe da mesma origem, carregado na
   primeira vez e mantido: fechar e abrir de novo volta à mesma partida.
   O jogo lê a aparência do Caderno (tema, cor de destaque e fundo) e
   guarda partidas e estatísticas neste aparelho (caderno-palavra).
   ===================================================================== */
'use strict';
const CadernoPalavra = (() => {
  let camada = null, quadro = null;
  const foco = () => { try { quadro.contentWindow.CadernoJogo?.foco(); quadro.focus(); } catch (e) {} };
  function abrir(){
    if (!camada){
      quadro = h('iframe', { class: 'wr-frame', title: 'Palavra', src: 'palavra/index.html?caderno=1' });
      camada = h('div', { class: 'jogo', id: 'jogo', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Palavra' }, quadro);
      quadro.addEventListener('load', foco);
      document.body.append(camada);
    }
    camada.hidden = false;
    document.documentElement.classList.add('jogo-aberto');
    foco();
  }
  function fechar(){
    if (!camada || camada.hidden) return;
    camada.hidden = true;
    document.documentElement.classList.remove('jogo-aberto');
    document.getElementById('navPalavra')?.focus();
  }
  return { abrir, fechar };
})();
window.CadernoPalavra = CadernoPalavra;
document.getElementById('navPalavra')?.addEventListener('click', () => CadernoPalavra.abrir());
addEventListener('keydown', e => { if (e.key === 'Escape' && document.documentElement.classList.contains('jogo-aberto')) CadernoPalavra.fechar(); });
