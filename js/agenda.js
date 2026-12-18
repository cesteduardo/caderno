/* Agenda do dia: os horários fixos do dono do Caderno (o app é pessoal desde
   27/11/2026, então a agenda pode ficar no código). state.perfil.agenda, se
   existir, tem a palavra final.
   hora/fim em "HH:MM"; dias = 0 (dom) a 6 (sáb), sem dias = todos;
   desde = primeiro dia em que o bloco vale (YYYY-MM-DD). */
const UTEIS = [1, 2, 3, 4, 5];
const AGENDA = [
  { hora: '05:30', nome: 'Acordar' },
  { hora: '05:40', nome: 'Terço' },
  { hora: '06:05', nome: 'Bíblia' },
  { hora: '06:30', nome: 'Literatura' },
  { hora: '06:55', nome: 'Espresso e música' },
  { hora: '07:10', fim: '08:10', nome: 'Aula da EFESC' },
  { hora: '08:10', fim: '08:25', nome: 'Escrever' },
  { hora: '09:55', fim: '10:00', nome: 'Preparar para sair', dias: UTEIS },
  { hora: '10:00', fim: '10:21', nome: 'Caminhada para o trabalho', dias: UTEIS },
  { hora: '10:30', fim: '21:30', nome: 'Trabalho', dias: UTEIS, desde: '2026-11-27' },
];

/* De onde vem a agenda: os horários das tarefas da rotina (editáveis em
   Rotina → Editar rotina), com os marcos que não são tarefa (Acordar).
   Sem nenhuma tarefa com horário, vale state.perfil.agenda ou a lista acima. */
