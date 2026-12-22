/* =====================================================================
   App: junta rotina e estudo
   ---------------------------------------------------------------------
   abas novas no roteador, subnavegação da Rotina, painel de estudo do
   Hoje, foco (pomodoro), backup e inicialização.
   ===================================================================== */
'use strict';

Object.assign(VIEWS, { ler: renderBooks, aulas: renderLessons, aula: renderLesson, revisar: renderReviewHome, notas: renderNotes });

/* ---------- Rotina: subnavegação ---------- */
const ROTINA = [['semana', 'Semana'], ['planos', 'Planos'], ['recursos', 'Recursos'], ['progresso', 'Progresso']];
/* Textos de abertura: ensinam nas três primeiras visitas a cada tela e
   depois se recolhem num "?" ao lado do título, que os reabre. */
const LEAD_VEZES = 3;
let leadVistas = {}; try { leadVistas = JSON.parse(localStorage.getItem('caderno-leads') || '{}'); } catch (e) {}
function leadPinta(view){
  const sec = document.getElementById('v-' + view), lead = sec && sec.querySelector('.page-head .lead');
  if (!lead) return;
  const n = (leadVistas[view] || 0) + 1; leadVistas[view] = n;
  try { localStorage.setItem('caderno-leads', JSON.stringify(leadVistas)); } catch (e) {}
  const h1 = sec.querySelector('.page-head h1');
  let b = sec.querySelector('.lead-ajuda');
  if (n <= LEAD_VEZES){ lead.hidden = false; if (b) b.hidden = true; return; }
  if (!b){
    lead.id ||= 'lead-' + view;
    b = h('button', { type: 'button', class: 'lead-ajuda', 'aria-controls': lead.id, 'aria-expanded': 'false', title: 'Sobre esta tela', 'aria-label': 'Sobre esta tela',
      onclick: () => { lead.hidden = !lead.hidden; b.setAttribute('aria-expanded', String(!lead.hidden)); b.classList.toggle('on', !lead.hidden); } }, ico('circle-help'));
    h1.append(b);
  }
  b.hidden = false;
  if (b.getAttribute('aria-expanded') !== 'true') lead.hidden = true;
}
/* ---------- Dicas de primeira vez ----------
   Os gestos que ninguém descobre sozinho ganham um balão, uma única vez
   cada, perto do próprio elemento, com "Entendi". Um por vez; só aparece
   se o elemento estiver à vista; usar o gesto também conta como visto. */
