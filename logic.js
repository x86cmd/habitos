// Regras do app, sem DOM: datas, marcações e validação de backup.

export const EMPTY = 0, DONE = 1, MINIMUM = 2;

const pad = (n) => String(n).padStart(2, '0');
export const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const monthKey = (d) => dayKey(d).slice(0, 7);

export const emptyState = () => ({ version: 1, habits: [], marks: {}, notes: {} });

export function monthDays(d) {
  const y = d.getFullYear(), m = d.getMonth();
  const count = new Date(y, m + 1, 0).getDate();
  return Array.from({ length: count }, (_, i) => new Date(y, m, i + 1));
}

/** Semana de domingo a sábado que contém a data. */
export function weekDays(d) {
  return Array.from({ length: 7 }, (_, i) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate() - d.getDay() + i));
}

/** Soma meses sem pular mês curto (31 jan + 1 = 28 fev). */
export function addMonths(d, n) {
  const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate();
  return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last));
}

export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

export const getMark = (state, habitId, key) => state.marks[key]?.[habitId] ?? EMPTY;

/** Vazio → feito → mínimo → vazio. Devolve a nova marca. */
export function cycleMark(state, habitId, key) {
  const next = (getMark(state, habitId, key) + 1) % 3;
  if (next === EMPTY) {
    delete state.marks[key][habitId];
    if (!Object.keys(state.marks[key]).length) delete state.marks[key];
  } else {
    (state.marks[key] ??= {})[habitId] = next;
  }
  return next;
}

/** Dias do mês em que o hábito foi feito, incluindo os de "fiz o mínimo". */
export const monthTotal = (state, habitId, d) =>
  monthDays(d).filter((day) => getMark(state, habitId, dayKey(day)) !== EMPTY).length;

export function removeHabit(state, habitId) {
  state.habits = state.habits.filter((h) => h.id !== habitId);
  for (const key of Object.keys(state.marks)) {
    delete state.marks[key][habitId];
    if (!Object.keys(state.marks[key]).length) delete state.marks[key];
  }
}

export function moveHabit(state, habitId, delta) {
  const from = state.habits.findIndex((h) => h.id === habitId);
  const to = from + delta;
  if (from < 0 || to < 0 || to >= state.habits.length) return;
  state.habits.splice(to, 0, ...state.habits.splice(from, 1));
}

/** Lê um backup e devolve só o que é válido; lança erro se não for um backup. */
export function parseBackup(text) {
  const data = JSON.parse(text);
  if (data?.version !== 1 || !Array.isArray(data.habits)) throw new Error('Formato desconhecido');
  const state = emptyState();
  const ids = new Set();
  for (const h of data.habits) {
    if (typeof h?.id !== 'string' || typeof h.name !== 'string' || !h.name.trim() || ids.has(h.id)) continue;
    ids.add(h.id);
    state.habits.push({ id: h.id, name: h.name.trim() });
  }
  for (const [key, marks] of Object.entries(data.marks ?? {})) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) continue;
    const valid = Object.entries(marks ?? {}).filter(([id, v]) => ids.has(id) && (v === DONE || v === MINIMUM));
    if (valid.length) state.marks[key] = Object.fromEntries(valid);
  }
  for (const [key, note] of Object.entries(data.notes ?? {})) {
    if (/^\d{4}-\d{2}$/.test(key) && typeof note === 'string') state.notes[key] = note;
  }
  return state;
}
