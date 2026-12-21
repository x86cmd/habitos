const MONTHS = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];
const WEEKDAY_LETTERS = ["D", "S", "T", "Q", "Q", "S", "S"];

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function toDayKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function toMonthKey(date: Date): string {
  return toDayKey(date).slice(0, 7);
}

export function getMonthDays(date: Date): Date[] {
  const year = date.getFullYear();
  const month = date.getMonth();
  const count = new Date(year, month + 1, 0).getDate();
  return Array.from({ length: count }, (_, index) => new Date(year, month, index + 1));
}

export function addDays(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
}

/** Semana de domingo a sábado que contém a data. */
export function getWeekDays(date: Date): Date[] {
  return Array.from({ length: 7 }, (_, index) => addDays(date, index - date.getDay()));
}

/** Soma meses sem pular mês curto (31 jan + 1 = 28 fev). */
export function addMonths(date: Date, amount: number): Date {
  const year = date.getFullYear();
  const month = date.getMonth() + amount;
  const lastDay = new Date(year, month + 1, 0).getDate();
  return new Date(year, month, Math.min(date.getDate(), lastDay));
}

export function isWeekend(date: Date): boolean {
  return date.getDay() === 0 || date.getDay() === 6;
}

export function getWeekdayLetter(date: Date): string {
  return WEEKDAY_LETTERS[date.getDay()];
}

/** "Janeiro 2027" */
export function formatMonthTitle(date: Date): string {
  const name = MONTHS[date.getMonth()];
  return `${name[0].toUpperCase()}${name.slice(1)} ${date.getFullYear()}`;
}

/** "jan" */
export function formatShortMonth(date: Date): string {
  return MONTHS[date.getMonth()].slice(0, 3);
}

/** "5 de janeiro" */
export function formatLongDay(date: Date): string {
  return `${date.getDate()} de ${MONTHS[date.getMonth()]}`;
}

/** "27 dez a 2 jan" */
export function formatRange(days: Date[]): string {
  const [first, last] = [days[0], days[days.length - 1]];
  return `${first.getDate()} ${formatShortMonth(first)} a ${last.getDate()} ${formatShortMonth(last)}`;
}
