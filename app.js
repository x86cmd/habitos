import * as L from './logic.js';

const STORE = 'habitos';
const SUGGESTIONS = ['Me mexer por 30 minutos', 'Ler 10 páginas', 'Na cama até as 23h', 'Sem celular na primeira hora', 'Escrever 3 linhas no diário'];
const MARK_NAMES = ['não feito', 'feito', 'fiz o mínimo'];
const ICONS = ['', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 6L20 5"/></svg>', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19L19 5"/></svg>'];

const $ = (id) => document.getElementById(id);
const narrow = matchMedia('(max-width: 759px)');
const fmt = (d, opts) => d.toLocaleDateString('pt-BR', opts);

let state = load();
let cursor = new Date();
let printing = false;
let editing = null;
let undoState = null;
let toastTimer;

function load() {
  const raw = localStorage.getItem(STORE);
  if (!raw) return L.emptyState();
  try {
    return L.parseBackup(raw);
  } catch {
    localStorage.setItem(`${STORE}-corrompido`, raw); // não perde o original ao salvar por cima
    return L.emptyState();
  }
}

function save() {
  try {
    localStorage.setItem(STORE, JSON.stringify(state));
  } catch {
    toast('Não foi possível salvar neste navegador.');
  }
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function paint(box, mark) {
  box.dataset.mark = mark;
  box.innerHTML = ICONS[mark];
}

const weekMode = () => narrow.matches && !printing;

function totalText(habit) {
  const n = L.monthTotal(state, habit.id, cursor);
  // A semana pode misturar dois meses: diz de qual é o total.
  const month = fmt(cursor, { month: 'short' }).replace('.', '');
  return weekMode() ? `${month} ${n}/${L.monthDays(cursor).length}` : String(n);
}

function cell(habit, day) {
  const key = L.dayKey(day);
  const button = el('button', 'cell');
  const box = el('span', 'box');
  button.type = 'button';
  button.append(box);
  const update = (mark) => {
    paint(box, mark);
    button.setAttribute('aria-label', `${habit.name}, ${fmt(day, { day: 'numeric', month: 'long' })}: ${MARK_NAMES[mark]}`);
  };
  update(L.getMark(state, habit.id, key));
  button.onclick = () => {
    update(L.cycleMark(state, habit.id, key));
    save();
    for (const t of document.querySelectorAll('[data-total]')) {
      if (t.dataset.total === habit.id) t.textContent = totalText(habit);
    }
  };
  return button;
}

function block(days, showTotal) {
  const root = el('div', 'block');
  const head = el('div', 'line days');
  head.append(el('span', 'name'));
  const today = L.dayKey(new Date());
  for (const d of days) {
    const node = el('div', 'day');
    node.append(el('small', '', fmt(d, { weekday: 'narrow' })), String(d.getDate()));
    node.classList.toggle('weekend', d.getDay() % 6 === 0);
    if (L.dayKey(d) === today) {
      node.classList.add('today');
      node.setAttribute('aria-current', 'date');
    }
    head.append(node);
  }
  if (showTotal) head.append(el('span', 'total', 'Total'));
  root.append(head);

  for (const habit of state.habits) {
    const line = el('div', 'line habit');
    const name = el('button', 'name', habit.name);
    name.type = 'button';
    name.title = 'Editar hábito';
    name.onclick = () => openEdit(habit);
    const total = el('span', 'total', totalText(habit));
    total.dataset.total = habit.id;
    total.title = 'Dias feitos no mês, contando os de mínimo';
    const cells = days.map((d) => cell(habit, d));
    if (weekMode()) line.append(name, total, ...cells);
    else line.append(name, ...cells, ...(showTotal ? [total] : []));
    root.append(line);
  }
  return root;
}

function render() {
  const week = weekMode();
  $('title').textContent = `${fmt(cursor, { month: 'long' })} ${cursor.getFullYear()}`;
  $('prev').setAttribute('aria-label', week ? 'Semana anterior' : 'Mês anterior');
  $('next').setAttribute('aria-label', week ? 'Próxima semana' : 'Próximo mês');

  const grid = $('grid');
  grid.className = week ? 'week' : '';
  if (week) {
    const days = L.weekDays(cursor);
    const short = (d) => fmt(d, { day: 'numeric', month: 'short' }).replace('.', '');
    $('range').textContent = `${short(days[0])} a ${short(days[6])}`;
    grid.replaceChildren(block(days, true));
  } else {
    const days = L.monthDays(cursor);
    $('range').textContent = '';
    grid.replaceChildren(block(days.slice(0, 16), false), block(days.slice(16), true));
  }
  grid.hidden = $('empty').hidden = false;
  if (state.habits.length) $('empty').hidden = true;
  else grid.hidden = true;
  $('notes').value = state.notes[L.monthKey(cursor)] ?? '';
}

function addHabit(name) {
  name = name.trim();
  if (!name) return;
  state.habits.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), name });
  save();
  render();
}

