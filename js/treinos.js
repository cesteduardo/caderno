/* =====================================================================
   Treinos de calistenia: o detalhe do plano "Calistenia" (data/rotina.json,
   p-body), para ganhar massa a partir do começo. Força em três dias (ter, qui, sáb),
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

/* os treinos de força, para ganhar massa: pares (superséries) — faz o
   primeiro, descansa 60 a 90 s, faz o segundo, descansa 60 a 90 s; 4 voltas
   e passa ao par seguinte. Faixas de repetições com progressão dupla: todas
   as séries no topo da faixa → versão mais difícil ou mais peso na mochila. */
const TREINOS = {
  A: { nome: 'Treino A', foco: 'Barra, dips, pernas e abdômen', pares: [
    [
      { n: 'Barra fixa', d: '4×6–10', t: 'Pegada um pouco mais aberta que os ombros, palmas para a frente. Puxe o peito em direção à barra, ombros longe das orelhas; desça em 2 a 3 s até os braços estendidos.',
        f: 'Negativas: suba com um banco e desça em 5 s (4×4).', df: 'Passou de 4×10? Mochila com 2 a 3 kg e volte a 4×6.', v: 'barra fixa negativa iniciante' },
      { n: 'Dips', d: '4×6–12', t: 'Entre duas cadeiras firmes ou paralelas. Desça até o cotovelo a 90°, ombros baixos, tronco levemente inclinado; empurre até estender.',
        f: 'Pés apoiados à frente (mais peso nas pernas).', df: 'Pés no ar e, depois, mochila nas costas.', v: 'dips paralela iniciante técnica' },
    ],
    [
      { n: 'Agachamento búlgaro', d: '4×8–12 por perna', t: 'Peito do pé de trás num banco ou sofá; a perna da frente faz o trabalho. Desça em 2 a 3 s, joelho da frente acompanhando o pé, e suba firme.',
        f: 'Afundo parado, com o pé de trás no chão.', df: 'Mochila com livros ou garrafas, nas costas ou abraçada ao peito; aumente aos poucos.', v: 'agachamento búlgaro técnica' },
      { n: 'Remada australiana', d: '4×8–15', t: 'Deitado sob uma barra baixa ou mesa muito firme, corpo reto da cabeça aos calcanhares. Puxe o peito até a barra, escápulas juntas, segure 1 s.',
        f: 'Joelhos dobrados ou o corpo mais em pé.', df: 'Pés elevados num banco e, depois, mochila no peito.', v: 'remada australiana como fazer' },
    ],
    [
      { n: 'Flexão', d: '4×8–15', t: 'Mãos sob os ombros, corpo reto como uma prancha, cotovelos a uns 45° do tronco. Desça em 2 a 3 s, peito até perto do chão.',
        f: 'Flexão inclinada (mãos numa mesa ou bancada).', df: 'Pés elevados, depois mochila nas costas.', v: 'flexão de braço técnica correta' },
      { n: 'Elevação de joelhos na barra', d: '4×8–12', t: 'Pendurado na barra, ombros ativos, suba os joelhos até a altura do quadril sem balançar; desça devagar.',
        f: 'Deitado no chão: joelhos ao peito (4×12).', df: 'Pernas estendidas, até a altura do quadril.', v: 'hanging knee raise técnica' },
    ],
  ] },
  B: { nome: 'Treino B', foco: 'Remada, ombros, braços e pernas', pares: [
    [
      { n: 'Remada australiana', d: '4×8–15', t: 'Corpo reto, puxe o peito até a barra, segure 1 s em cima, desça em 2 a 3 s.',
        f: 'Joelhos dobrados ou o corpo mais em pé.', df: 'Pés elevados num banco e, depois, mochila no peito.', v: 'remada australiana como fazer' },
      { n: 'Pike push-up', d: '4×6–10', t: 'Quadril alto, corpo em V invertido, olhar entre as mãos. Desça a cabeça à frente das mãos e empurre: é o caminho da parada de mão.',
        f: 'Mãos num degrau ou banco.', df: 'Pés elevados num banco.', v: 'pike push up iniciante' },
    ],
    [
      { n: 'Agachamento rumo ao pistol', d: '4×6–10 por perna', t: 'Numa perna só, sente devagar num banco e levante sem impulso; a outra perna estendida à frente.',
        f: 'Banco mais alto ou segurando num batente.', df: 'Banco mais baixo, até o pistol completo; depois, mochila.', v: 'pistol squat progressão banco' },
      { n: 'Ponte de glúteo com uma perna', d: '4×10–15 por perna', t: 'Ombros num sofá ou banco, um pé no chão, a outra perna no ar. Suba o quadril apertando o glúteo, segure 1 s, sem arquear a lombar.',
        f: 'Ponte com os dois pés, deitado no chão.', df: 'Mochila apoiada sobre o quadril.', v: 'hip thrust unilateral sofá' },
    ],
    [
      { n: 'Barra supinada', d: '4×6–10', t: 'Palmas voltadas para você, mãos na largura dos ombros. Puxe até o queixo passar a barra; trabalha costas e bíceps.',
        f: 'Negativas de 5 s ou remada australiana supinada.', df: 'Mochila com 2 a 3 kg.', v: 'chin up iniciante progressão' },
      { n: 'Flexão fechada', d: '4×8–12', t: 'Mãos na largura dos ombros ou um pouco menos, cotovelos rentes ao corpo: o tríceps faz o trabalho.',
        f: 'Mãos numa mesa ou bancada.', df: 'Mãos em diamante ou pés elevados.', v: 'flexão fechada tríceps técnica' },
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
  ['Como fazer os pares', 'Faz o primeiro exercício, descansa 60 a 90 s, faz o segundo, descansa de novo. São 4 voltas por par; depois passa ao próximo.'],
  ['Quanto se esforçar', 'Termine cada série a 1 ou 2 repetições de não conseguir mais. Série confortável não faz crescer; série até a falha em toda volta só cansa.'],
  ['Quando progredir', 'Fez as 4 séries no topo da faixa (ex.: 4×12) com boa técnica? Na próxima vez, passe à versão mais difícil ou ponha 2 a 3 kg na mochila, e volte ao começo da faixa.'],
  ['Anote', 'Anote as repetições de cada série (nas Notas ou num papel). É o que diz quando subir de nível e mostra, mês a mês, se está crescendo.'],
  ['Técnica antes do número', 'Desça em 2 a 3 s, sem embalo. Dor nas articulações (não o cansaço do músculo): pare e use a versão mais fácil.'],
  ['Equipamento', 'Uma barra de porta (ou a de uma praça), duas cadeiras firmes para os dips, uma mesa ou barra baixa para a remada e uma mochila com livros ou garrafas para pôr peso.'],
  ['Para ganhar massa', 'Coma de 300 a 500 kcal acima do que gasta, com proteína em todas as refeições (de 1,6 a 2 g por kg: uns 90 a 110 g por dia). As caminhadas de 8 km gastam perto de 330 kcal: some um lanche com proteína todo dia. Pese-se 1 vez por semana; a meta é de 0,5 a 1 kg por mês. Um nutricionista ajusta ao seu caso.'],
  ['Recuperação', 'Durma de 7 a 9 horas. É no descanso que o músculo cresce; por isso há um dia de folga entre os treinos.'],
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
        h('p', { class: 'tr-lead', text: `${t.foco}. Uma hora: 5 minutos de aquecimento, três pares de exercícios (4 voltas cada) e, para fechar, os 10 minutos de mobilidade.` }),
        h('section', { class: 'tr-bloco' }, h('h3', { text: 'Aquecimento · 5 min' }), h('ol', { class: 'tr-lista' }, TREINO_AQUECIMENTO.map(x => exercicioEl(x)))),
        ...t.pares.map((par, i) => h('section', { class: 'tr-bloco' },
          h('h3', {}, `Par ${i + 1}`, h('span', { text: 'alterne os dois · 4 voltas · 60 a 90 s entre eles' })),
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