let dicasVistas = []; try { dicasVistas = JSON.parse(localStorage.getItem('caderno-dicas') || '[]'); } catch (e) {}
const dicaVista = id => { if (!dicasVistas.includes(id)){ dicasVistas.push(id); try { localStorage.setItem('caderno-dicas', JSON.stringify(dicasVistas)); } catch (e) {} } };
function dicaUmaVez(id, alvo, texto){
  if (dicasVistas.includes(id) || !alvo || !alvo.isConnected || document.querySelector('.dica-1a')) return false;
  const r = alvo.getBoundingClientRect();
  if (!r.width || r.top < 0 || r.bottom > innerHeight - 90) return false;          // fora da vista: fica para outra hora
  const fecha = () => { dicaVista(id); el.classList.add('saindo'); setTimeout(() => el.remove(), 220); alvo.removeEventListener('pointerdown', fecha); clearTimeout(t); };
  const el = h('div', { class: 'dica-1a', role: 'status' }, h('p', { text: texto }), h('button', { type: 'button', text: 'Entendi', onclick: fecha }));
  document.body.append(el);
  const w = el.offsetWidth, hh = el.offsetHeight, m = 10;
  const embaixo = r.bottom + 12 + hh < innerHeight - 90;
  el.style.left = Math.max(m, Math.min(innerWidth - w - m, r.left + r.width / 2 - w / 2)) + 'px';
  el.style.top = (embaixo ? r.bottom + 12 : r.top - hh - 12) + 'px';
  el.dataset.lado = embaixo ? 'baixo' : 'cima';
  el.style.setProperty('--seta', Math.max(18, Math.min(w - 18, r.left + r.width / 2 - parseFloat(el.style.left))) + 'px');
  alvo.addEventListener('pointerdown', fecha);
  const t = setTimeout(() => { if (el.isConnected) fecha(); }, 14000);
  return true;
}
function mostrarDicas(view){
  const cel = innerWidth <= 760;
  const lista = view === 'hoje' ? [
    ['linha-do-dia', () => $('#agenda .ag-linha'), 'Arraste na linha (ou use ‹ › no alto) para ver o que acontece em outra hora do dia.'],
    ['nuvem', () => typeof sync !== 'undefined' && !sync.token && $('#navNuvem'), 'Seus dados estão só neste aparelho. Toque aqui para sincronizar com o celular e o computador.'],
    ['ir-para', () => !cel && $('#navIr'), 'Ctrl+O leva a qualquer livro, nota ou aula. Também executa ações: digite “backup”, “foco” ou “escuro”.'],
    ['dock', () => cel && $('.nav-tabs'), 'Segure um ícone para ver o nome da tela.'],
    ['blocos', () => $('#agenda .ag-todos summary'), 'Em “Todos os blocos”, arraste um bloco para reorganizar o dia; os horários se ajustam sozinhos.'],
  ] : view === 'planos' ? [
    ['status-planos', () => $('#v-planos .status-select'), 'O status organiza o seu foco. Só “Pausado” mexe na rotina: tira as tarefas até você retomar.'],
  ] : [];
  for (const [id, alvo, texto] of lista){ if (dicasVistas.includes(id)) continue; if (dicaUmaVez(id, alvo(), texto)) break; }
}
function onViewChange(view){
  selbar.hide();
  leadPinta(view);
  clearTimeout(onViewChange.dica); document.querySelector('.dica-1a')?.remove();
  onViewChange.dica = setTimeout(() => mostrarDicas(view), 1400);
  /* sub-abas da Rotina: os botões nascem uma vez e só trocam de marca,
     assim a pílula desliza de uma para a outra sem a barra piscar */
  const sub = $('#rotinaSub'), naRotina = ROTINA.some(r => r[0] === view);
  if (naRotina && !sub.children.length) sub.replaceChildren(...ROTINA.map(([k, l]) =>
    h('button', { type: 'button', 'data-k': k, text: l, onclick: () => go(k) })));
  sub.hidden = !naRotina;
  sub.querySelectorAll('button').forEach(b => { const on = b.dataset.k === view; b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
  if (view !== 'aula') player.on && player.a && player.a.pause();
}

/* ---------- Hoje: estudo ---------- */
function renderStudyToday(){
  const box = $('#studyToday');
  if (!box) return;
  if (viewDay !== todayKey()){ box.replaceChildren(); return; }
  const now = Date.now(), cards = live('cards');
  const due = cards.filter(c => isDueCard(c, now)).length + Math.min(Math.max(0, NOVOS_DIA() - newToday()), cards.filter(isNew).length);
  const book = booksSorted().find(b => b.last);
  const lesson = lessonsSorted()[0];
  const tiles = [
    h('button', { class: 'st-tile' + (due ? ' hot' : ''), type: 'button', onclick: () => due ? startReview() : go('revisar') },
      h('span', { class: 'eyebrow', text: 'Revisar' }),
      h('b', { text: due ? plural(due, 'cartão', 'cartões') : cards.length ? 'Em dia' : 'Sem cartões' }),
      h('span', { class: 'muted small', text: due ? `uns ${Math.max(1, Math.round(due * .25))} min` : cards.length ? 'os próximos voltam amanhã' : 'nascem das suas marcações' })),
    book ? h('button', { class: 'st-tile', type: 'button', onclick: () => openBook(book.id) },
      h('span', { class: 'eyebrow', text: 'Continuar lendo' }),
      h('b', { text: clip(book.title, 48) }),
      h('span', { class: 'bar' }, h('i', { style: { width: Math.round((book.pct || 0) * 100) + '%' } }))) :
      h('button', { class: 'st-tile', type: 'button', onclick: () => go('ler') }, h('span', { class: 'eyebrow', text: 'Ler' }), h('b', { text: 'Adicionar um livro' }), h('span', { class: 'muted small', text: 'EPUB, PDF, TXT ou Markdown' })),
    LIVE.l ? h('button', { class: 'st-tile hot', type: 'button', onclick: () => go('aula', LIVE.l.id) }, h('span', { class: 'eyebrow', text: 'Gravando agora' }), h('b', { text: clip(LIVE.l.name, 48) }), h('span', { class: 'muted small lclock', text: fmtClock(elapsed()) })) :
    lesson ? h('button', { class: 'st-tile', type: 'button', onclick: () => go('aula', lesson.id) },
      h('span', { class: 'eyebrow', text: 'Última aula' }),
      h('b', { text: clip(lesson.name, 48) }),
      h('span', { class: 'muted small', text: [lesson.course, fmtDay(lesson.created)].filter(Boolean).join(' · ') })) :
      h('button', { class: 'st-tile', type: 'button', onclick: () => go('aulas') }, h('span', { class: 'eyebrow', text: 'Aulas' }), h('b', { text: 'Gravar uma aula' }), h('span', { class: 'muted small', text: 'transcrição no aparelho' })),
    h('button', { class: 'st-tile', type: 'button', onclick: () => focusSetup() },
      h('span', { class: 'eyebrow', text: 'Foco' }),
      h('b', { text: focoAtivo() ? 'Em andamento' : 'Começar um bloco' }),
      h('span', { class: 'muted small', text: focoAtivo() ? (FC.label || 'toque para voltar') : `modo ${(FOCO_MODOS.find(m => m.id === FP.modo) || FOCO_MODOS[0]).nome} · tela limpa` })),
  ];
  box.replaceChildren(h('div', { class: 'st-grid' }, tiles));
}

/* ---------- Foco ----------
   Um bloco cronometrado em tela limpa. Modos prontos (Pomodoro, Foco
   profundo, Sessão longa), Livre (você escolhe os minutos) e Cronômetro
   (conta para cima). Pausas entre ciclos, som ambiente gerado aqui mesmo
   (ruído marrom, rosa ou branco), sino entre as etapas e tela cheia. Os
   minutos de foco ficam no dia (entrada .foco) e, se o bloco veio de uma
   tarefa, no fim dá para marcá-la como feita. */
const FOCO_MODOS = [
  { id: 'pomodoro', nome: 'Pomodoro', icone: 'timer', foco: 25, pausa: 5, longa: 15, ciclos: 4, desc: '25 min e 5 de pausa, quatro vezes; a quarta pausa é longa' },
  { id: 'profundo', nome: 'Foco profundo', icone: 'brain', foco: 50, pausa: 10, longa: 10, ciclos: 2, desc: '50 min e 10 de pausa, duas vezes' },
  { id: 'longa', nome: 'Sessão longa', icone: 'hourglass', foco: 90, pausa: 15, longa: 15, ciclos: 1, desc: '90 min corridos, para leitura densa ou escrita' },
  { id: 'livre', nome: 'Livre', icone: 'target', foco: 30, pausa: 0, longa: 0, ciclos: 1, desc: 'Você escolhe quantos minutos' },
  { id: 'cronometro', nome: 'Cronômetro', icone: 'infinity', foco: 0, pausa: 0, longa: 0, ciclos: 1, desc: 'Conta para cima até você encerrar' },
];
const FOCO_SONS = [['', 'Silêncio'], ['marrom', 'Marrom'], ['rosa', 'Rosa'], ['branco', 'Branco']];
const FP_KEY = 'caderno-foco';
const FP = { modo: 'pomodoro', livre: 30, som: '', volume: .35, telaCheia: false, sino: true };
try { Object.assign(FP, JSON.parse(localStorage.getItem(FP_KEY) || '{}')); } catch (e) {}
const saveFP = () => { try { localStorage.setItem(FP_KEY, JSON.stringify(FP)); } catch (e) {} };
const FC = { el: $('#focus'), end: 0, left: 0, total: 0, inicio: 0, fase: 'foco', ciclo: 1, plano: null, task: null, label: '', t: 0, feitos: 0, mudo: false };
const focoAtivo = () => !!(FC.end || FC.left || FC.inicio);

function focusSetup(taskPre){
  if (focoAtivo()){ showFocus(); return; }
  const tasks = tasksFor(todayKey()).filter(t => !((state.log[todayKey()] || {}).done || {})[t.id]);
  let modo = FP.modo, task = taskPre || null;
  const intencao = h('input', { type: 'text', placeholder: 'O que você vai fazer neste bloco?', value: task ? task.name : '', maxlength: 120, 'aria-label': 'Intenção' });
  const sel = h('select', { 'aria-label': 'Ligar a uma tarefa de hoje' }, h('option', { value: '', text: 'Nenhuma tarefa' }),
    tasks.map(t => h('option', { value: t.id, selected: task && t.id === task.id, text: `${t.name} · ${t.min} min` })));
  sel.addEventListener('change', () => { task = tasks.find(t => t.id === sel.value) || null; if (task && !intencao.value.trim()) intencao.value = task.name; });
  const livre = h('input', { type: 'number', min: 5, max: 240, step: 5, value: FP.livre, 'aria-label': 'Minutos' });
  const cartoes = h('div', { class: 'fo-modos', role: 'radiogroup', 'aria-label': 'Modo' });
  const pinta = () => {
    cartoes.replaceChildren(...FOCO_MODOS.map(m => h('button', { type: 'button', role: 'radio', 'aria-checked': String(m.id === modo), class: 'fo-modo' + (m.id === modo ? ' on' : ''), onclick: () => { modo = m.id; pinta(); } },
      ico(m.icone), h('b', { text: m.nome }), h('small', { text: m.desc }))));
    linhaLivre.hidden = modo !== 'livre';
  };
  const linhaLivre = h('label', { class: 'fo-linha' }, h('span', { text: 'Minutos' }), livre);
  const som = h('div', { class: 'seg' });
  const pintaSom = () => som.replaceChildren(...FOCO_SONS.map(([v, l]) => h('button', { type: 'button', class: v === FP.som ? 'on' : '', text: l, onclick: () => { FP.som = v; saveFP(); pintaSom(); somTocar(v, true); } })));
  pintaSom();
  const vol = h('input', { type: 'range', min: 0, max: 1, step: .05, value: FP.volume, 'aria-label': 'Volume do som', oninput: e => { FP.volume = +e.target.value; saveFP(); somVolume(); } });
  const chave = (rot, k) => h('label', { class: 'fo-chave' }, h('input', { type: 'checkbox', class: 'check', checked: !!FP[k], onchange: e => { FP[k] = e.target.checked; saveFP(); } }), h('span', { text: rot }));
  pinta();
  modal('Foco', h('div', { class: 'fo' },
    h('section', {}, h('h3', { text: 'Modo' }), cartoes, linhaLivre),
    h('section', { class: 'fo-duas' },
      h('div', {}, h('h3', { text: 'Intenção' }), intencao, h('div', { class: 'fo-sel' }, sel)),
      h('div', {}, h('h3', { text: 'Som ambiente (ruído)' }), som, h('label', { class: 'fo-linha' }, ico('volume-2'), vol))),
    h('section', { class: 'fo-chaves' }, chave('Tela cheia ao começar', 'telaCheia'), chave('Sino ao fim de cada etapa', 'sino'))), [
    { label: 'Cancelar', onclick: () => somParar() },
    { label: 'Começar', primary: true, onclick: () => {
      FP.modo = modo; FP.livre = Math.max(5, Math.min(240, +livre.value || 30)); saveFP();
      const m = { ...FOCO_MODOS.find(x => x.id === modo) };
      if (modo === 'livre') m.foco = FP.livre;
      whenClosed(() => startFocus(m, task, intencao.value.trim()));
    } },
  ], { wide: true, onclose: () => { if (!focoAtivo()) somParar(); } });
}

function startFocus(plano, task, intencao){
  Object.assign(FC, { plano, task, label: intencao || (task ? task.name : ''), fase: 'foco', ciclo: 1, feitos: 0, mudo: false });
  etapa();
  if (FP.telaCheia) try { document.documentElement.requestFullscreen?.(); } catch (e) {}
  somTocar(FP.som);
  showFocus();
  clearInterval(FC.t); FC.t = setInterval(focusTick, 250);
}
/* começa a etapa atual (foco ou pausa) do zero */
function etapa(){
  const p = FC.plano;
  if (p.id === 'cronometro'){ Object.assign(FC, { inicio: Date.now(), end: 0, left: 0, total: 0 }); return; }
  const min = FC.fase === 'foco' ? p.foco : (FC.ciclo % 4 === 0 ? p.longa : p.pausa);
  Object.assign(FC, { total: min * 60e3, end: Date.now() + min * 60e3, left: 0, inicio: 0 });
}
function showFocus(){
  if (FC.el.hidden){
    FC.el.hidden = false; document.body.classList.add('reading'); wantAwake(true);
    pushLayer(() => { FC.el.hidden = true; document.body.classList.remove('reading'); wantAwake(false); renderStudyToday(); });
  }
  paintFocus();
}
const restante = () => FC.plano && FC.plano.id === 'cronometro' ? (FC.inicio ? Date.now() - FC.inicio : FC.left) : (FC.end ? FC.end - Date.now() : FC.left);
function paintFocus(){
  const p = FC.plano, cron = p.id === 'cronometro', pausa = FC.fase === 'pausa';
  const rodando = cron ? !!FC.inicio : !!FC.end;
  const fase = cron ? 'Cronômetro' : pausa ? (FC.ciclo % 4 === 0 ? 'Pausa longa' : 'Pausa') : 'Foco';
  const ciclo = !cron && p.ciclos > 1 ? ` · ${Math.min(FC.ciclo, p.ciclos)} de ${p.ciclos}` : '';
  const b = (icone, rot, acao, cls) => h('button', { class: 'fc-b' + (cls ? ' ' + cls : ''), type: 'button', title: rot, 'aria-label': rot, onclick: acao }, ico(icone), h('span', { text: rot }));
  FC.el.classList.toggle('em-pausa', pausa);
  FC.el.replaceChildren(
    h('div', { class: 'fc-in' },
      h('span', { class: 'fc-fase', text: fase + ciclo }),
      FC.label ? h('h2', { class: 'fc-int', text: FC.label }) : null,
      h('b', { class: 'fc-clock', id: 'fcClock', text: fmtClock(Math.max(0, restante())) }),
      cron ? null : h('div', { class: 'fc-bar' }, h('i', { id: 'fcBar' })),
      h('div', { class: 'fc-acts' },
        b(rodando ? 'pause' : 'play', rodando ? 'Pausar' : 'Continuar', () => focoPausa(), 'principal'),
        cron ? null : b('plus', '5 min', () => { if (FC.end) FC.end += 5 * 60e3; else FC.left += 5 * 60e3; FC.total += 5 * 60e3; focusTick(); }),
        cron ? null : b('skip-forward', pausa ? 'Pular pausa' : 'Pular etapa', () => etapaFim(true)),
        FP.som ? b(FC.mudo ? 'volume-x' : 'volume-2', FC.mudo ? 'Som' : 'Silenciar', () => { FC.mudo = !FC.mudo; somVolume(); paintFocus(); }) : null,
        b('square', 'Encerrar', () => endFocus(false)),
        b('minimize-2', 'Minimizar', () => popLayer())),
      h('p', { class: 'fc-dica', text: 'Espaço pausa · Esc minimiza. O foco continua contando enquanto você usa o resto do Caderno.' })));
  focusTick();
}
function focoPausa(){
  if (FC.plano.id === 'cronometro'){ if (FC.inicio){ FC.left = Date.now() - FC.inicio; FC.inicio = 0; } else { FC.inicio = Date.now() - FC.left; FC.left = 0; } }
  else if (FC.end){ FC.left = FC.end - Date.now(); FC.end = 0; } else { FC.end = Date.now() + FC.left; FC.left = 0; }
  if (SOM.src) somCtx();
  somVolume(.4);
  paintFocus();
}
function focusTick(){
  if (!FC.plano) return;
  const r = restante();
  const c = $('#fcClock'), bar = $('#fcBar');
  if (c) c.textContent = fmtClock(Math.max(0, r));
  if (bar && FC.total) bar.style.transform = `scaleX(${Math.min(1, 1 - r / FC.total).toFixed(4)})`;
  document.title = FC.el.hidden && focoAtivo() ? `${fmtClock(Math.max(0, r))} · Caderno` : 'Caderno';
  if (FC.end && r <= 0) etapaFim(false);
}
/* fim de uma etapa: foco vira pausa, pausa vira o próximo foco */
function etapaFim(pulou){
  const p = FC.plano;
  if (FC.fase === 'foco'){
    const feito = Math.round((FC.total - Math.max(0, restante())) / 60e3);
    focoRegistra(feito);
    if (FC.ciclo >= p.ciclos || !p.pausa){ endFocus(true); return; }
    FC.fase = 'pausa';
  } else { FC.fase = 'foco'; FC.ciclo++; }
  if (FP.sino && !pulou) sino();
  etapa(); paintFocus();
}
function focoRegistra(min){
  if (!(min > 0)) return;
  FC.feitos += min;
  const e = entryFor(todayKey()); e.foco = (e.foco || 0) + min; e.t = Date.now(); save('log');
}
function endFocus(done){
  clearInterval(FC.t);
  if (!done && FC.plano){
    if (FC.plano.id === 'cronometro') focoRegistra(Math.round(restante() / 60e3));
    else if (FC.fase === 'foco') focoRegistra(Math.round((FC.total - Math.max(0, restante())) / 60e3));
  }
  const task = FC.task, feitos = FC.feitos;
  Object.assign(FC, { end: 0, left: 0, inicio: 0, task: null, plano: null, mudo: false });
  document.title = 'Caderno';
  somParar();
  try { document.fullscreenElement && document.exitFullscreen(); } catch (e) {}
  if (!FC.el.hidden) popLayer();
  if (done){
    try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) {}
    if (FP.sino) sino();
  }
  if (task) toast(`${feitos ? feitos + ' min de foco. ' : ''}Marcar “${task.name}” como feita?`, 'Marcar', () => {
    const e = entryFor(todayKey()); e.done[task.id] = { min: task.min, area: task.area }; e.t = Date.now(); save('log');
    if (currentView === 'hoje') renderToday();
  });
  else if (feitos) toast(`${feitos} min de foco hoje neste bloco. Levante, beba água, e volte.`);
  renderStudyToday();
}
document.addEventListener('keydown', e => {
  if (FC.el.hidden || !FC.plano || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  if (e.key === ' '){ e.preventDefault(); focoPausa(); }
  else if (e.key === 'Escape'){ e.preventDefault(); popLayer(); }
});

/* Sino: duas notas suaves (não precisa de arquivo de áudio) */
function sino(){
  try {
    const ac = somCtx();
    [[660, 0], [880, .18]].forEach(([f, t0]) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, ac.currentTime + t0); g.gain.exponentialRampToValueAtTime(.16, ac.currentTime + t0 + .02);
      g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + t0 + 1.6);
      o.connect(g).connect(ac.destination); o.start(ac.currentTime + t0); o.stop(ac.currentTime + t0 + 1.7);
    });
  } catch (e) {}
}
/* Som ambiente: ruído gerado aqui mesmo, num trecho de 12 s que se repete.
   O fim do trecho se funde com o começo, então a emenda não estala; o
   ruído marrom é tirado da média para não ter desvio. Um só AudioContext
   para o app todo (o navegador limita quantos podem existir), retomado se
   o sistema o suspendeu; volume, entrada e saída com rampa, sem estalo.
   A amostra (ao escolher o som) toca 2,5 s, e só a última vale. Na pausa
   do foco o som baixa, e volta ao continuar. */
