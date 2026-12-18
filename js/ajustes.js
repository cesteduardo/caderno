/* =====================================================================
   Ajustes pessoais da rotina
   ---------------------------------------------------------------------
   O Caderno é pessoal desde 27/11/2026 (ver README): mudanças que o dono
   pede na rotina podem vir no código. Cada ajuste roda UMA vez, no
   primeiro aparelho que abrir o app depois dele, e fica marcado em
   state.ajustes; a sincronização leva o resultado ao Gist e aos outros
   aparelhos, que veem a marca e não repetem.

   Quando roda: com sincronização ligada, logo depois de o estado do Gist
   ser mesclado (para não passar por cima de uma edição feita no outro
   aparelho); sem sincronização, ao abrir. Com a rotina vazia não roda.

   As tarefas são achadas pelo nome aproximado (o dono pode ter escrito
   "Rezar o terço" ou "Terço"): a que existe mantém o nome e ganha a
   duração, os dias e o horário pedidos; a que falta é criada.
   ===================================================================== */
'use strict';

const AJ_TODOS = [0, 1, 2, 3, 4, 5, 6], AJ_UTEIS = [1, 2, 3, 4, 5];

/* 27/11/2026: a manhã andou 30 minutos e entrou o Trabalho (pedido do dono) */
function ajusteManha20261127(s){
  let lista = s.perfil && Array.isArray(s.perfil.areas) && s.perfil.areas.length ? s.perfil.areas : null;
  /* Trabalho numa área própria: as 55 h por semana não entram na conta dos estudos */
  if (!(lista || AREAS_PADRAO).some(a => a.id === 'trabalho')){
    if (!lista){ s.perfil = { ...(s.perfil || {}), areas: JSON.parse(JSON.stringify(AREAS_PADRAO)) }; lista = s.perfil.areas; }
    lista.push({ id: 'trabalho', name: 'Trabalho', color: '#6b7280' });
    s.perfil.t = Date.now();
  }
  lista = lista || AREAS_PADRAO;
  const area = (...ids) => ids.find(id => lista.some(a => a.id === id)) || lista[0].id;
  const BLOCOS = [
    { re: /ter[çc]o/i,             nome: 'Terço',                     at: '05:40', min: 25,  dias: AJ_TODOS, area: () => area('fe', 'oracao', 'saude') },
    { re: /b[íi]blia/i,            nome: 'Bíblia',                    at: '06:05', min: 25,  dias: AJ_TODOS, area: () => area('fe', 'oracao', 'leit') },
    { re: /literatura/i,           nome: 'Literatura',                at: '06:30', min: 25,  dias: AJ_TODOS, area: () => area('leit', 'esc') },
    { re: /espresso|expresso/i,    nome: 'Espresso e música',         at: '06:55', min: 15,  dias: AJ_TODOS, area: () => area('musica', 'saude') },
    { re: /efe?sc/i,               nome: 'Aula do EFSC',              at: '07:10', min: 60,  dias: AJ_TODOS, area: () => area('esc', 'estudo') },
    { re: /^\s*escrever\b/i,       nome: 'Escrever',                  at: '08:10', min: 15,  dias: AJ_TODOS, area: () => area('esc') },
    { re: /preparar.*sair/i,       nome: 'Preparar para sair',        at: '09:55', min: 5,   dias: AJ_UTEIS, area: () => 'trabalho' },
    { re: /caminhada/i,            nome: 'Caminhada para o trabalho', at: '10:00', min: 21,  dias: AJ_UTEIS, area: () => 'trabalho' },
    { re: /^\s*trabalho\b/i,       nome: 'Trabalho',                  at: '10:30', min: 660, dias: AJ_UTEIS, area: () => 'trabalho' },
  ];
  s.routine = s.routine.filter(t => !/html/i.test(t.name || ''));   // "Estudar HTML" saiu
  const usadas = new Set();
  for (const b of BLOCOS){
    const t = s.routine.find(x => !usadas.has(x) && b.re.test(x.name || ''));
    if (t){ t.min = b.min; t.at = b.at; if (!t.required) t.days = [...b.dias]; usadas.add(t); }
    else { const n = { id: uid(), area: b.area(), name: b.nome, min: b.min, days: [...b.dias], at: b.at, notes: {} }; s.routine.push(n); usadas.add(n); }
  }
}

/* 04/12/2026: a rotina, os planos e o perfil do dono vivem no repositório,
   em data/rotina.json (o export do Caderno do site, com o plano de
   programação refeito sobre o currículo Full Stack do freeCodeCamp).
   Num Caderno vazio, entra tudo, e o ajuste de 27/11 roda depois, por
   cima. Num que já tem rotina, nada do que existe é trocado: só o plano
   Programador Web passa para a versão do freeCodeCamp, se nenhuma etapa
   dele foi marcada, e o perfil entra se faltar. Roda uma vez (state.semente). */
const SEMENTE = '2026-12-04';
let ROTINA_DADOS = null;
async function carregarRotina(){
  if (ROTINA_DADOS) return ROTINA_DADOS;
  try {
    const r = await fetch('data/rotina.json', { cache: 'no-cache' });
    if (r.ok) ROTINA_DADOS = await r.json();
  } catch (e) { /* sem rede e sem cache: tenta na próxima abertura */ }
  return ROTINA_DADOS;
}
function semearRotina(s){
  const d = ROTINA_DADOS;
  if (!s || !d || s.semente === d.semente) return false;
  const copia = o => JSON.parse(JSON.stringify(o));
  if (!(s.routine || []).length && !(s.plans || []).length){
    s.routine = copia(d.routine); s.plans = copia(d.plans);
    if (d.inicio) s.inicio = d.inicio;
  } else {
    const novo = d.plans.find(p => p.id === 'p-web');
    const i = (s.plans || []).findIndex(p => p.id === 'p-web' || (p.area === 'web' && /program/i.test(p.name || '')));
    const velho = i >= 0 ? s.plans[i] : null;
    const marcadas = velho ? (velho.phases || []).some(ph => (ph.steps || []).some(st => st.done)) : false;
    if (novo && velho && velho.fcc !== novo.fcc && !marcadas) s.plans[i] = { ...copia(novo), id: velho.id, status: velho.status || novo.status };
  }
  if (!s.perfil && d.perfil) s.perfil = copia(d.perfil);
  s.semente = d.semente;
  s.configAt = Date.now();
  if (typeof ensureRequired === 'function') ensureRequired(s);
  return true;
}

/* 06/12/2026: a rotina passa a ser exatamente esta, mais o Trabalho (pedido
   do dono). Saem os blocos da manhã de 27/11 (Bíblia, Literatura, Espresso,
   Escrever, saída e caminhada) e tudo o que não está na lista. Cada tarefa
   que já existe (pelo id, ou pelo nome com os mesmos dias) mantém id, notas e
   horário, para o histórico continuar; a que falta é criada. O Trabalho fica
   como está (10h30, 11 h, segunda a sexta), ou é criado assim. */
