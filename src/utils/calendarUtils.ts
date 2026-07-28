export interface CalendarCell {
  day: number;
  isCurrentMonth: boolean;
  date: string;
}

function pad(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function toISO(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function buildMonthGrid(year: number, month: number): CalendarCell[] {
  const firstOfMonth = new Date(year, month, 1);
  // JS getDay(): 0 = Sunday ... 6 = Saturday. We want Monday = 0
  const jsDay = firstOfMonth.getDay();
  const leadingDays = (jsDay + 6) % 7; // number of cells from previous month

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const totalCellsBeforeRound = leadingDays + daysInMonth;
  const totalCells = totalCellsBeforeRound <= 35 ? 35 : 42;

  const cells: CalendarCell[] = [];

  // previous month overflow
  const prevMonthDays = new Date(year, month, 0).getDate();
  for (let i = 0; i < leadingDays; i++) {
    const day = prevMonthDays - leadingDays + 1 + i;
    const date = new Date(year, month - 1, day);
    cells.push({ day, isCurrentMonth: false, date: toISO(date) });
  }

  // current month
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    cells.push({ day, isCurrentMonth: true, date: toISO(date) });
  }

  // next month overflow
  let nextDay = 1;
  while (cells.length < totalCells) {
    const date = new Date(year, month + 1, nextDay);
    cells.push({ day: nextDay, isCurrentMonth: false, date: toISO(date) });
    nextDay++;
  }

  return cells;
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y.slice(2)}`;
}

export function isToday(iso: string): boolean {
  return iso === toISO(new Date());
}

export function isPast(iso: string): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const date = new Date(iso + 'T00:00:00');
  return date.getTime() < today.getTime();
}