const SOM = { ac: null, src: null, g: null, tipo: '', bufs: {}, amostra: 0 };
function somCtx(){
  if (!SOM.ac || SOM.ac.state === 'closed') SOM.ac = new (window.AudioContext || window.webkitAudioContext)();
  if (SOM.ac.state === 'suspended') SOM.ac.resume().catch(() => {});
  return SOM.ac;
}
function somBuffer(ac, tipo){
  const k = tipo + ac.sampleRate;
  if (SOM.bufs[k]) return SOM.bufs[k];
  const sr = ac.sampleRate, n = sr * 12, x = Math.round(sr * 1.5), tmp = new Float32Array(n + x);
  let ult = 0, b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < n + x; i++){
    const w = Math.random() * 2 - 1;
    if (tipo === 'branco') tmp[i] = w * .5;
    else if (tipo === 'marrom'){ ult = (ult + .02 * w) / 1.02; tmp[i] = ult * 3.2; }
    else { b0 = .99886 * b0 + w * .0555179; b1 = .99332 * b1 + w * .0750759; b2 = .969 * b2 + w * .153852; b3 = .8665 * b3 + w * .3104856; b4 = .55 * b4 + w * .5329522; b5 = -.7616 * b5 - w * .016898; tmp[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * .5362) * .11; b6 = w * .115926; }
  }
  let media = 0; for (let i = 0; i < tmp.length; i++) media += tmp[i]; media /= tmp.length;
  const buf = ac.createBuffer(1, n, sr), d = buf.getChannelData(0);
  /* o começo do trecho recebe, em fusão de potência igual, o que viria depois do fim */
  for (let i = 0; i < n; i++){
    if (i < x){ const t = i / x; d[i] = (tmp[i] - media) * Math.sin(t * Math.PI / 2) + (tmp[n + i] - media) * Math.cos(t * Math.PI / 2); }
    else d[i] = tmp[i] - media;
  }
  let pico = 0; for (let i = 0; i < n; i++) pico = Math.max(pico, Math.abs(d[i]));
  if (pico > .95) for (let i = 0; i < n; i++) d[i] *= .95 / pico;
  return SOM.bufs[k] = buf;
}
const somAlvo = () => FC.mudo || (FC.plano && !(FC.plano.id === 'cronometro' ? FC.inicio : FC.end)) ? 0 : FP.volume * FP.volume;
function somTocar(tipo, amostra){
  somParar();
  const vez = ++SOM.amostra;
  if (!tipo) return;
  try {
    const ac = somCtx();
    const src = ac.createBufferSource(), g = ac.createGain();
    src.buffer = somBuffer(ac, tipo); src.loop = true;
    g.gain.setValueAtTime(0, ac.currentTime);
    src.connect(g).connect(ac.destination); src.start();
    Object.assign(SOM, { src, g, tipo });
    somVolume(.4);
    if (amostra) setTimeout(() => { if (vez === SOM.amostra && !focoAtivo()) somParar(); }, 2500);
  } catch (e) {}
}
function somVolume(tempo){
  if (!SOM.g || !SOM.ac) return;
  const t = SOM.ac.currentTime;
  SOM.g.gain.cancelScheduledValues(t);
  SOM.g.gain.setValueAtTime(SOM.g.gain.value, t);
  SOM.g.gain.setTargetAtTime(somAlvo(), t, (tempo || .12) / 3);
}
function somParar(){
  const { src, g, ac } = SOM;
  Object.assign(SOM, { src: null, g: null, tipo: '' });
  if (!src || !ac) return;
  try {
    const t = ac.currentTime;
    g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.setTargetAtTime(0, t, .06);
    src.stop(t + .3);
    src.onended = () => { try { src.disconnect(); g.disconnect(); } catch (e) {} };
  } catch (e) {}
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && SOM.src) somCtx(); });

