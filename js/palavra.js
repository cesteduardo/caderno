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
      let ultimo = 'index'; try { if (localStorage.getItem('caderno-jogo') === 'caca') ultimo = 'caca'; } catch (e) {}
      quadro = h('iframe', { class: 'wr-frame', title: 'Palavra', src: 'palavra/' + ultimo + '.html?caderno=1' });   // abre no último jogo: Termo ou Caça-palavras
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
    try { quadro.contentWindow.CadernoJogo?.pausa?.(); } catch (e) {}   // o cronômetro do caça-palavras para
    camada.hidden = true;
    document.documentElement.classList.remove('jogo-aberto');
    document.getElementById('navPalavra')?.focus();
  }
  return { abrir, fechar };
})();
window.CadernoPalavra = CadernoPalavra;
document.getElementById('navPalavra')?.addEventListener('click', () => CadernoPalavra.abrir());
addEventListener('keydown', e => { if (e.key === 'Escape' && document.documentElement.classList.contains('jogo-aberto')) CadernoPalavra.fechar(); });