const MARCOS = [{ hora: '05:00', nome: 'Acordar' }];
const somaHora = (hhmm, min) => { const t = paraMin(hhmm) + (min || 0); return String(Math.floor(t / 60) % 24).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
const agendaBase = () => {
  const comHora = (state.routine || []).filter(t => /^\d{1,2}:\d{2}$/.test(t.at || ''));
  if (comHora.length) return [...MARCOS.map(m => ({ ...m, marco: true })), ...comHora.map(t => ({ hora: t.at, fim: somaHora(t.at, t.min), nome: t.name, dias: t.days, area: t.area, id: t.id }))];
  return (state.perfil && Array.isArray(state.perfil.agenda) && state.perfil.agenda.length) ? state.perfil.agenda : AGENDA;
};
const paraMin = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
const fmtHora = s => { const [h, m] = s.split(':').map(Number); return h + 'h' + (m ? String(m).padStart(2, '0') : ''); };

// blocos do dia, em ordem, cada um com início e fim em minutos
function agendaDoDia(dia){
  const wd = fromKey(dia).getDay();
  const itens = agendaBase()
    .filter(b => (!b.dias || b.dias.includes(wd)) && (!b.desde || dia >= b.desde))
    .slice().sort((a, b) => paraMin(a.hora) - paraMin(b.hora));
  return itens.map((b, i) => {
    const ini = paraMin(b.hora);
    const prox = itens[i + 1] ? paraMin(itens[i + 1].hora) : ini + 15;
    return { ...b, ini, fimMin: b.fim ? paraMin(b.fim) : Math.max(ini, prox) };
  });
}

function renderAgenda(){
  const box = $('#agenda');
  if (!box || AG.arrastando) return;
  const itens = agendaDoDia(viewDay);
  box.hidden = !itens.length;
  if (!itens.length) return;
  const agora = new Date(), hoje = viewDay === todayKey();
  const m = agora.getHours() * 60 + agora.getMinutes();
  /* Blocos: cada um com a cor da área, a faixa de horário e a duração. O
     de agora ganha contorno, o tempo que falta e uma barra que enche; os
     que passaram ficam apagados; blocos longos (Trabalho) ocupam duas casas. */
  const dur = min => min >= 60 ? `${Math.floor(min / 60)} h${min % 60 ? ' ' + (min % 60) + ' min' : ''}` : `${min} min`;
  const lista = h('ol', { class: 'ag-blocos' }, ...itens.map(b => {
    const estado = !hoje ? '' : b.marco ? (m >= b.ini ? ' passou' : '') : m >= b.fimMin ? ' passou' : m >= b.ini ? ' agora' : '';
    const total = b.fimMin - b.ini;
    const agora = estado === ' agora';
    const cor = b.area && typeof areaById === 'function' ? { '--c': areaById(b.area).color } : null;
    /* cronômetro da tarefa (rotina.js): ▶ no bloco; em andamento, o tempo e a barra seguem o cronômetro */
    const log = (state.log[viewDay] && state.log[viewDay].done) || {};
    const feito = b.id && b.id in log;
    const run = b.id && hoje && !feito && typeof corrida === 'function' ? corrida(viewDay)[b.id] : null, rodando = !!(run && run.ini);
    const play_ = b.id && hoje && !feito ? h('button', { class: 'ag-play' + (rodando ? ' on' : ''), type: 'button', title: rodando ? 'Pausar' : run ? 'Continuar' : 'Iniciar: conta o tempo da tarefa', 'aria-label': rodando ? 'Pausar' : run ? 'Continuar' : 'Iniciar',
      onclick: () => rodando ? pausarTarefa(b.id) : iniciarTarefa(b.id) }, ico(rodando ? 'pause' : 'play')) : null;
    const tarefa = b.id && state.routine.find(t => t.id === b.id);
    return h('li', { 'data-id': b.id || null, title: b.id ? 'Arraste para mudar a ordem do dia' : null, class: 'ag-bloco' + estado + (b.marco ? ' marco' : '') + (total >= 180 ? ' longo' : '') + (feito ? ' feito' : '') + (run ? ' crono' : '') + (rodando ? ' rodando' : ''), style: cor, 'data-crono': run ? b.id : null },
      h('span', { class: 'ag-hora', text: b.fim ? `${fmtHora(b.hora)} – ${fmtHora(b.fim)}` : fmtHora(b.hora) }),
      h('span', { class: 'ag-nome', text: b.nome }),
      b.marco ? null : run ? h('span', { class: 'ag-dur crono-txt', text: '' })
        : h('span', { class: 'ag-dur', text: feito ? `Feito · ${log[b.id].min} min` : agora ? `Agora · faltam ${dur(b.fimMin - m)}` : dur(total) }),
      /* a grade mostra o tempo; agir (▶, marcar) é na lista de tarefas e no bloco Agora */
      run ? h('i', { class: 'ag-barra' }) : agora && !feito ? h('i', { class: 'ag-barra relogio', style: { '--p': String(Math.min(1, (m - b.ini) / Math.max(1, total))) } }) : null);
  }));
  const ini = itens[0], fim = itens[itens.length - 1];
  /* Resumo, na linguagem do cabeçalho do Hoje: o que é Agora (grande),
     a linha do dia (cada bloco na sua cor, largura pela duração, o que
     passou apagado e um marcador da hora) e o que vem Depois. A grade de
     blocos, que se arrasta para reorganizar o dia, fica em "Todos os blocos". */
  const tarefas = itens.filter(b => !b.marco);
  const log = (state.log[viewDay] && state.log[viewDay].done) || {};
  /* avançar a hora: arrastar na linha do dia (ou as setas do teclado) mostra o
     que acontece em outro horário; vale também para os outros dias */
  if (AG.verDia !== viewDay){ AG.ver = null; AG.verDia = viewDay; }
  const vendo = AG.ver != null, ref = vendo ? AG.ver : hoje ? m : null;
  const atual = ref != null ? tarefas.find(b => ref >= b.ini && ref < b.fimMin) : null;
  const prox = ref != null ? tarefas.find(b => b.ini > ref) : tarefas[0];
  const dIni = ini.ini, dFim = Math.max(...itens.map(b => b.fimMin)), span = Math.max(1, dFim - dIni);
  const pos = min => ((min - dIni) / span * 100).toFixed(2) + '%';
  const corDe = b => b.area && typeof areaById === 'function' ? areaById(b.area).color : 'var(--r3)';
  const em = min => min < 60 ? `em ${min} min` : `em ${dur(min)}`;
  const playDe = b => {
    if (!b || !b.id || !hoje || b.id in log) return null;
    const run = typeof corrida === 'function' ? corrida(viewDay)[b.id] : null, rodando = !!(run && run.ini);
    return h('button', { class: 'ag-play ag-play-g' + (rodando ? ' on' : ''), type: 'button', style: { '--c': corDe(b) },
      title: rodando ? 'Pausar' : run ? 'Continuar' : 'Iniciar: conta o tempo da tarefa', 'aria-label': (rodando ? 'Pausar ' : run ? 'Continuar ' : 'Iniciar ') + b.nome,
      onclick: () => rodando ? pausarTarefa(b.id) : iniciarTarefa(b.id) }, ico(rodando ? 'pause' : 'play'));
  };
  const runAtual = atual && atual.id && typeof corrida === 'function' ? corrida(viewDay)[atual.id] : null;
  const agoraEl = h('div', { class: 'ag-agora' + (atual ? '' : ' livre'), style: atual ? { '--c': corDe(atual) } : null, 'data-crono': runAtual ? atual.id : null },
    h('div', { class: 'ag-agora-txt' },
      h('span', { class: 'ag-rot', text: vendo ? `Às ${fmtMin(ref)}` + (atual ? '' : ', livre') : ref == null ? 'Neste dia' : atual ? 'Agora' : prox ? 'Livre agora' : 'Dia encerrado' }),
      h('b', { text: atual ? atual.nome : prox ? (ref != null ? 'Próximo: ' : 'Começa com ') + prox.nome : vendo ? 'Nada depois desta hora' : 'Tudo o que estava na agenda passou' }),
      h('span', { class: 'ag-meta' + (runAtual && !vendo ? ' crono-txt' : ''), text: runAtual && !vendo ? '' : atual
        ? `${fmtHora(atual.hora)} – ${fmtHora(atual.fim || atual.hora)} · ${vendo ? 'faltariam' : 'faltam'} ${dur(atual.fimMin - ref)}`
        : prox ? `às ${fmtHora(prox.hora)}${ref != null ? ' · ' + em(prox.ini - ref) : ''}` : `${fmtHora(ini.hora)} às ${fmtHora(fim.fim || fim.hora)}` }),
      vendo ? h('button', { class: 'ag-voltar', type: 'button', text: hoje ? 'Voltar para agora' : 'Ver o dia todo', onclick: () => { AG.ver = null; renderAgenda(); } }) : null),
    vendo ? null : playDe(atual || (hoje ? prox : null)));
  const linha = h('div', { class: 'ag-linha' + (vendo ? ' vendo' : ''), role: 'slider', tabindex: '0', 'aria-label': 'Hora na linha do dia: arraste ou use as setas',
      'aria-valuemin': String(dIni), 'aria-valuemax': String(dFim), 'aria-valuenow': String(ref != null ? Math.max(dIni, Math.min(dFim, ref)) : dIni),
      'aria-valuetext': ref != null ? fmtMin(ref) : 'início do dia', 'data-ini': String(dIni), 'data-fim': String(dFim) },
    ...tarefas.map(b => h('i', { class: 'ag-seg' + (ref != null && ref >= b.fimMin ? ' passou' : '') + (b === atual ? ' agora' : '') + (b.id in log ? ' feito' : ''),
      title: `${fmtHora(b.hora)} – ${fmtHora(b.fim || b.hora)} · ${b.nome}`, style: { left: pos(b.ini), width: `calc(${((b.fimMin - b.ini) / span * 100).toFixed(2)}% - 2px)`, '--c': corDe(b) } })),
    ref != null && ref >= dIni && ref <= dFim ? h('i', { class: 'ag-marca' + (vendo ? ' vendo' : ''), style: { left: pos(ref) } }, vendo ? h('span', { text: fmtMin(ref) }) : null) : null);
  const horas = h('div', { class: 'ag-horas', 'aria-hidden': 'true' },
    h('span', { text: fmtHora(ini.hora) }), h('span', { text: fmtHora(somaHora(ini.hora, Math.round(span / 2 / 30) * 30)) }), h('span', { text: fmtHora(fim.fim || fim.hora) }));
  const depois = atual && prox ? h('p', { class: 'ag-depois' }, h('span', { text: 'Depois' }), ` ${prox.nome} às ${fmtHora(prox.hora)}`) : null;
  let aberta = false; try { aberta = localStorage.getItem('caderno-agenda-aberta') === '1'; } catch (e) {}
  const todos = h('details', { class: 'ag-todos', open: aberta, ontoggle: e => { try { localStorage.setItem('caderno-agenda-aberta', e.currentTarget.open ? '1' : '0'); } catch (err) {} } },
    h('summary', {}, h('span', { text: `Todos os blocos · ${tarefas.length}` }), h('span', { class: 'ag-dica', text: 'arraste para reorganizar' }), ico('chevron-down')),
    lista);
  /* retroceder e avançar as horas: de hora cheia em hora cheia; o centro
     mostra a hora vista e, num toque, volta para agora */
  const passo = dir => {
    const base = ref != null ? ref : dIni;
    const v = dir > 0 ? (Math.floor(base / 60) + 1) * 60 : (Math.ceil(base / 60) - 1) * 60;
    AG.ver = Math.max(dIni, Math.min(dFim, v)); renderAgenda();
  };
  const passos = h('div', { class: 'ag-passo', role: 'group', 'aria-label': 'Mudar a hora da agenda' },
    h('button', { class: 'round', type: 'button', title: 'Uma hora antes', 'aria-label': 'Uma hora antes', disabled: ref != null && ref <= dIni, onclick: () => passo(-1) }, ico('chevron-left')),
    h('button', { class: 'ag-passo-hora' + (vendo ? ' vendo' : ''), type: 'button', title: vendo ? (hoje ? 'Voltar para agora' : 'Ver o dia todo') : 'A hora de agora',
      onclick: () => { AG.ver = null; renderAgenda(); } }, vendo ? fmtMin(ref) : hoje ? 'Agora' : 'Dia todo'),
    h('button', { class: 'round', type: 'button', title: 'Uma hora depois', 'aria-label': 'Uma hora depois', disabled: ref != null && ref >= dFim, onclick: () => passo(1) }, ico('chevron-right')));
  box.replaceChildren(
    h('div', { class: 'card-head' }, h('h2', { text: 'Agenda' }), passos),
    agoraEl, linha, horas, depois, todos);
  if (typeof tiqueTarefa === 'function') tiqueTarefa();   // relógio do cronômetro já preenchido
  arrastoAgenda(lista);
  if (AG.focoLinha){ AG.focoLinha = false; linha.focus({ preventScroll: true }); }
}
const fmtMin = min => { min = Math.max(0, Math.min(1439, Math.round(min))); const h_ = Math.floor(min / 60), mm = min % 60; return h_ + 'h' + (mm ? String(mm).padStart(2, '0') : ''); };

/* ---------- avançar a hora na linha do dia ----------
   Tocar ou arrastar na linha move o marcador (de 5 em 5 min); as setas andam
   15 min, Home/End vão ao começo e ao fim, Esc volta para agora. A linha é
   redesenhada a cada passo, então o arrasto segue pela janela, não pelo nó. */
function agMinDoPonto(x){
  const l = document.querySelector('#agenda .ag-linha'); if (!l) return null;
  const r = l.getBoundingClientRect(), a = +l.dataset.ini, b = +l.dataset.fim;
  const p = Math.max(0, Math.min(1, (x - r.left) / r.width));
  return Math.round((a + p * (b - a)) / 5) * 5;
}
document.addEventListener('pointerdown', e => {
  const l = e.target.closest && e.target.closest('#agenda .ag-linha'); if (!l || e.button > 0) return;
  e.preventDefault();
  const passo = ev => { const v = agMinDoPonto(ev.clientX); if (v != null && v !== AG.ver){ AG.ver = v; renderAgenda(); } };
  passo(e);
  const fim = () => { removeEventListener('pointermove', passo); removeEventListener('pointerup', fim); removeEventListener('pointercancel', fim); };
  addEventListener('pointermove', passo); addEventListener('pointerup', fim); addEventListener('pointercancel', fim);
});
document.addEventListener('keydown', e => {
  const l = e.target.closest && e.target.closest('#agenda .ag-linha'); if (!l) return;
  const a = +l.dataset.ini, b = +l.dataset.fim, agora = new Date(), mReal = agora.getHours() * 60 + agora.getMinutes();
  const base = AG.ver != null ? AG.ver : (viewDay === todayKey() ? mReal : a);
  const v = { ArrowRight: base + 15, ArrowUp: base + 15, ArrowLeft: base - 15, ArrowDown: base - 15, Home: a, End: b }[e.key];
  if (e.key === 'Escape'){ if (AG.ver == null) return; e.preventDefault(); e.stopPropagation(); AG.ver = null; AG.focoLinha = true; renderAgenda(); return; }
  if (v == null) return;
  e.preventDefault(); AG.ver = Math.max(a, Math.min(b, Math.round(v / 5) * 5)); AG.focoLinha = true; renderAgenda();
});

/* ---------- arrastar blocos ----------
   Mouse: clicar e arrastar. Dedo: segurar um instante (para não brigar com a
   rolagem da página) e arrastar. Ao soltar sobre outro bloco, a tarefa vai
   para antes ou depois dele (pela metade em que o dedo está) e os horários
   se reorganizam (moverNoDia, em rotina.js): cada tarefa mantém a duração e
   os intervalos ficam. O Acordar não é tarefa e não se move. */
const AG = { arrastando: false };
function arrastoAgenda(ol){
  ol.addEventListener('pointerdown', e => {
    const li = e.target.closest('.ag-bloco[data-id]');
    if (!li || e.target.closest('button') || e.button > 0 || typeof moverNoDia !== 'function') return;
    const toque = e.pointerType !== 'mouse';
    const x0 = e.clientX, y0 = e.clientY;
    let ativo = false, timer = 0, alvo = null, depois = false;
    const bloqueia = ev => ev.preventDefault();
    const limpa = () => ol.querySelectorAll('.alvo-antes,.alvo-depois').forEach(x => x.classList.remove('alvo-antes', 'alvo-depois'));
    const ativa = () => {
      ativo = true; AG.arrastando = true;
      li.classList.add('arrastando'); ol.classList.add('arrastando');
      document.addEventListener('touchmove', bloqueia, { passive: false });
      try { navigator.vibrate && navigator.vibrate(12); } catch (err) {}
    };
    const move = ev => {
      const dx = ev.clientX - x0, dy = ev.clientY - y0;
      if (!ativo){
        if (toque){ if (Math.hypot(dx, dy) > 9) fim(); return; }   // dedo andou antes do tempo: é rolagem
        if (Math.hypot(dx, dy) < 6) return;
        ativa();
      }
      ev.preventDefault();
      li.style.transform = `translate(${dx}px,${dy}px) scale(1.03)`;
      li.style.pointerEvents = 'none';
      const sob = document.elementFromPoint(ev.clientX, ev.clientY);
      li.style.pointerEvents = '';
      const o = sob && sob.closest('.ag-bloco[data-id]');
      limpa();
      alvo = o && o !== li && ol.contains(o) ? o : null;
      if (alvo){ const r = alvo.getBoundingClientRect(); depois = ev.clientX > r.left + r.width / 2; alvo.classList.add(depois ? 'alvo-depois' : 'alvo-antes'); }
    };
    const fim = () => {
      clearTimeout(timer);
      removeEventListener('pointermove', move); removeEventListener('pointerup', fim); removeEventListener('pointercancel', fim);
      document.removeEventListener('touchmove', bloqueia);
      li.style.transform = ''; li.classList.remove('arrastando'); ol.classList.remove('arrastando'); limpa();
      const era = ativo; ativo = false; AG.arrastando = false;
      if (!era) return;
      /* o clique que vem depois de soltar não conta */
      const engole = ev => { ev.stopPropagation(); ev.preventDefault(); };
      addEventListener('click', engole, { capture: true, once: true });
      setTimeout(() => removeEventListener('click', engole, true), 300);
      if (!alvo) return;
      const ids = [...ol.querySelectorAll('.ag-bloco[data-id]')].map(x => x.dataset.id);
      const de = ids.indexOf(li.dataset.id);
      let para = ids.indexOf(alvo.dataset.id) + (depois ? 1 : 0);
      if (de < para) para--;
      if (moverNoDia(li.dataset.id, para)){
        const nome = (li.querySelector('.ag-nome') || {}).textContent || 'Tarefa';
        toast(`${nome}: novo horário no dia. Os outros blocos se ajustaram.`);
      }
    };
    if (toque) timer = setTimeout(ativa, 320);
    addEventListener('pointermove', move, { passive: false });
    addEventListener('pointerup', fim);
    addEventListener('pointercancel', fim);
  });
}

// o "Agora" anda sozinho enquanto a aba Hoje está aberta
setInterval(() => {
  if (document.visibilityState === 'visible' && $('#v-hoje') && $('#v-hoje').classList.contains('on')) renderAgenda();
}, 60e3);