/* ---------- Backup ----------
   Exporta rotina e estudo num arquivo. Importar mescla (não apaga nada):
   aceita o backup do Caderno antigo, o deste app e as aulas exportadas
   do Caderno Inteligente (tools/exportar-transcrito.py). */
/* Rodapé: quando foi o último backup. Depois de 7 dias (ou nunca) o aviso
   ganha o tom de alerta; "Só neste aparelho" continua ao lado. */
function pintarBackup(){
  const el = $('#backupFoot'); if (!el) return;
  let t = 0; try { t = +localStorage.getItem('caderno-ultimo-backup') || 0; } catch (err) {}
  const dias = t ? Math.floor((Date.now() - t) / 864e5) : null;
  el.textContent = dias == null ? 'Nenhum backup ainda' : dias === 0 ? 'Último backup hoje' : dias === 1 ? 'Último backup ontem' : `Último backup há ${dias} dias`;
  /* com a sincronização por senha os dados já estão guardados fora: o aviso fica discreto */
  el.dataset.alerta = String(!(typeof sync !== 'undefined' && sync.dados) && (dias == null || dias > 7));
  el.title = 'Exportar o backup, em Ajustes, guarda um arquivo com a rotina e o estudo';
  const info = $('#backupInfo'); if (info) info.textContent = el.textContent;
}
pintarBackup();
$('#syncFoot').addEventListener('click', () => go('ajustes', 'sync'));
$('#btnAjustesFoot').addEventListener('click', () => go('ajustes'));
$('#navAjustes').addEventListener('click', () => go('ajustes'));
$('#navNuvem').addEventListener('click', () => go('ajustes', 'sync'));

