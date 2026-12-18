/* =====================================================================
   Treinos de calistenia: o detalhe do plano "Calistenia" (data/rotina.json,
   p-body), para quem está começando. Força em três dias (ter, qui, sáb),
   alternando A e B; mobilidade de 10 min nos outros dias.
   Cada exercício: prescrição, uma frase de técnica, a versão mais fácil e
   a mais difícil (é assim que se progride) e uma busca em vídeo.
   Abre pela tarefa do Hoje (botão Treino) e pelo guia do plano.
   ===================================================================== */
'use strict';
/* yt(busca) vem de rotina.js: link de busca no YouTube */


const TREINO_AQUECIMENTO = [
  { n: 'Círculos de punho e de ombro', d: '1 min', t: 'Mãos entrelaçadas girando os punhos; depois braços estendidos, círculos pequenos que crescem.', v: 'aquecimento punho ombro calistenia' },
  { n: 'Gato-camelo', d: '8 lentos', t: 'De quatro apoios, arredonde as costas olhando o umbigo; depois afunde e olhe à frente.', v: 'gato camelo exercício mobilidade' },
  { n: 'Agachamento livre', d: '10', t: 'Pés na largura dos ombros, desce com o peito alto até onde a técnica deixar.', v: 'agachamento livre técnica iniciante' },
  { n: 'Flexão escapular', d: '10', t: 'Em posição de flexão, braços retos: só as escápulas se aproximam e se afastam.', v: 'scapular push up como fazer' },
  { n: '1 série leve do primeiro exercício', d: 'metade das repetições', t: 'Ensaia o movimento antes das séries que contam.' },
];

/* os treinos de força: pares (superséries) — faz o primeiro, descansa 60 s,
   faz o segundo, descansa 60 s; 3 voltas e passa ao par seguinte */
const TREINOS = {
  A: { nome: 'Treino A', foco: 'Barra, dips, pernas e core', pares: [
    [
      { n: 'Barra fixa', d: '3×5–8', t: 'Pegada um pouco mais aberta que os ombros, palmas para a frente. Puxe o peito em direção à barra, ombros longe das orelhas; desça até os braços estendidos.',
        f: 'Negativas: suba com um banco e desça em 5 s (3×4).', df: 'Pausa de 2 s no alto ou mais repetições.', v: 'barra fixa negativa iniciante' },
      { n: 'Dips com apoio', d: '3×5–8', t: 'Entre duas cadeiras firmes ou paralelas, pés apoiados à frente. Desça até o cotovelo a 90°, ombros baixos; empurre até estender.',
        f: 'Pés mais perto do corpo (mais peso nas pernas).', df: 'Pés no ar, nas paralelas.', v: 'dips paralela iniciante técnica' },
    ],
    [
      { n: 'Agachamento búlgaro', d: '3×8–12 por perna', t: 'Peito do pé de trás num banco ou sofá; a perna da frente faz o trabalho. Desça reto, joelho da frente acompanhando o pé.',
        f: 'Afundo parado, com o pé de trás no chão.', df: 'Segurar uma mochila com livros.', v: 'agachamento búlgaro técnica' },
      { n: 'Remada australiana', d: '3×8–12', t: 'Deitado sob uma barra baixa ou mesa muito firme, corpo reto da cabeça aos calcanhares. Puxe o peito até a barra, escápulas juntas.',
        f: 'Joelhos dobrados ou o corpo mais em pé.', df: 'Pés elevados num banco.', v: 'remada australiana como fazer' },
    ],
    [
      { n: 'Flexão', d: '3×8–12', t: 'Mãos sob os ombros, corpo reto como uma prancha, cotovelos a uns 45° do tronco. Peito até perto do chão.',
        f: 'Flexão inclinada (mãos numa mesa ou bancada).', df: 'Pés elevados ou descida em 3 s.', v: 'flexão de braço técnica correta' },
      { n: 'Hollow hold', d: '3×20 s', t: 'Deitado de costas, lombar colada no chão, braços e pernas estendidos um pouco acima do chão. Respire curto e segure.',
        f: 'Joelhos dobrados (tuck hollow).', df: 'Mais tempo, até 45 s.', v: 'hollow body hold iniciante' },
    ],
  ] },
  B: { nome: 'Treino B', foco: 'Remada, ombros, pernas e core', pares: [
    [
      { n: 'Remada australiana', d: '3×8–12', t: 'Corpo reto, puxe o peito até a barra, segure 1 s em cima, desça controlando.',
        f: 'Joelhos dobrados ou o corpo mais em pé.', df: 'Pés elevados num banco.', v: 'remada australiana como fazer' },
      { n: 'Pike push-up', d: '3×5–8', t: 'Quadril alto, corpo em V invertido, olhar entre as mãos. Desça a cabeça à frente das mãos e empurre: é o caminho da parada de mão.',
        f: 'Mãos num degrau ou banco.', df: 'Pés elevados num banco.', v: 'pike push up iniciante' },
    ],
    [
      { n: 'Agachamento rumo ao pistol', d: '3×10 por perna', t: 'Numa perna só, sente devagar num banco alto e levante sem impulso; a outra perna estendida à frente.',
        f: 'Banco mais alto ou segurando num batente.', df: 'Banco mais baixo, até o pistol completo.', v: 'pistol squat progressão banco' },
      { n: 'Ponte de glúteo com uma perna', d: '3×10 por perna', t: 'Deitado, um pé no chão perto do glúteo, a outra perna no ar. Suba o quadril apertando o glúteo, sem arquear a lombar.',
        f: 'Ponte com os dois pés.', df: 'Pé de apoio num banco.', v: 'ponte de glúteo unilateral' },
    ],
    [
      { n: 'Flexão inclinada', d: '3×8–12', t: 'Mãos numa mesa ou bancada firme, corpo reto, peito até a borda. Para volume com técnica limpa.',
        f: 'Superfície mais alta.', df: 'Superfície mais baixa, até o chão.', v: 'flexão inclinada técnica' },
      { n: 'Prancha lateral', d: '3×30 s por lado', t: 'Cotovelo sob o ombro, corpo em linha reta, quadril alto. Não deixe o quadril cair.',
        f: 'Joelhos no chão.', df: 'Perna de cima elevada.', v: 'prancha lateral como fazer' },
    ],
  ] },
};

