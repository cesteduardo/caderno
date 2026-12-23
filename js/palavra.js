/* =====================================================================
   Palavra: os três jogos de palavras (palavra/), abertos por cima do
   Caderno, como o Escritor: Termo, Caça-palavras e Cruzadas.
   ---------------------------------------------------------------------
   Cada jogo é um quadro (iframe) da mesma origem, criado na primeira vez
   que aparece e mantido depois: trocar de um para outro é só mostrar o
   outro, sem recarregar nada, e cada um guarda a partida como estava. O
   que sai de cena pausa o cronômetro. O Caderno abre no último jogado
   (caderno-jogo). A troca é pedida pela própria moldura do jogo, com
   parent.CadernoPalavra.troca(jogo).
   ===================================================================== */
'use strict';
const CadernoPalavra = (() => {
  const JOGOS = { termo: ['index.html', 'Palavra'], caca: ['caca.html', 'Caça-palavras'], cruzadas: ['cruzadas.html', 'Palavras cruzadas'] };
  const quadros = {};
  let camada = null, atual = null;
  const dentro = j => { try { return quadros[j]?.contentWindow.CadernoJogo; } catch (e) { return null; } };
  const foco = () => { try { dentro(atual)?.foco(); quadros[atual]?.focus(); } catch (e) {} };
  const ultimo = () => { try { const j = localStorage.getItem('caderno-jogo'); if (JOGOS[j]) return j; } catch (e) {} return 'termo'; };
  function mostra(j){
    if (!JOGOS[j]) j = 'termo';
    if (atual && atual !== j && quadros[atual]){
      try { dentro(atual)?.pausa?.(); } catch (e) {}
      quadros[atual].hidden = true;
    }
    atual = j;
    try { localStorage.setItem('caderno-jogo', j); } catch (e) {}
    if (!quadros[j]){
      const [pagina, nome] = JOGOS[j];
      /* aria-label, e não title: a dica do Caderno (js/dica.js) apareceria ao entrar no quadro */
      const q = quadros[j] = h('iframe', { class: 'wr-frame', 'aria-label': nome, src: 'palavra/' + pagina + '?caderno=1' });
      q.addEventListener('load', () => { if (atual === j) foco(); });
      camada.append(q);
    }
    quadros[j].hidden = false;
    camada.setAttribute('aria-label', JOGOS[j][1]);
    foco();
  }
  function abrir(j){
    if (!camada){
      camada = h('div', { class: 'jogo', id: 'jogo', role: 'dialog', 'aria-modal': 'true' });
      document.body.append(camada);
    }
    camada.hidden = false;
    document.documentElement.classList.add('jogo-aberto');
    mostra(typeof j === 'string' ? j : atual || ultimo());
  }
  function fechar(){
    if (!camada || camada.hidden) return;
    try { dentro(atual)?.pausa?.(); } catch (e) {}
    camada.hidden = true;
    document.documentElement.classList.remove('jogo-aberto');
    document.getElementById('navPalavra')?.focus();
  }
  return { abrir, fechar, troca: j => { if (camada && !camada.hidden) mostra(j); } };
})();
window.CadernoPalavra = CadernoPalavra;
document.getElementById('navPalavra')?.addEventListener('click', () => CadernoPalavra.abrir());
addEventListener('keydown', e => { if (e.key === 'Escape' && document.documentElement.classList.contains('jogo-aberto')) CadernoPalavra.fechar(); });