/* ---------- Ajustes: tudo o que se configura, num lugar só ----------
   Aparência, sincronização, backup, Caderno antigo, atalhos e versão.
   Ajustes do leitor continuam no Aa, onde fazem sentido. */
/* atalhos: a ação à esquerda, as teclas à direita (como nos menus do sistema) */
const ATALHOS = [
  ['Em qualquer tela', [['Ir para um livro, nota, aula ou ação', 'Ctrl+O'], ['Fechar o painel ou a janela', 'Esc']]],
  ['Lendo', [['Próxima página', '→ / PgDn / Espaço'], ['Página anterior', '← / PgUp'], ['Buscar no livro', 'Ctrl+F'], ['Fechar o painel; sair da tela cheia', 'Esc']]],
  ['Revisando', [['Mostrar a resposta', 'Espaço / Enter'], ['Avaliar: de novo, difícil, bom, fácil', '1–4'], ['Avaliar como bom', 'Espaço']]],
  ['Gravando uma aula', [['Marcar o momento', 'M']]],
  ['No Foco', [['Pausar e retomar', 'Espaço'], ['Sair do foco', 'Esc']]],
];
/* "Ctrl+O" vira [Ctrl][O]; "a / b" vira alternativas separadas por uma barra discreta */
const teclas = t => t.split(' / ').flatMap((alt, i) => [i ? h('span', { class: 'aj-ou', text: 'ou' }) : null,
  h('span', { class: 'aj-combo' }, ...alt.split('+').map(k => h('kbd', { text: k })))]);