const ROTINA_20261206 = [
  ['terco', 'fe',     'Rezar o terço',              25, AJ_TODOS, { required: true, when: 'manha', at: '05:40' }],
  ['r1',    'esc',    'Escrita literária',          40, [1],       { when: 'manha' }],
  ['r2',    'body',   'Calistenia · força',         45, [2, 4, 6], { when: 'manha' }],
  ['r3',    'esc',    'Aula da EFESC',              40, [3, 5],    { when: 'manha' }],
  ['r4',    'body',   'Mobilidade',                 10, [1, 3, 5, 0], { when: 'manha' }],
  ['r5',    'web',    'Programação · freeCodeCamp', 45, [1, 3],    { when: 'noite' }],
  ['r6',    'esc',    'Escrita literária',          40, [2, 4],    { when: 'noite' }],
  ['r7',    'en',     'Inglês · Claude',            15, [2, 4],    { when: 'noite' }],
  ['r8',    'web',    'Programação · sessão longa', 90, [6],       {}],
  ['r9',    'design', 'Estudo de design',           45, [6],       {}],
  ['r10',   'en',     'Inglês · Claude',            20, [6],       {}],
  ['r11',   'es',     'Espanhol · Claude',          20, [6],       {}],
  ['r12',   'esc',    'Leitura de um conto',        30, [0],       {}],
];
function ajusteRotina20261206(s){
  const lista = s.perfil && Array.isArray(s.perfil.areas) && s.perfil.areas.length ? s.perfil.areas : AREAS_PADRAO;
  if (!lista.some(a => a.id === 'trabalho')){
    if (!(s.perfil && Array.isArray(s.perfil.areas) && s.perfil.areas.length)) s.perfil = { ...(s.perfil || {}), areas: JSON.parse(JSON.stringify(AREAS_PADRAO)) };
    s.perfil.areas.push({ id: 'trabalho', name: 'Trabalho', color: '#6b7280' });
    s.perfil.t = Date.now();
  }
  const temArea = id => (s.perfil && s.perfil.areas || AREAS_PADRAO).some(a => a.id === id);
  const mesmosDias = (a, b) => Array.isArray(a) && a.length === b.length && b.every(d => a.includes(d));
  const norm = x => (x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const velhas = s.routine.slice(), usadas = new Set(), nova = [];
  for (const [id, area, nome, min, dias, extra] of ROTINA_20261206){
    let t = velhas.find(x => !usadas.has(x) && x.id === id)
         || velhas.find(x => !usadas.has(x) && norm(x.name) === norm(nome) && mesmosDias(x.days, dias))
         || (id === 'terco' && velhas.find(x => !usadas.has(x) && /ter[çc]o/i.test(x.name || '')));
    if (t){
      usadas.add(t);
      t = { ...t, name: nome, min, days: [...dias] };
      if (temArea(area)) t.area = area;
      for (const k of ['required', 'when']) if (extra[k] !== undefined) t[k] = extra[k];
      if (extra.at && !t.at) t.at = extra.at;
    } else {
      t = { id: velhas.some(x => x.id === id) ? uid() : id, area: temArea(area) ? area : lista[0].id, name: nome, min, days: [...dias], notes: {}, ...extra };
    }
    nova.push(t);
  }
  let trab = velhas.find(x => !usadas.has(x) && (x.area === 'trabalho' && /^\s*trabalho\b/i.test(x.name || '')))
          || velhas.find(x => !usadas.has(x) && /^\s*trabalho\b/i.test(x.name || ''));
  if (!trab) trab = { id: uid(), area: 'trabalho', name: 'Trabalho', min: 660, days: [...AJ_UTEIS], at: '10:30', notes: {} };
  nova.push(trab);
  s.routine = nova;
}

/* 06/12/2026, à tarde: tudo com horário (pedido do dono). Acorda às 5h30 e
   só sai de casa às 10h, para o Trabalho das 10h30 às 21h30; por isso os
   blocos que eram da noite vieram para a manhã. Cada tarefa tem um horário
   só, que vale em todos os dias dela:
     05:40 Terço (todo dia)
     06:05 Mobilidade (seg, qua, sex, dom) · Calistenia (ter, qui, sáb)
     07:00 Escrita (seg) · Escrita (ter, qui) · Aula da EFESC (qua, sex)
           · Sessão longa de programação (sáb) · Leitura de um conto (dom)
     08:00 freeCodeCamp (seg, qua) · Inglês (ter, qui)
     08:45 Estudo de design (sáb) · 09:30 Inglês (sáb) · 09:50 Espanhol (sáb)
     10:30 Trabalho (seg a sex) */
const HORARIOS_20261206 = [
  ['terco', /ter[çc]o/i,              null,         '05:40'],
  ['r4',    /mobilidade/i,            [0, 1, 3, 5], '06:05'],
  ['r2',    /calistenia/i,            [2, 4, 6],    '06:05'],
  ['r1',    /escrita/i,               [1],          '07:00'],
  ['r6',    /escrita/i,               [2, 4],       '07:00'],
  ['r3',    /efe?sc/i,                [3, 5],       '07:00'],
  ['r8',    /sess[ãa]o longa/i,       [6],          '07:00'],
  ['r12',   /conto/i,                 [0],          '07:00'],
  ['r5',    /freecodecamp/i,          [1, 3],       '08:00'],
  ['r7',    /ingl[êe]s/i,             [2, 4],       '08:00'],
  ['r9',    /design/i,                [6],          '08:45'],
  ['r10',   /ingl[êe]s/i,             [6],          '09:30'],
  ['r11',   /espanhol/i,              [6],          '09:50'],
];
function ajusteHorarios20261206(s){
  const mesmosDias = (a, b) => Array.isArray(a) && a.length === b.length && b.every(d => a.includes(d));
  const usadas = new Set();
  for (const [id, re, dias, at] of HORARIOS_20261206){
    const t = s.routine.find(x => !usadas.has(x) && x.id === id && re.test(x.name || ''))
           || s.routine.find(x => !usadas.has(x) && re.test(x.name || '') && (!dias || mesmosDias(x.days, dias)));
    if (!t) continue;
    usadas.add(t);
    t.at = at;
    if (t.area !== 'trabalho') t.when = 'manha';
  }
  const trab = s.routine.find(x => /^\s*trabalho\b/i.test(x.name || ''));
  if (trab && !trab.at) trab.at = '10:30';
}

/* 14/12/2026: os planos do Caderno do site (grbrands.com.br/caderno, em
   data/rotina.json) passam a valer também num Caderno que já tinha rotina
   (pedido do dono). Cada plano do site entra inteiro (nome, meta, status,
   fases, guia); o que já existia na mesma área é substituído, mas as etapas
   marcadas continuam marcadas (achadas pelo id ou pelo texto). Planos de
   outras áreas, que o site não tem, ficam. As áreas que faltarem entram. */
function ajustePlanos20261214(s){
  const d = ROTINA_DADOS;
  if (!d || !Array.isArray(d.plans)) throw new Error('data/rotina.json ainda não carregou');
  const copia = o => JSON.parse(JSON.stringify(o));
  const norm = x => (x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  if (d.perfil && Array.isArray(d.perfil.areas)){
    if (!(s.perfil && Array.isArray(s.perfil.areas) && s.perfil.areas.length)) s.perfil = { ...(s.perfil || {}), areas: copia(AREAS_PADRAO) };
    for (const a of d.perfil.areas) if (!s.perfil.areas.some(x => x.id === a.id)) s.perfil.areas.push(copia(a));
    s.perfil.t = Date.now();
  }
  s.plans = Array.isArray(s.plans) ? s.plans : [];
  for (const novo of d.plans){
    const i = s.plans.findIndex(p => p.id === novo.id || p.area === novo.area);
    const velho = i >= 0 ? s.plans[i] : null;
    const p = copia(novo);
    if (velho){
      const feitas = new Map();
      for (const ph of velho.phases || []) for (const st of ph.steps || []) if (st.done){ feitas.set(st.id, st); feitas.set(norm(st.text), st); }
      for (const ph of p.phases || []) for (const st of ph.steps || []){
        const v = feitas.get(st.id) || feitas.get(norm(st.text));
        if (v) Object.assign(st, { ...v, id: st.id, text: st.text });
      }
      p.id = velho.id;
      s.plans[i] = p;
    } else s.plans.push(p);
  }
}

/* 15/12/2026: idiomas pelo Claude, não mais pelo Busuu. Troca os nomes nas
   tarefas (as da rotina e as guardadas de planos pausados), nas etapas dos
   planos, nas tarefas sugeridas, no recurso e no conselho de idiomas. Horários,
   dias e etapas já feitas ficam como estão. */
const IDIOMAS_TROCAS = [['Teste de nível no Busuu', 'Teste de nível com o Claude'], ['Unidades iniciais no Busuu', 'Primeiras aulas com o Claude'], [' · Busuu', ' · Claude']];
function ajusteIdiomasClaude20261215(s){
  let mudou = false;
  const troca = t => { if (typeof t !== 'string' || !t.includes('Busuu')) return t; let n = t; for (const [a, b] of IDIOMAS_TROCAS) n = n.split(a).join(b); n = n.split('Busuu').join('Claude'); mudou = true; return n; };
  for (const t of s.routine || []) t.name = troca(t.name);
  for (const lista of Object.values(s.parked || {})) for (const t of lista || []) t.name = troca(t.name);
  for (const p of s.plans || []) for (const f of p.phases || []) for (const st of f.steps || []) st.text = troca(st.text);
  const pf = s.perfil;
  if (pf){
    for (const sug of Object.values(pf.sugeridas || {})) if (sug) sug.name = troca(sug.name);
    (pf.recursos || []).forEach((r, i) => { if (r && r.name === 'Busuu'){ pf.recursos[i] = { ...r, name: 'Claude', url: 'https://claude.ai/', desc: 'Inglês, chinês e espanhol: conversa no seu nível, corrige o que você escreve e fala e explica a gramática quando ela aparece.' }; mudou = true; } });
    if (pf.conselho && /Busuu/.test(JSON.stringify(pf.conselho))){
      pf.conselho = { ...pf.conselho, titulo: 'Claude como professor, Duolingo como hábito.',
        itens: (pf.conselho.itens || []).map(x => /Busuu/.test(x) ? '<b>Claude</b> é o professor: conversa no seu nível, do A1 ao B2, corrige o que você escreve e fala, explica a gramática quando ela aparece e monta exercícios a partir do que você está lendo.' : x) };
      mudou = true;
    }
    if (mudou) pf.t = Date.now();
  }
  return mudou;
}

/* 15/12/2026: Linux na rotina, para virar power user no Fedora (pedido do
   dono). O plano novo (data/rotina.json, p-linux: sete fases rumo ao RHCSA)
   substitui o antigo, com as etapas feitas mantidas; entram "Linux · terminal"
   (ter e qui, 30 min, 8h20) e "Linux · laboratório" (sex, 45 min, 8h), cada uma
   no primeiro horário livre a partir do preferido e antes das 9h55 (se não
   houver, não entra); e os recursos que faltarem. */
function ajusteLinux20261215(s){
  const d = ROTINA_DADOS;
  if (!d || !Array.isArray(d.plans)) throw new Error('data/rotina.json ainda não carregou');
  const copia = o => JSON.parse(JSON.stringify(o));
  const norm = x => (x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  s.perfil = s.perfil || {};
  if (Array.isArray(s.perfil.areas) && !s.perfil.areas.some(a => a.id === 'linux')){
    const a = (d.perfil && d.perfil.areas || []).find(x => x.id === 'linux'); if (a) s.perfil.areas.push(copia(a));
  }
  /* 1. o plano */
  const plano = d.plans.find(p => p.id === 'p-linux');
  if (plano){
    const i = (s.plans || []).findIndex(p => p.id === 'p-linux' || p.area === 'linux'), velho = i >= 0 ? s.plans[i] : null;
    const feitas = new Set();
    for (const f of (velho && velho.phases) || []) for (const st of f.steps || []) if (st.done) feitas.add(norm(st.text));
    const p = copia(plano);
    for (const f of p.phases) for (const st of f.steps) if (feitas.has(norm(st.text))) st.done = true;
    if (velho){ p.id = velho.id; if (velho.status && velho.status !== 'pausado') p.status = velho.status; s.plans[i] = p; }
    else (s.plans ||= []).push(p);
  }
  /* 2. as tarefas, no primeiro horário livre */
  const paraMin_ = t => { const m = /^(\d{1,2}):(\d{2})$/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
  const hhmm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const livre = (dias, pref, min, limite = 9 * 60 + 55) => {
    const ocupado = s.routine.filter(t => paraMin_(t.at) != null && (t.days || []).some(x => dias.includes(x))).map(t => [paraMin_(t.at), paraMin_(t.at) + t.min]);
    let ini = pref;
    for (let volta = 0; volta < 20; volta++){
      const choque = ocupado.find(([a, b]) => ini < b && ini + min > a);
      if (!choque) break;
      ini = Math.ceil((choque[1] + 5) / 5) * 5;
    }
    return ini + min <= limite ? hhmm(ini) : null;
  };
  if (!s.routine.some(t => t.area === 'linux')){
    const pref = { 'linux-t': 8 * 60 + 20, 'linux-lab': 8 * 60 };
    for (const t of d.routine.filter(x => x.area === 'linux')){
      const at = livre(t.days, pref[t.id] || 8 * 60, t.min);
      if (at) s.routine.push({ ...copia(t), id: s.routine.some(x => x.id === t.id) ? uid() : t.id, at });
    }
  }
  /* 3. recursos e sugerida */
  const rs = (d.perfil && d.perfil.recursos || []).filter(r => r.area === 'linux');
  s.perfil.recursos = Array.isArray(s.perfil.recursos) ? s.perfil.recursos : [];
  for (const r of rs) if (!s.perfil.recursos.some(x => norm(x.name) === norm(r.name))) s.perfil.recursos.push(copia(r));
  if (d.perfil && d.perfil.sugeridas && d.perfil.sugeridas.linux) s.perfil.sugeridas = { ...(s.perfil.sugeridas || {}), linux: copia(d.perfil.sugeridas.linux) };
  s.perfil.t = Date.now();
}

/* 18/12/2026: acordar às 6h30 e sair às 10h em ponto (pedido do dono).
   A aula da EFESC passa a 1 h, a escrita vira diária (30 min, um bloco só) e
   volta o espresso com música clássica, logo depois do terço. A manhã dos
   dias úteis fecha às 9h35, com 25 min para se arrumar e sair:
     06:30 acordar · 06:35 Terço · 07:00 Espresso e música · 07:15 Escrita
     07:45 Mobilidade (seg, qua, sex, dom) · Calistenia (ter, qui, sáb)
     seg  08:00 freeCodeCamp (60) · 09:05 Linux · laboratório (30)
     ter/qui 08:35 Inglês (15) · 08:55 Linux · terminal (30)
     qua  08:00 EFESC (60) · 09:05 freeCodeCamp (30)
     sex  08:00 EFESC (60) · 09:05 Linux · laboratório (30)
     sáb  08:40 Sessão longa (90) · 10:20 Design (45) · 11:10 Inglês · 11:35 Espanhol
     dom  08:00 Leitura de um conto
   Cada tarefa é achada pelo id ou pelo nome (e dias); a que falta é criada.
   A escrita de ter/qui some: a de segunda passa a valer todos os dias. */
const MANHA_20261218 = [
  // id, nome procurado, nome novo (só para criar), área, min, dias, horário
  ['terco',     /ter[çc]o/i,          'Rezar o terço',              'fe',     25, AJ_TODOS,     '06:35'],
  ['espresso',  /espresso|expresso/i, 'Espresso e música',          'musica', 15, AJ_TODOS,     '07:00'],
  ['r1',        /escrita/i,           'Escrita literária',          'esc',    30, AJ_TODOS,     '07:15'],
  ['r4',        /mobilidade/i,        'Mobilidade',                 'body',   10, [1, 3, 5, 0], '07:45'],
  ['r2',        /calistenia/i,        'Calistenia · força',         'body',   45, [2, 4, 6],    '07:45'],
  ['r3',        /efe?sc/i,            'Aula da EFESC',              'esc',    60, [3, 5],       '08:00'],
  ['r5',        /freecodecamp/i,      'Programação · freeCodeCamp', 'web',    60, [1],          '08:00'],
  ['r5q',       /freecodecamp/i,      'Programação · freeCodeCamp', 'web',    30, [3],          '09:05'],
  ['linux-lab', /laborat/i,           'Linux · laboratório',        'linux',  30, [1, 5],       '09:05'],
  ['r7',        /ingl[êe]s/i,         'Inglês · Claude',            'en',     15, [2, 4],       '08:35'],
  ['linux-t',   /terminal/i,          'Linux · terminal',           'linux',  30, [2, 4],       '08:55'],
  ['r8',        /sess[ãa]o longa/i,   'Programação · sessão longa', 'web',    90, [6],          '08:40'],
  ['r9',        /design/i,            'Estudo de design',           'design', 45, [6],          '10:20'],
  ['r10',       /ingl[êe]s/i,         'Inglês · Claude',            'en',     20, [6],          '11:10'],
  ['r11',       /espanhol/i,          'Espanhol · Claude',          'es',     20, [6],          '11:35'],
  ['r12',       /conto/i,             'Leitura de um conto',        'esc',    30, [0],          '08:00'],
];
/* Aplica uma manhã inteira: cada linha [id, nome procurado, nome novo, área,
   min, dias, horário, quando?] acha a tarefa pelo id ou pelo nome (e dias) e
   lhe dá duração, dias e horário; a que falta é criada. As tarefas cujo nome
   bate com `sai` e que não estão na lista saem da rotina. */
function aplicaManha(s, lista, sai, texto, textosVelhos){
  s.perfil = s.perfil || {};
  if (!(Array.isArray(s.perfil.areas) && s.perfil.areas.length)) s.perfil.areas = JSON.parse(JSON.stringify(AREAS_PADRAO));
  if (!s.perfil.areas.some(a => a.id === 'musica')) s.perfil.areas.push({ id: 'musica', name: 'Música', color: '#de4040' });
  const temArea = id => s.perfil.areas.some(a => a.id === id);
  const mesmosDias = (a, b) => Array.isArray(a) && a.length === b.length && b.every(d => a.includes(d));
  const cruza = (a, b) => Array.isArray(a) && a.some(d => b.includes(d));
  const usadas = new Set();
  for (const [id, re, nome, area, min, dias, at, when = 'manha'] of lista){
    const livre = x => !usadas.has(x) && re.test(x.name || '');
    let t = s.routine.find(x => livre(x) && x.id === id)
         || s.routine.find(x => livre(x) && mesmosDias(x.days, dias))
         || s.routine.find(x => livre(x) && cruza(x.days, dias));
    if (!t){
      t = { id: s.routine.some(x => x.id === id) ? uid() : id, area: temArea(area) ? area : s.perfil.areas[0].id, name: nome, notes: {} };
      s.routine.push(t);
    }
    usadas.add(t);
    Object.assign(t, { min, days: [...dias], at, when });
  }
  s.routine = s.routine.filter(t => usadas.has(t) || !sai.some(re => re.test(t.name || '')));
  const trab = s.routine.find(x => /^\s*trabalho\b/i.test(x.name || ''));
  if (trab && !trab.at) trab.at = '10:30';
  if (!s.perfil.textoSemana || textosVelhos.some(v => typeof v === 'string' ? s.perfil.textoSemana === v : v.test(s.perfil.textoSemana))) s.perfil.textoSemana = texto;
  s.perfil.t = Date.now();
}
function ajusteManha20261218(s){
  /* a escrita de ter/qui virou a diária; outras tarefas de escrita literária sem uso saem */
  aplicaManha(s, MANHA_20261218, [/escrita liter/i], TEXTO_SEMANA_20261218, [/8h às 18h|entre 5h/]);
}
const TEXTO_SEMANA_20261218 = 'Acorda às 6h30 e sai às 10h em ponto para o Trabalho, das 10h30 às 21h30. Terço, espresso com música e escrita todos os dias; depois o corpo e dois blocos de estudo, e às 9h35 a manhã fecha. Sábado com a sessão longa. Constância por anos vale mais que intensidade por semanas.';

/* 18/12/2026, à noite: acordar às 6h e dormir às 23h30 (pedido do dono).
   O Linux sai da manhã e vira 20 min depois do trabalho, das 22h10 às 22h30,
   de segunda a sexta (o laboratório deixa de existir como bloco próprio). O
   tempo ganho vai para a calistenia (60 min) e para se arrumar: os estudos da
   manhã fecham até 9h10, e a saída é às 10h em ponto.
     06:00 acordar · 06:05 Terço · 06:30 Espresso e música · 06:45 Escrita (30)
     07:20 Mobilidade (seg, qua, sex, dom) · Calistenia 60 (ter, qui, sáb)
     seg  07:35 freeCodeCamp (60)
     ter/qui 08:25 Inglês (15)
     qua  07:35 EFESC (60) · 08:40 freeCodeCamp (30)
     sex  07:35 EFESC (60)
     sáb  08:30 Sessão longa (90) · 10:10 Design (45) · 11:00 Inglês · 11:25 Espanhol
     dom  07:35 Leitura de um conto
     seg a sex 22:10 Linux · terminal (20) */
const MANHA_20261218B = [
  ['terco',    /ter[çc]o/i,          'Rezar o terço',              'fe',     25, AJ_TODOS,     '06:05'],
  ['espresso', /espresso|expresso/i, 'Espresso e música',          'musica', 15, AJ_TODOS,     '06:30'],
  ['r1',       /escrita/i,           'Escrita literária',          'esc',    30, AJ_TODOS,     '06:45'],
  ['r4',       /mobilidade/i,        'Mobilidade',                 'body',   10, [1, 3, 5, 0], '07:20'],
  ['r2',       /calistenia/i,        'Calistenia · força',         'body',   60, [2, 4, 6],    '07:20'],
  ['r3',       /efe?sc/i,            'Aula da EFESC',              'esc',    60, [3, 5],       '07:35'],
  ['r5',       /freecodecamp/i,      'Programação · freeCodeCamp', 'web',    60, [1],          '07:35'],
  ['r5q',      /freecodecamp/i,      'Programação · freeCodeCamp', 'web',    30, [3],          '08:40'],
  ['r7',       /ingl[êe]s/i,         'Inglês · Claude',            'en',     15, [2, 4],       '08:25'],
  ['r8',       /sess[ãa]o longa/i,   'Programação · sessão longa', 'web',    90, [6],          '08:30'],
  ['r9',       /design/i,            'Estudo de design',           'design', 45, [6],          '10:10'],
  ['r10',      /ingl[êe]s/i,         'Inglês · Claude',            'en',     20, [6],          '11:00'],
  ['r11',      /espanhol/i,          'Espanhol · Claude',          'es',     20, [6],          '11:25'],
  ['r12',      /conto/i,             'Leitura de um conto',        'esc',    30, [0],          '07:35'],
  ['linux-t',  /^linux/i,            'Linux · terminal',           'linux',  20, AJ_UTEIS,     '22:10', 'noite'],
];
const TEXTO_SEMANA_20261218B = 'Acorda às 6h, sai às 10h em ponto para o Trabalho, das 10h30 às 21h30, e dorme às 23h30. Terço, espresso com música e escrita todos os dias; depois o corpo e os estudos, que fecham até 9h10. Na volta, 20 minutos de Linux. Sábado com a sessão longa. Constância por anos vale mais que intensidade por semanas.';
function ajusteManha20261218b(s){
  /* o Linux vira um bloco só, à noite: os outros blocos de Linux saem */
  aplicaManha(s, MANHA_20261218B, [/escrita liter/i, /^linux/i], TEXTO_SEMANA_20261218B, [/8h às 18h|entre 5h/, TEXTO_SEMANA_20261218]);
}

/* 18/12/2026: a calistenia passa a mirar massa (pedido do dono): 4 voltas,
   faixas de repetições, mochila como carga. O plano do Caderno (área body)
   recebe a meta e o guia novos de data/rotina.json; status e etapas ficam. */
function ajusteCalisteniaMassa20261218(s){
  const d = ROTINA_DADOS;
  if (!d || !Array.isArray(d.plans)) throw new Error('data/rotina.json ainda não carregou');
  const novo = d.plans.find(p => p.area === 'body');
  const p = (s.plans || []).find(x => x.id === (novo && novo.id) || x.area === 'body');
  if (!novo || !p) return;
  p.goal = novo.goal;
  p.guide = JSON.parse(JSON.stringify(novo.guide));
}

/* 18/12/2026: 10 minutos de Termo (o Wordle em português) todo dia, às
   22h30, logo depois do Linux e uma hora antes de dormir (pedido do dono).
   Fica numa área própria, Lazer, para não contar como estudo; a tarefa tem
   o endereço do jogo, e o Hoje mostra o botão Jogar. */
function ajusteTermo20261218(s){
  s.perfil = s.perfil || {};
  if (!(Array.isArray(s.perfil.areas) && s.perfil.areas.length)) s.perfil.areas = JSON.parse(JSON.stringify(AREAS_PADRAO));
  if (!s.perfil.areas.some(a => a.id === 'lazer')){ s.perfil.areas.push({ id: 'lazer', name: 'Lazer', color: '#e0812b' }); s.perfil.t = Date.now(); }
  let t = s.routine.find(x => /\btermo\b/i.test(x.name || ''));
  if (!t){ t = { id: s.routine.some(x => x.id === 'termo') ? uid() : 'termo', area: 'lazer', name: 'Termo', notes: {} }; s.routine.push(t); }
  Object.assign(t, { min: 10, days: [...AJ_TODOS], at: '22:30', when: 'noite', url: 'https://term.ooo/', urlRotulo: 'Jogar' });
}

/* 18/12/2026: história da arte com o Claude, sábado e domingo à noite (pedido
   do dono): área e plano novos (data/rotina.json, p-arte, sete fases das
   cavernas ao modernismo brasileiro), a tarefa às 21h45 (30 min) e os
   recursos. De carona, o plano de Linux passa a descrever o horário novo
   (20 min às 22h10, de segunda a sexta). */
const TEXTO_SEMANA_ARTE = 'Acorda às 6h, sai às 10h em ponto para o Trabalho, das 10h30 às 21h30, e dorme às 23h30. Terço, espresso com música e escrita todos os dias; depois o corpo e os estudos, que fecham até 9h10. Na volta, 20 minutos de Linux e, no fim de semana, história da arte. Sábado com a sessão longa. Constância por anos vale mais que intensidade por semanas.';
function ajusteArte20261218(s){
  const d = ROTINA_DADOS;
  if (!d || !Array.isArray(d.plans)) throw new Error('data/rotina.json ainda não carregou');
  const copia = o => JSON.parse(JSON.stringify(o));
  s.perfil = s.perfil || {};
  if (!(Array.isArray(s.perfil.areas) && s.perfil.areas.length)) s.perfil.areas = copia(AREAS_PADRAO);
  const area = (d.perfil.areas || []).find(a => a.id === 'arte');
  if (area && !s.perfil.areas.some(a => a.id === 'arte')) s.perfil.areas.push(copia(area));
  s.plans = Array.isArray(s.plans) ? s.plans : [];
  for (const id of ['p-arte', 'p-linux']){
    const novo = d.plans.find(p => p.id === id); if (!novo) continue;
    const i = s.plans.findIndex(p => p.id === id || p.area === novo.area);
    if (i < 0){ s.plans.push(copia(novo)); continue; }
    if (id === 'p-linux'){ s.plans[i].goal = novo.goal; s.plans[i].guide = copia(novo.guide); }
  }
  if (!s.routine.some(t => t.area === 'arte'))
    s.routine.push({ id: s.routine.some(t => t.id === 'arte') ? uid() : 'arte', area: 'arte', name: 'História da arte · Claude', min: 30, days: [6, 0], at: '21:45', when: 'noite', notes: {} });
  const norm = x => (x || '').toLowerCase();
  s.perfil.recursos = Array.isArray(s.perfil.recursos) ? s.perfil.recursos : [];
  for (const r of (d.perfil.recursos || []).filter(r => r.area === 'arte'))
    if (!s.perfil.recursos.some(x => x.area === 'arte' && norm(x.name) === norm(r.name))) s.perfil.recursos.push(copia(r));
  if (s.perfil.textoSemana === TEXTO_SEMANA_20261218B) s.perfil.textoSemana = TEXTO_SEMANA_ARTE;
  s.perfil.sugeridas = { ...(s.perfil.sugeridas || {}), arte: copia(d.perfil.sugeridas.arte), linux: copia(d.perfil.sugeridas.linux) };
  s.perfil.t = Date.now();
}

/* 18/12/2026: o café da manhã ganha a Pintura do dia (pedido do dono):
   "Espresso e música" passa a "Espresso, música e pintura". Horário, dias,
   duração e histórico ficam. */
function ajusteEspressoPintura20261218(s){
  const t = s.routine.find(x => /espresso|expresso/i.test(x.name || ''));
  if (t) t.name = 'Espresso, música e pintura';
}

/* 18/12/2026: história da arte também nos dias úteis (pedido do dono): 20 min
   às 22h45, depois do Linux e do Termo, com 25 min de folga antes de dormir.
   O fim de semana fica como está (21h45, 30 min); meta e guia do plano
   passam a descrever os dois ritmos. */
const TEXTO_SEMANA_ARTE2 = 'Acorda às 6h, sai às 10h em ponto para o Trabalho, das 10h30 às 21h30, e dorme às 23h30. Terço, espresso com música e pintura e escrita todos os dias; depois o corpo e os estudos, que fecham até 9h10. Na volta, Linux, Termo e história da arte. Sábado com a sessão longa. Constância por anos vale mais que intensidade por semanas.';
function ajusteArteUteis20261218(s){
  const d = ROTINA_DADOS;
  if (!d || !Array.isArray(d.plans)) throw new Error('data/rotina.json ainda não carregou');
  if (!s.routine.some(t => t.area === 'arte' && (t.days || []).includes(1)))
    s.routine.push({ id: s.routine.some(t => t.id === 'arte-u') ? uid() : 'arte-u', area: 'arte', name: 'História da arte · Claude', min: 20, days: [...AJ_UTEIS], at: '22:45', when: 'noite', notes: {} });
  const novo = d.plans.find(p => p.id === 'p-arte'), p = (s.plans || []).find(x => x.id === 'p-arte' || x.area === 'arte');
  if (novo && p){ p.goal = novo.goal; p.guide = JSON.parse(JSON.stringify(novo.guide)); }
  if (s.perfil && [TEXTO_SEMANA_ARTE, TEXTO_SEMANA_20261218B].includes(s.perfil.textoSemana)){ s.perfil.textoSemana = TEXTO_SEMANA_ARTE2; s.perfil.t = Date.now(); }
}

/* 18/12/2026, à noite: acordar às 5h50; idiomas de manhã, Linux no fim de
   semana e a noite só com história da arte e Termo (pedido do dono).
     05:50 acordar · 05:55 Terço · 06:20 Espresso, música e pintura · 06:35 Escrita
     07:10 Mobilidade (seg, qua, sex, dom) · Calistenia 60 (ter, qui, sáb)
     seg  07:25 freeCodeCamp (60) · 08:30 Inglês (20)
     ter/qui 08:15 Espanhol (20)
     qua  07:25 EFESC (60) · 08:30 freeCodeCamp (30)
     sex  07:25 EFESC (60) · 08:30 Inglês (20)
     sáb  08:20 Linux (45) · 09:15 Sessão longa (90) · 10:55 Design (45)
     dom  07:25 Leitura de um conto · 08:20 Linux (45)
     noite: seg a sex 22:10 História da arte (20) · sáb e dom 21:45 (30) · 22:30 Termo
   Saem o Inglês e o Espanhol de sábado (os idiomas foram para a semana). */
const MANHA_20261218C = [
  ['terco',    /ter[çc]o/i,          'Rezar o terço',              'fe',     25, AJ_TODOS,        '05:55'],
  ['espresso', /espresso|expresso/i, 'Espresso, música e pintura', 'musica', 15, AJ_TODOS,        '06:20'],
  ['r1',       /escrita/i,           'Escrita literária',          'esc',    30, AJ_TODOS,        '06:35'],
  ['r4',       /mobilidade/i,        'Mobilidade',                 'body',   10, [1, 3, 5, 0],    '07:10'],
  ['r2',       /calistenia/i,        'Calistenia · força',         'body',   60, [2, 4, 6],       '07:10'],
  ['r3',       /efe?sc/i,            'Aula da EFESC',              'esc',    60, [3, 5],          '07:25'],
  ['r5',       /freecodecamp/i,      'Programação · freeCodeCamp', 'web',    60, [1],             '07:25'],
  ['r5q',      /freecodecamp/i,      'Programação · freeCodeCamp', 'web',    30, [3],             '08:30'],
  ['r7',       /ingl[êe]s/i,         'Inglês · Claude',            'en',     20, [1, 5],          '08:30'],
  ['r11',      /espanhol/i,          'Espanhol · Claude',          'es',     20, [2, 4],          '08:15'],
  ['linux-t',  /^linux/i,            'Linux · laboratório',        'linux',  45, [6, 0],          '08:20'],
  ['r8',       /sess[ãa]o longa/i,   'Programação · sessão longa', 'web',    90, [6],             '09:15'],
  ['r9',       /design/i,            'Estudo de design',           'design', 45, [6],             '10:55'],
  ['r12',      /conto/i,             'Leitura de um conto',        'esc',    30, [0],             '07:25'],
  ['arte-u',   /hist[óo]ria da arte/i, 'História da arte · Claude', 'arte',  20, [...AJ_UTEIS],   '22:10', 'noite'],
  ['arte',     /hist[óo]ria da arte/i, 'História da arte · Claude', 'arte',  30, [6, 0],          '21:45', 'noite'],
];
const TEXTO_SEMANA_20261218C = 'Acorda às 5h50, sai às 10h em ponto para o Trabalho, das 10h30 às 21h30, e dorme às 23h30. Terço, espresso com música e pintura e escrita todos os dias; depois o corpo, os estudos e os idiomas, que fecham até 9h. À noite, só história da arte e Termo. No fim de semana, Linux e a sessão longa. Constância por anos vale mais que intensidade por semanas.';
function ajusteManha20261218c(s){
  const d = ROTINA_DADOS;
  if (!d || !Array.isArray(d.plans)) throw new Error('data/rotina.json ainda não carregou');
  aplicaManha(s, MANHA_20261218C, [/escrita liter/i, /^linux/i, /ingl[êe]s/i, /espanhol/i, /hist[óo]ria da arte/i],
    TEXTO_SEMANA_20261218C, [/8h às 18h|entre 5h/, TEXTO_SEMANA_20261218, TEXTO_SEMANA_20261218B, TEXTO_SEMANA_ARTE, TEXTO_SEMANA_ARTE2]);
  const lx = s.routine.find(t => /^linux/i.test(t.name || ''));
  if (lx) lx.name = 'Linux · laboratório';                      // 45 min: tópico e laboratório
  /* metas e guias que citam horário */
  for (const id of ['p-en', 'p-es', 'p-linux', 'p-arte']){
    const novo = d.plans.find(p => p.id === id), p = (s.plans || []).find(x => x.id === id || (novo && x.area === novo.area));
    if (!novo || !p) continue;
    p.goal = novo.goal;
    if (novo.guide) p.guide = JSON.parse(JSON.stringify(novo.guide));
  }
  const sg = d.perfil && d.perfil.sugeridas || {};
  s.perfil.sugeridas = { ...(s.perfil.sugeridas || {}) };
  for (const k of ['en', 'es', 'linux']) if (sg[k]) s.perfil.sugeridas[k] = JSON.parse(JSON.stringify(sg[k]));
}

/* 18/12/2026, mais tarde: acordar às 5h e a noite inteira livre (pedido do
   dono). O Linux volta para a manhã dos dias úteis; história da arte e Termo
   também vêm para a manhã. Nada depois do trabalho.
     05:00 acordar · 05:05 Terço · 05:30 Espresso, música e pintura · 05:45 Escrita
     06:20 Mobilidade (seg, qua, sex, dom) · Calistenia 60 (ter, qui, sáb)
     seg  06:35 freeCodeCamp (60) · 07:40 Inglês · 08:15 Linux
     ter/qui 07:25 Espanhol · 08:15 Linux
     qua  06:35 EFESC (60) · 08:15 freeCodeCamp (30)
     sex  06:35 EFESC (60) · 07:40 Inglês · 08:15 Linux (laboratório)
     seg a sex 08:50 História da arte (20) · todo dia 08:00 Termo (10)
     sáb  08:15 História da arte (30) · 08:55 Sessão longa (90) · 10:35 Design (45)
     dom  06:35 Leitura de um conto · 08:15 História da arte (30)
   O Linux de fim de semana sai. */
const MANHA_20261218D = [
  ['terco',    /ter[çc]o/i,            'Rezar o terço',              'fe',     25, AJ_TODOS,        '05:05'],
  ['espresso', /espresso|expresso/i,   'Espresso, música e pintura', 'musica', 15, AJ_TODOS,        '05:30'],
  ['r1',       /escrita/i,             'Escrita literária',          'esc',    30, AJ_TODOS,        '05:45'],
  ['r4',       /mobilidade/i,          'Mobilidade',                 'body',   10, [1, 3, 5, 0],    '06:20'],
  ['r2',       /calistenia/i,          'Calistenia · força',         'body',   60, [2, 4, 6],       '06:20'],
  ['r3',       /efe?sc/i,              'Aula da EFESC',              'esc',    60, [3, 5],          '06:35'],
  ['r5',       /freecodecamp/i,        'Programação · freeCodeCamp', 'web',    60, [1],             '06:35'],
  ['r5q',      /freecodecamp/i,        'Programação · freeCodeCamp', 'web',    30, [3],             '08:15'],
  ['r7',       /ingl[êe]s/i,           'Inglês · Claude',            'en',     20, [1, 5],          '07:40'],
  ['r11',      /espanhol/i,            'Espanhol · Claude',          'es',     20, [2, 4],          '07:25'],
  ['linux-t',  /^linux/i,              'Linux · terminal',           'linux',  30, [1, 2, 4, 5],    '08:15'],
  ['termo',    /\btermo\b/i,           'Termo',                      'lazer',  10, AJ_TODOS,        '08:00'],
  ['arte-u',   /hist[óo]ria da arte/i, 'História da arte · Claude',  'arte',   20, [...AJ_UTEIS],   '08:50'],
  ['arte',     /hist[óo]ria da arte/i, 'História da arte · Claude',  'arte',   30, [6, 0],          '08:15'],
  ['r8',       /sess[ãa]o longa/i,     'Programação · sessão longa', 'web',    90, [6],             '08:55'],
  ['r9',       /design/i,              'Estudo de design',           'design', 45, [6],             '10:35'],
  ['r12',      /conto/i,               'Leitura de um conto',        'esc',    30, [0],             '06:35'],
];
const TEXTO_SEMANA_20261218D = 'Acorda às 5h e a noite fica livre, para dormir cedo. Terço, espresso com música e pintura e escrita todos os dias; depois o corpo, os estudos, os idiomas, o Linux, a história da arte e o Termo, que fecham até 9h10. Sai às 10h em ponto para o Trabalho, das 10h30 às 21h30. Sábado com a sessão longa. Constância por anos vale mais que intensidade por semanas.';
function ajusteManha20261218d(s){
  const d = ROTINA_DADOS;
  if (!d || !Array.isArray(d.plans)) throw new Error('data/rotina.json ainda não carregou');
  aplicaManha(s, MANHA_20261218D, [/escrita liter/i, /^linux/i, /ingl[êe]s/i, /espanhol/i, /hist[óo]ria da arte/i],
    TEXTO_SEMANA_20261218D, [/8h às 18h|entre 5h/, TEXTO_SEMANA_20261218, TEXTO_SEMANA_20261218B, TEXTO_SEMANA_ARTE, TEXTO_SEMANA_ARTE2, TEXTO_SEMANA_20261218C]);
  const lx = s.routine.find(t => /^linux/i.test(t.name || ''));
  if (lx) lx.name = 'Linux · terminal';
  for (const id of ['p-en', 'p-es', 'p-linux', 'p-arte']){
    const novo = d.plans.find(p => p.id === id), p = (s.plans || []).find(x => x.id === id || (novo && x.area === novo.area));
    if (!novo || !p) continue;
    p.goal = novo.goal;
    if (novo.guide) p.guide = JSON.parse(JSON.stringify(novo.guide));
  }
  const sg = d.perfil && d.perfil.sugeridas || {};
  s.perfil.sugeridas = { ...(s.perfil.sugeridas || {}) };
  for (const k of ['en', 'es', 'linux', 'arte']) if (sg[k]) s.perfil.sugeridas[k] = JSON.parse(JSON.stringify(sg[k]));
}

/* 18/12/2026: o Termo passa a ser a Palavra, o jogo do próprio Caderno
   (palavra/): solo, dueto, quarteto e sexteto, em português e em inglês,
   só com palavras de verdade. O botão Jogar abre o jogo por cima do app. */
function ajustePalavra20261218(s){
  const t = s.routine.find(x => /\btermo\b/i.test(x.name || ''));
  if (t) Object.assign(t, { url: 'caderno:palavra', urlRotulo: 'Jogar' });
}

/* 18/12/2026, à noite: um devocional de Jonathan Edwards logo depois do
   terço e um vídeo da playlist por dia (pedido do dono). O devocional entra
   às 5h30 (10 min) e o resto da manhã anda 10 minutos; o vídeo (5 min) fica
   às 8h20, entre o Termo e o bloco seguinte, todos os dias.
     05:00 acordar · 05:05 Terço · 05:30 Devocional · 05:40 Espresso · 05:55 Escrita
     06:30 Mobilidade (seg, qua, sex, dom) · Calistenia 60 (ter, qui, sáb)
     seg  06:45 freeCodeCamp (60) · 07:50 Inglês · 08:25 Linux
     ter/qui 07:35 Espanhol · 08:25 Linux
     qua  06:45 EFESC (60) · 08:25 freeCodeCamp (30)
     sex  06:45 EFESC (60) · 07:50 Inglês · 08:25 Linux (laboratório)
     todo dia 08:10 Termo (10) · 08:20 Vídeo do dia (5)
     seg a sex 09:00 História da arte (20)
     sáb  08:25 História da arte (30) · 09:05 Sessão longa (90) · 10:45 Design (45)
     dom  06:45 Leitura de um conto · 08:25 História da arte (30)
   O vídeo segue a playlist em ordem, um por dia, a partir do 66 em 19/12;
   depois do último (84) volta ao primeiro (videoDoDia, em rotina.js). */
const PLAYLIST_20261218 = { id: 'PL7joaGZBv-VixZc0euvqaifGhHMa0Z2pG', total: 84, primeiro: 66, inicio: '2026-12-19' };
const MANHA_20261218E = [
  ['terco',    /ter[çc]o/i,            'Rezar o terço',              'fe',     25, AJ_TODOS,        '05:05'],
  ['edwards',  /devocional/i,          'Devocional · Edwards',       'fe',     10, AJ_TODOS,        '05:30'],
  ['espresso', /espresso|expresso/i,   'Espresso, música e pintura', 'musica', 15, AJ_TODOS,        '05:40'],
  ['r1',       /escrita/i,             'Escrita literária',          'esc',    30, AJ_TODOS,        '05:55'],
  ['r4',       /mobilidade/i,          'Mobilidade',                 'body',   10, [1, 3, 5, 0],    '06:30'],
  ['r2',       /calistenia/i,          'Calistenia · força',         'body',   60, [2, 4, 6],       '06:30'],
  ['r3',       /efe?sc/i,              'Aula da EFESC',              'esc',    60, [3, 5],          '06:45'],
  ['r5',       /freecodecamp/i,        'Programação · freeCodeCamp', 'web',    60, [1],             '06:45'],
  ['r5q',      /freecodecamp/i,        'Programação · freeCodeCamp', 'web',    30, [3],             '08:25'],
  ['r7',       /ingl[êe]s/i,           'Inglês · Claude',            'en',     20, [1, 5],          '07:50'],
  ['r11',      /espanhol/i,            'Espanhol · Claude',          'es',     20, [2, 4],          '07:35'],
  ['linux-t',  /^linux/i,              'Linux · terminal',           'linux',  30, [1, 2, 4, 5],    '08:25'],
  ['termo',    /\btermo\b/i,           'Termo',                      'lazer',  10, AJ_TODOS,        '08:10'],
  ['video',    /v[íi]deo do dia/i,     'Vídeo do dia',               'fe',      5, AJ_TODOS,        '08:20'],
  ['arte-u',   /hist[óo]ria da arte/i, 'História da arte · Claude',  'arte',   20, [...AJ_UTEIS],   '09:00'],
  ['arte',     /hist[óo]ria da arte/i, 'História da arte · Claude',  'arte',   30, [6, 0],          '08:25'],
  ['r8',       /sess[ãa]o longa/i,     'Programação · sessão longa', 'web',    90, [6],             '09:05'],
  ['r9',       /design/i,              'Estudo de design',           'design', 45, [6],             '10:45'],
  ['r12',      /conto/i,               'Leitura de um conto',        'esc',    30, [0],             '06:45'],
];
const TEXTO_SEMANA_20261218E = 'Acorda às 5h e a noite fica livre, para dormir cedo. Terço e um devocional de Edwards, espresso com música e pintura e escrita todos os dias; depois o corpo, os estudos, os idiomas, o Termo, um vídeo da playlist, o Linux e a história da arte, que fecham até 9h20. Sai às 10h em ponto para o Trabalho, das 10h30 às 21h30. Sábado com a sessão longa. Constância por anos vale mais que intensidade por semanas.';
function ajusteDevocional20261218(s){
  const d = ROTINA_DADOS;
  if (!d || !Array.isArray(d.plans)) throw new Error('data/rotina.json ainda não carregou');
  aplicaManha(s, MANHA_20261218E, [/escrita liter/i, /^linux/i, /ingl[êe]s/i, /espanhol/i, /hist[óo]ria da arte/i, /devocional/i, /v[íi]deo do dia/i],
    TEXTO_SEMANA_20261218E, [TEXTO_SEMANA_20261218D, TEXTO_SEMANA_20261218C]);
  const v = s.routine.find(t => /v[íi]deo do dia/i.test(t.name || ''));
  if (v) Object.assign(v, { playlist: { ...PLAYLIST_20261218 }, urlRotulo: 'Assistir' });
  /* metas e guias que citam horário */
  for (const id of ['p-en', 'p-es', 'p-linux', 'p-arte']){
    const novo = d.plans.find(p => p.id === id), p = (s.plans || []).find(x => x.id === id || (novo && x.area === novo.area));
    if (!novo || !p) continue;
    p.goal = novo.goal;
    if (novo.guide) p.guide = JSON.parse(JSON.stringify(novo.guide));
  }
}

const AJUSTES = [
  ['manha-2026-11-27', ajusteManha20261127],
  ['rotina-2026-12-06', ajusteRotina20261206],
  ['horarios-2026-12-06', ajusteHorarios20261206],
  ['planos-2026-12-14', ajustePlanos20261214],
  ['idiomas-claude-2026-12-15', ajusteIdiomasClaude20261215],
  ['linux-2026-12-15', ajusteLinux20261215],
  ['manha-2026-12-18', ajusteManha20261218],
  ['manha-2026-12-18b', ajusteManha20261218b],
  ['calistenia-massa-2026-12-18', ajusteCalisteniaMassa20261218],
  ['termo-2026-12-18', ajusteTermo20261218],
  ['arte-2026-12-18', ajusteArte20261218],
  ['espresso-pintura-2026-12-18', ajusteEspressoPintura20261218],
  ['arte-uteis-2026-12-18', ajusteArteUteis20261218],
  ['manha-2026-12-18c', ajusteManha20261218c],
  ['manha-2026-12-18d', ajusteManha20261218d],
  ['palavra-2026-12-18', ajustePalavra20261218],
  ['devocional-2026-12-18', ajusteDevocional20261218],
];

/* Aplica no estado s o que ainda não foi aplicado; diz se mudou algo */
function ajustesPessoais(s){
  if (!s || !Array.isArray(s.routine) || !s.routine.length) return false;
  s.ajustes = Array.isArray(s.ajustes) ? s.ajustes : [];
  let mudou = false;
  for (const [id, fn] of AJUSTES){
    if (s.ajustes.includes(id)) continue;
    try { fn(s); s.ajustes.push(id); mudou = true; }
    catch (e) { console.warn('ajuste ' + id, e); }
  }
  if (mudou){ s.configAt = Date.now(); if (typeof ensureRequired === 'function') ensureRequired(s); }
  return mudou;
}