const TREINO_MOBILIDADE = [
  { n: 'Punhos em quatro apoios', d: '45 s', t: 'Mãos no chão, dedos para a frente; balance o corpo para a frente e para trás, depois com os dedos para trás.', v: 'mobilidade de punho calistenia' },
  { n: 'Gato-camelo', d: '8 lentos', t: 'Arredonde e afunde a coluna, vértebra por vértebra.', v: 'gato camelo exercício mobilidade' },
  { n: 'Agulha (rotação torácica)', d: '6 por lado', t: 'De quatro apoios, passe um braço por baixo do corpo e depois abra-o para o teto, seguindo a mão com o olhar.', v: 'thread the needle rotação torácica' },
  { n: 'Afundo longo', d: '30 s por lado', t: 'Joelho de trás no chão, empurre o quadril à frente até sentir a frente do quadril alongar; tronco alto.', v: 'alongamento flexor do quadril afundo' },
  { n: 'Agachamento profundo', d: '60 s', t: 'Desça o mais fundo que conseguir com os calcanhares no chão; segure num batente se precisar e balance devagar.', v: 'deep squat hold mobilidade' },
  { n: 'Deslizamento na parede', d: '10', t: 'Costas e braços colados na parede, em "W"; deslize os braços para cima sem descolar.', v: 'wall slide ombro exercício' },
  { n: 'Tornozelo: joelho à parede', d: '10 por lado', t: 'Pé a um palmo da parede, leve o joelho até ela sem tirar o calcanhar do chão.', v: 'mobilidade de tornozelo joelho na parede' },
  { n: 'Pendurar na barra', d: '30 s', t: 'Se tiver barra: braços estendidos, corpo solto, ombros ativos. Descomprime e fortalece a pegada.', v: 'dead hang barra fixa benefícios' },
];

const TREINO_REGRAS = [
  ['Como fazer os pares', 'Faz o primeiro exercício, descansa 60 s, faz o segundo, descansa 60 s. Repete 3 vezes e passa ao próximo par.'],
  ['Quando progredir', 'Fez todas as séries no topo da faixa (ex.: 3×12) com boa técnica? Na próxima vez, passe para a versão mais difícil e volte ao começo da faixa.'],
  ['Técnica antes do número', 'Pare 1 ou 2 repetições antes de não conseguir mais. Dor nas articulações (não o cansaço do músculo): pare e use a versão mais fácil.'],
  ['Equipamento', 'Uma barra de porta (ou a de uma praça), duas cadeiras firmes para os dips e uma mesa ou barra baixa e firme para a remada.'],
  ['Para ganhar massa', 'Coma um pouco além do que gasta, com proteína em todas as refeições (como orientação geral, perto de 1,6 g por kg: uns 90 g por dia). Um nutricionista ajusta ao seu caso.'],
  ['Recuperação', 'Durma de 7 a 9 horas. É no descanso que a força cresce; por isso há um dia de folga entre os treinos.'],
];