function pintaAtalhos(){
  const box = $('#ajAtalhos'); if (box.childElementCount) return;
  box.append(...ATALHOS.map(([grupo, itens]) => h('section', { class: 'aj-grupo' },
    h('h3', { text: grupo }),
    h('table', { class: 'aj-tab' }, h('tbody', {}, ...itens.map(([acao, k]) =>
      h('tr', {}, h('th', { scope: 'row', text: acao }), h('td', {}, ...teclas(k)))))))));
}
/* Sobre: o estado do app neste aparelho, em linhas de fato */
async function pintaSobre(){
  const box = $('#ajSobre');
  const linha = (nome, valor, extra) => h('div', { class: 'aj-linha' }, h('b', { text: nome }), h('span', { class: 'aj-valor' }, valor, extra || null));
  let versao = '—';
  try { const m = /caderno-v(\d+)/.exec(await (await fetch('sw.js', { cache: 'no-store' })).text()); if (m) versao = 'v' + m[1]; } catch (e) {}
  const offline = !!(navigator.serviceWorker && navigator.serviceWorker.controller);
  let uso = null, protegido = null;
  try { const e = await navigator.storage.estimate(); uso = e.usage; } catch (e) {}
  try { protegido = await navigator.storage.persisted(); } catch (e) {}
  const mb = n => n < 1048576 ? Math.max(1, Math.round(n / 1024)) + ' KB' : (n / 1048576).toFixed(n < 1e8 ? 1 : 0).replace('.', ',') + ' MB';
  const proteger = protegido === false ? h('button', { class: 'btn ghost small', type: 'button', text: 'Proteger', onclick: async () => {
    const ok = await navigator.storage.persist().catch(() => false);
    toast(ok ? 'Pronto: o navegador não apaga mais os livros e áudios deste aparelho por falta de espaço.' : 'O navegador não deixou agora. Instalar o Caderno como app costuma liberar a proteção.');
    pintaSobre();
  } }) : null;
  box.replaceChildren(
    linha('Versão', versao),
    linha('Funciona sem internet', offline ? 'Sim, guardado neste aparelho' : 'Depois da primeira visita completa'),
    linha('Onde ficam os dados', typeof sync !== 'undefined' && sync.dados ? 'Neste aparelho e no seu GitHub (privado)' : typeof sync !== 'undefined' && sync.token ? 'Neste aparelho e no seu Gist' : 'Só neste aparelho'),
    uso != null ? linha('Espaço usado', mb(uso) + ' com livros, áudios e dados') : null,
    protegido != null ? linha('Armazenamento protegido', protegido ? 'Sim: o navegador não apaga por falta de espaço' : 'Não: pode ser apagado se faltar espaço', proteger) : null,
    linha('Código-fonte', h('a', { href: 'https://github.com/cesteduardo/caderno', target: '_blank', rel: 'noopener', text: 'github.com/cesteduardo/caderno ↗' })),
    linha('Desenvolvido por', h('a', { href: 'https://grbrands.com.br', target: '_blank', rel: 'noopener', text: 'GR Brands ↗' })));
}
function renderAjustes(sec){
  aparMonta($('#ajAparencia'));
  renderSyncCard();
  pintarBackup();
  pintaAtalhos();
  pintaSobre();
  if (sec) requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById('aj-' + sec)?.scrollIntoView({ block: 'start', behavior: 'smooth' })));
}
VIEWS.ajustes = renderAjustes;
/* o índice do alto rola até a seção sem trocar o endereço */
document.querySelectorAll('.aj-indice a').forEach(a => a.addEventListener('click', e => {
  e.preventDefault(); document.querySelector(a.getAttribute('href'))?.scrollIntoView({ block: 'start', behavior: 'smooth' });
}));
/* a lateral acende a seção que está à vista: a última cujo topo já passou de
   um terço da tela (no fim da página, a última de todas). Clicar acende já. */
(() => {
  const links = [...document.querySelectorAll('.aj-indice a')];
  const cards = () => [...document.querySelectorAll('#v-ajustes .aj-card')];
  let travado = 0;
  const marca = id => {
    links.forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + id));
    const on = links.find(a => a.hasAttribute('aria-current'));
    if (on && innerWidth <= 900) on.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  };
  const espia = () => {
    if (currentView !== 'ajustes' || Date.now() < travado) return;
    const cs = cards(), linha = innerHeight / 3;
    const fim = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    let atual = cs[0];
    for (const c of cs) if (c.getBoundingClientRect().top <= linha) atual = c;
    marca((fim ? cs[cs.length - 1] : atual).id);
  };
  addEventListener('scroll', () => requestAnimationFrame(espia), { passive: true });
  links.forEach(a => a.addEventListener('click', () => { travado = Date.now() + 900; marca(a.getAttribute('href').slice(1)); }));
  marca('aj-aparencia');
})();
$('#btnExport').addEventListener('click', () => {
  const data = { tipo: 'caderno', versao: 2, exportado: new Date().toISOString(), rotina: state, estudo: E };
  download(`caderno-${todayKey()}.json`, JSON.stringify(data), 'application/json');
  try { localStorage.setItem('caderno-ultimo-backup', String(Date.now())); } catch (err) {}
  pintarBackup();
  toast('Backup salvo. Os arquivos dos livros e o áudio das aulas não vão junto; ficam neste aparelho.');
});
$('#btnImport').addEventListener('click', () => $('#fileImport').click());
$('#fileImport').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  let d;
  try { d = JSON.parse(await f.text()); } catch (err) { toast('Arquivo inválido: não é um JSON.'); return; }
  const msg = [];
  if (d && d.tipo === 'caderno-estudo' && Array.isArray(d.lessons)){
    let n = 0;
    for (const l of d.lessons){
      const old = E.lessons[l.id];
      if (old && !old.del && (old.u || 0) >= (l.u || 0)) continue;
      for (const sg of l.segs || []) sg.text = trocar(sg.text);
      for (const k of ['summary', 'oneLiner']) if (l[k]) l[k] = trocar(l[k]);
      l.keyPoints = (l.keyPoints || []).map(trocar);
      E.lessons[l.id] = { ...l, u: Math.max(l.u || 0, Date.now()) }; n++;
    }
    saveE(true);
    msg.push(n ? `${plural(n, 'aula importada', 'aulas importadas')}` : 'As aulas já estavam aqui');
  } else {
    const rot = d && d.tipo === 'caderno' ? d.rotina : d && Array.isArray(d.routine) && Array.isArray(d.plans) ? d : null;
    if (rot){ state = mergeStates(state, rot); saveLocal(); save('log'); msg.push('rotina mesclada'); }
    if (d && d.tipo === 'caderno' && d.estudo){ E = mergeE(E, d.estudo); saveE(true); msg.push('estudo mesclado'); }
    if (!msg.length){ toast('Não reconheci este arquivo.'); return; }
  }
  toast(msg.join(' · ') + '.');
  refreshView();
});