function toast(message, previous = null) {
  undoState = previous;
  $('toast').querySelector('span').textContent = message;
  $('toast').querySelector('button').hidden = !previous;
  $('toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, 8000);
}

function openEdit(habit) {
  editing = habit.id;
  $('edit-name').value = habit.name;
  updateMoveButtons();
  $('edit').showModal();
}

function updateMoveButtons() {
  const i = state.habits.findIndex((h) => h.id === editing);
  $('up').disabled = i <= 0;
  $('down').disabled = i === state.habits.length - 1;
}

function move(delta) {
  L.moveHabit(state, editing, delta);
  save();
  render();
  updateMoveButtons();
}

const step = (n) => {
  cursor = weekMode() ? L.addDays(cursor, 7 * n) : L.addMonths(cursor, n);
  render();
};
$('prev').onclick = () => step(-1);
$('next').onclick = () => step(1);
$('today').onclick = () => { cursor = new Date(); render(); };

$('add').onsubmit = (e) => {
  e.preventDefault();
  addHabit($('new-name').value);
  $('new-name').value = '';
  $('new-name').focus();
};
$('notes').oninput = (e) => {
  const key = L.monthKey(cursor);
  if (e.target.value) state.notes[key] = e.target.value;
  else delete state.notes[key];
  save();
};

$('up').onclick = () => move(-1);
$('down').onclick = () => move(1);
$('cancel').onclick = () => $('edit').close();
$('delete').onclick = () => {
  const previous = structuredClone(state);
  const { name } = state.habits.find((h) => h.id === editing);
  L.removeHabit(state, editing);
  save();
  $('edit').close();
  render();
  toast(`"${name}" excluído com o histórico.`, previous);
};
$('edit').querySelector('form').onsubmit = () => {
  const name = $('edit-name').value.trim();
  if (name) state.habits.find((h) => h.id === editing).name = name;
  save();
  render();
};
$('toast').querySelector('button').onclick = () => {
  state = undoState;
  save();
  render();
  $('toast').hidden = true;
};

$('print').onclick = () => window.print();
addEventListener('beforeprint', () => { printing = true; render(); });
addEventListener('afterprint', () => { printing = false; render(); });

$('export').onclick = () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
  const a = el('a');
  a.href = url;
  a.download = `habitos-${L.dayKey(new Date())}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
$('import').onclick = () => $('file').click();
$('file').onchange = async (e) => {
  const [file] = e.target.files;
  e.target.value = '';
  if (!file) return;
  try {
    const next = L.parseBackup(await file.text());
    const previous = state;
    state = next;
    save();
    render();
    toast('Backup aberto. Ele substituiu os dados deste aparelho.', previous);
  } catch {
    toast('Este arquivo não é um backup do Hábitos.');
  }
};

for (const name of SUGGESTIONS) {
  const button = el('button', '', name);
  button.type = 'button';
  button.onclick = () => addHabit(name);
  $('suggestions').append(button);
}
for (const box of document.querySelectorAll('.legend .box')) paint(box, box.dataset.mark);

narrow.onchange = render;
// Outra aba alterou os dados.
addEventListener('storage', (e) => { if (e.key === STORE) { state = load(); render(); } });
// App deixado aberto de um dia para o outro: atualiza o destaque de hoje.
let shownDay = L.dayKey(new Date());
document.addEventListener('visibilitychange', () => {
  const now = L.dayKey(new Date());
  if (document.hidden || now === shownDay) return;
  if (L.dayKey(cursor) === shownDay) cursor = new Date();
  shownDay = now;
  render();
});

render();
navigator.storage?.persist?.();
navigator.serviceWorker?.register('sw.js');