/* qual treino toca no dia: A e B se alternam (semana par: A, B, A;
   semana ímpar: B, A, B), contando pela semana desde 2026 */
function treinoDoDia(k = todayKey()){
  const d = fromKey(k), wd = d.getDay();
  const sem = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2025, 11, 29)) / (7 * 864e5));
  const ordem = { 2: 0, 4: 1, 6: 2 }[wd];
  if (ordem == null) return 'mob';
  return (ordem + sem) % 2 === 0 ? 'A' : 'B';
}

/* a ficha de um exercício */
function exercicioEl(x, i){
  return h('li', { class: 'tr-ex' },
    h('div', { class: 'tr-ex-cab' }, i != null ? h('span', { class: 'tr-n', text: String(i) }) : null, h('b', { text: x.n }), h('span', { class: 'tr-dose', text: x.d })),
    x.t ? h('p', { class: 'tr-tec', text: x.t }) : null,
    x.f || x.df ? h('p', { class: 'tr-var' },
      x.f ? h('span', {}, h('i', { text: 'Mais fácil' }), ' ' + x.f) : null,
      x.df ? h('span', {}, h('i', { text: 'Mais difícil' }), ' ' + x.df) : null) : null,
    x.v ? h('a', { class: 'tr-video', href: yt(x.v), target: '_blank', rel: 'noopener', text: 'Ver como fazer ↗' }) : null);
}

function abrirTreino(qual){
  let aba = qual || treinoDoDia(viewDay || todayKey());
  const hoje = treinoDoDia(viewDay || todayKey());
  const corpo = h('div', { class: 'treino' });
  const pinta = () => {
    const abas = h('div', { class: 'seg tr-abas', role: 'tablist' }, [['A', 'Treino A'], ['B', 'Treino B'], ['mob', 'Mobilidade'], ['regras', 'Como treinar']].map(([k, l]) =>
      h('button', { type: 'button', role: 'tab', class: k === aba ? 'on' : '', 'aria-selected': String(k === aba), onclick: () => { aba = k; pinta(); } },
        l, k === hoje ? h('span', { class: 'tr-hoje', text: 'hoje' }) : null)));
    let conteudo;
    if (aba === 'A' || aba === 'B'){
      const t = TREINOS[aba];
      conteudo = h('div', {},
        h('p', { class: 'tr-lead', text: `${t.foco}. Uma hora: 5 minutos de aquecimento, três pares de exercícios (3 voltas cada) e, para fechar, os 10 minutos de mobilidade.` }),
        h('section', { class: 'tr-bloco' }, h('h3', { text: 'Aquecimento · 5 min' }), h('ol', { class: 'tr-lista' }, TREINO_AQUECIMENTO.map(x => exercicioEl(x)))),
        ...t.pares.map((par, i) => h('section', { class: 'tr-bloco' },
          h('h3', {}, `Par ${i + 1}`, h('span', { text: 'alterne os dois · 3 voltas · 60 s entre eles' })),
          h('ol', { class: 'tr-lista' }, par.map((x, j) => exercicioEl(x, j + 1))))),
        h('section', { class: 'tr-bloco' }, h('h3', {}, 'Para fechar', h('span', { text: 'mobilidade · 10 min' })),
          h('ol', { class: 'tr-lista' }, TREINO_MOBILIDADE.map((x, i) => exercicioEl(x, i + 1)))));
    } else if (aba === 'mob'){
      conteudo = h('div', {},
        h('p', { class: 'tr-lead', text: 'Dez minutos, na ordem, sem pressa: um exercício emenda no outro. Sozinha nos dias sem treino de força e, nos outros, no fim do treino.' }),
        h('section', { class: 'tr-bloco' }, h('ol', { class: 'tr-lista' }, TREINO_MOBILIDADE.map((x, i) => exercicioEl(x, i + 1)))));
    } else {
      conteudo = h('div', {}, h('dl', { class: 'tr-regras' }, TREINO_REGRAS.map(([a, b]) => h('div', {}, h('dt', { text: a }), h('dd', { text: b })))),
        h('p', { class: 'tr-aviso', text: 'Orientação geral para iniciantes, não substitui um profissional. Se tiver alguma lesão ou condição de saúde, converse antes com um médico ou educador físico.' }));
    }
    corpo.replaceChildren(abas, conteudo);
  };
  pinta();
  modal('Calistenia', corpo, [{ label: 'Fechar' }], { wide: true });
}