/* ---------- Trazer do Caderno antigo ----------
   O primeiro Caderno (grbrands.com.br/caderno) guarda tudo no navegador,
   num endereço que este app não consegue ler. A página levar.html de lá
   lê esses dados e os devolve aqui por postMessage; o resultado se mescla
   com o que já existe, como uma importação (nada é apagado). */
const ORIGEM_ANTIGA = 'https://grbrands.com.br';
function trazerDoAntigo(rot){
  if (!rot || !Array.isArray(rot.routine) || !Array.isArray(rot.plans)){ toast('Não reconheci os dados do Caderno antigo.'); return false; }
  state = mergeStates(state, rot); saveLocal(); save('log');
  toast('Rotina, planos e progresso do Caderno antigo trazidos para cá.');
  refreshView();
  return true;
}
addEventListener('message', (e) => {
  if (e.origin !== ORIGEM_ANTIGA || !e.data || e.data.tipo !== 'caderno-antigo') return;
  trazerDoAntigo(e.data.estado);
});
$('#btnAntigo').addEventListener('click', () => {
  const w = window.open(ORIGEM_ANTIGA + '/caderno/levar.html', 'caderno-antigo', 'width=480,height=560');
  if (!w) toast('O navegador bloqueou a janela. Libere os pop-ups deste site e tente de novo.');
  else toast('Abri o Caderno antigo numa janela: ele manda seus dados para cá sozinho.');
});

/* ---------- Diário no Escritor ---------- */
$('#diaryOpen').addEventListener('click', () => {
  const e = entryFor(viewDay);
  e.diary = $('#diary').value; e.t = Date.now(); save('log');
  openDiary(viewDay);
});

/* ---------- Início ---------- */
(async () => {
  await loadE();
  /* sem sincronização, os ajustes pessoais da rotina valem já (com ela, depois de mesclar com o Gist) */
  /* a rotina do repositório (data/rotina.json) entra antes dos ajustes */
  /* a semente (data/rotina.json) é lida quando ela mudou ou quando há algum ajuste pendente que precise dela */
  if (state.semente !== SEMENTE || AJUSTES.some(([id]) => !(state.ajustes || []).includes(id))) await carregarRotina();
  if (!sync.token){ const a = semearRotina(state), b = ajustesPessoais(state); if (a || b) saveLocal(); }
  afterRemoteMerge = () => { if (currentView === 'aula' && LIVE.l) return; refreshView(); };
  const [v, a] = location.hash.slice(1).split('/');
  go(VIEWS[v] ? v : 'hoje', a && decodeURIComponent(a));
  setSyncStatus(sync.token ? 'ok' : 'off');
  /* atalho do app instalado: ?acao=agora inicia a tarefa de agora */
  const acao = new URLSearchParams(location.search).get('acao');
  if (acao){ history.replaceState(null, '', location.pathname + location.hash); if (acao === 'agora') setTimeout(iniciarAgora, 300); }
  syncNow();
  await resumePending();
  for (const l of live('lessons')) if ((l.pend || []).length && !l.err) for (const ms of l.pend) TQ.add(l.id, ms);
  for (const l of live('lessons')) if (!(l.pend || []).length && l.needFicha) finishFicha(l);
})();

// refreshView da rotina chama VIEWS[v]() sem argumento: a aula aberta continua
const _rv = refreshView;
refreshView = function(){ if (currentView === 'aula'){ renderLesson(curLesson, true); return; } _rv(); };

/* ---------- Barra do topo ----------
   Ir para (Ctrl+O) e Foco à direita; o fio de baixo só aparece depois
   de rolar, como no Escritor. */
/* No celular a ilha fica embaixo, só com as seções; Ir para, Foco e Tema
   sobem para a barra do alto (#topoCel). Os botões são os mesmos: só mudam
   de lugar, e voltam para a ilha quando a tela alarga. */
(() => {
  const extra = $('.nav-extra'), nav = $('.nav'), topo = $('#topoCel .topo-acoes');
  const mq = matchMedia('(max-width: 760px)');
  const lugar = () => { const alvo = mq.matches ? topo : nav; if (extra.parentElement !== alvo) alvo.append(extra); };
  mq.addEventListener('change', lugar);
  lugar();
})();
$('#navIr').addEventListener('click', () => { if ($('#modal').hidden) quickSwitch(); });
$('#navFoco').addEventListener('click', () => focusSetup());
const marcaRolagem = () => document.body.classList.toggle('rolou', scrollY > 4);
addEventListener('scroll', marcaRolagem, { passive: true });
marcaRolagem();

/* ---------- Aparência: tema, cor de destaque e tom do fundo ----------
   Tudo vira atributo no <html> (data-tema, data-cor, data-fundo) e fica
   gravado neste aparelho; o script no <head> do index.html aplica antes
   de pintar. O CSS faz o resto (camada de escolhas no topo do style.css). */
const TEMAS = [['auto', 'sun-moon', 'Auto', 'Tema automático (segue o sistema)'], ['claro', 'sun', 'Claro', 'Tema claro'], ['escuro', 'moon', 'Escuro', 'Tema escuro']];
const CORES = [['azul', 'Azul', '#2b7fff', '#4d9dff'], ['indigo', 'Índigo', '#5b5bd6', '#8583ff'], ['violeta', 'Violeta', '#8e4ad9', '#b98af5'],
  ['rosa', 'Rosa', '#e0367f', '#ff6fa8'], ['vermelho', 'Vermelho', '#e03a3a', '#ff6b66'], ['laranja', 'Laranja', '#d9640b', '#ff9f45'],
  ['verde', 'Verde', '#17914e', '#3fcf7f'], ['petroleo', 'Petróleo', '#0d8a8f', '#3cc8cc'], ['grafite', 'Grafite', '#55555c', '#a7a7ae']];
