export function getMonthDateRange(date: Date) {
  const start = new Date(date.getFullYear(), date.getMonth(), 1);
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  return { start, end };
}

export function getDaysInMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

export function getFirstDayOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
}

export function formatMonth(date: Date, locale = 'pt-BR') {
  return date.toLocaleDateString(locale, { month: 'short', year: 'numeric' });
}

export function formatDate(date: string | Date, locale = 'pt-BR') {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString(locale);
}

export function prevMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth() - 1);
}

export function nextMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth() + 1);
}