// a amostra diz a temperatura (no escuro os três tons são quase o mesmo preto)
const FUNDOS = [['neutro', 'Neutro', '#a1a1a8', '#8e8e95'], ['quente', 'Quente', '#d2b48c', '#c8a77c'], ['frio', 'Frio', '#8fa9cc', '#7f9cc4']];
const APAR = { tema: ['caderno-tema', 'auto'], cor: ['caderno-cor', 'azul'], fundo: ['caderno-fundo', 'neutro'] };
const aparLe = k => { try { return localStorage.getItem(APAR[k][0]) || APAR[k][1]; } catch (e) { return APAR[k][1]; } };
function aparGrava(k, v){
  const padrao = v === APAR[k][1];
  try { padrao ? localStorage.removeItem(APAR[k][0]) : localStorage.setItem(APAR[k][0], v); } catch (e) {}
  if (padrao) delete document.documentElement.dataset[k]; else document.documentElement.dataset[k] = v;
  temaPinta();
}
const escuroAtivo = () => document.documentElement.dataset.tema === 'escuro' || (!document.documentElement.dataset.tema && matchMedia('(prefers-color-scheme: dark)').matches);
function temaPinta(){
  const [, icone, , nome] = TEMAS.find(x => x[0] === aparLe('tema')) || TEMAS[0];
  const b = $('#navTema'); b.replaceChildren(ico(icone)); b.title = 'Aparência: ' + nome.toLowerCase() + ', cores'; b.setAttribute('aria-label', 'Aparência');
  if (!document.body.classList.contains('reading')) document.querySelector('meta[name="theme-color"]').content = escuroAtivo() ? '#000000' : (getComputedStyle(document.documentElement).getPropertyValue('--cl-papel').trim() || '#ffffff');
  if (typeof RD !== 'undefined' && RD.eng && RS.theme === 'auto'){ applyRS(); }
  if (aparEl && !aparEl.hidden) aparMonta();
  if (currentView === 'ajustes') aparMonta($('#ajAparencia'));
}

/* o painel: sai de baixo do botão (no celular, do botão na barra de cima) */
let aparEl = null;
function aparMonta(alvo = aparEl){
  const suf = alvo === aparEl ? '' : 'Aj';   // ids distintos no painel e na tela de Ajustes
  const esc = escuroAtivo(), tema = aparLe('tema'), cor = aparLe('cor'), fundo = aparLe('fundo');
  const nome = (lista, v) => (lista.find(x => x[0] === v) || lista[0]);
  /* Tema e Fundo: uma linha cada — nome e valor atual à esquerda, três
     botões compactos à direita (o nome de cada um no title e no leitor de tela) */
  const linha = (rot, valor, id, lista, atual, k, sinal) => h('div', { class: 'apar-linha' },
    h('div', { class: 'apar-nome' }, h('span', { text: rot }), h('b', { text: valor })),
    h('div', { class: 'seg apar-mini', id, role: 'radiogroup', 'aria-label': rot }, lista.map(x =>
      h('button', { type: 'button', class: x[0] === atual ? 'on' : '', role: 'radio', 'aria-checked': String(x[0] === atual), title: x[3] || x[2], 'aria-label': x[2], onclick: () => aparGrava(k, x[0]) }, sinal(x)))));
  const t = nome(TEMAS, tema);
  alvo.replaceChildren(
    linha('Tema', t[0] === 'auto' ? 'Automático' : t[2], 'aparTema' + suf, TEMAS, tema, 'tema', x => ico(x[1])),
    linha('Fundo', nome(FUNDOS, fundo)[1], 'aparFundo' + suf, FUNDOS.map(([v, n, cl, es]) => [v, esc ? es : cl, n]), fundo, 'fundo', x => h('i', { class: 'apar-tom', style: { '--f': x[1] } })),
    h('div', { class: 'apar-sec' },
      h('div', { class: 'apar-nome apar-nome-l' }, h('span', { text: 'Destaque' }), h('b', { text: nome(CORES, cor)[1] })),
      h('div', { class: 'apar-cores', role: 'radiogroup', 'aria-label': 'Cor de destaque' }, CORES.map(([v, n, cl, es]) =>
        h('button', { type: 'button', class: 'apar-cor' + (v === cor ? ' on' : ''), style: { '--c': esc ? es : cl }, title: n, 'aria-label': n, role: 'radio', 'aria-checked': String(v === cor), onclick: () => aparGrava('cor', v) }))))
  );
}
function aparPoe(){
  const r = $('#navTema').getBoundingClientRect(), w = aparEl.offsetWidth, m = 10;
  const x = Math.max(m, Math.min(innerWidth - w - m, r.right - w));
  aparEl.style.left = x + 'px'; aparEl.style.top = (r.bottom + 10) + 'px';
}
function aparFecha(){
  if (!aparEl || aparEl.hidden) return;
  aparEl.hidden = true; $('#navTema').setAttribute('aria-expanded', 'false');
  removeEventListener('pointerdown', aparFora, true); removeEventListener('keydown', aparEsc, true); removeEventListener('resize', aparFecha);
}
const aparFora = e => { if (!aparEl.contains(e.target) && !$('#navTema').contains(e.target)) aparFecha(); };
const aparEsc = e => { if (e.key === 'Escape'){ e.stopPropagation(); aparFecha(); $('#navTema').focus(); } };
function aparAbre(){
  if (!aparEl){ aparEl = h('div', { class: 'apar', id: 'aparencia', role: 'dialog', 'aria-label': 'Aparência' }); aparEl.hidden = true; document.body.append(aparEl); }
  aparEl.hidden = false; aparMonta(); aparPoe();
  $('#navTema').setAttribute('aria-expanded', 'true');
  addEventListener('pointerdown', aparFora, true); addEventListener('keydown', aparEsc, true); addEventListener('resize', aparFecha);
  aparEl.querySelector('.seg .on')?.focus({ preventScroll: true });
}
$('#navTema').setAttribute('aria-haspopup', 'dialog');
$('#navTema').addEventListener('click', () => (aparEl && !aparEl.hidden) ? aparFecha() : aparAbre());
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', temaPinta);
temaPinta();
