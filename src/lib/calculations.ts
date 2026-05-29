export interface DayCalculation {
  totalHours: number;
  extraHours50: number;
  extraHours100: number;
  value: number;
}

export function parseTime(time: string): number {
  if (!time || time === '00:00') return 0;
  const [hours, minutes] = time.split(':').map(Number);
  return hours + minutes / 60;
}

export function timeToString(decimalHours: number): string {
  const hours = Math.floor(decimalHours);
  const minutes = Math.round((decimalHours - hours) * 60);
  return `${hours}h ${minutes}m`;
}

export function calculateDayHours(
  entryTime: string,
  exitTime: string,
  lunchExitTime?: string,
  lunchReturnTime?: string,
  hasLunch: boolean = false
): number {
  const entry = parseTime(entryTime);
  const exit = parseTime(exitTime);

  let totalTime = exit - entry;

  if (hasLunch && lunchExitTime && lunchReturnTime) {
    const lunchExit = parseTime(lunchExitTime);
    const lunchReturn = parseTime(lunchReturnTime);
    const lunchDuration = lunchReturn - lunchExit;
    totalTime -= lunchDuration;
  }

  return Math.max(0, totalTime);
}

export function calculateExtras(
  totalHours: number,
  standardHours: number,
  dayOfWeek: number,
  hourlyRate: number,
  workSchedule?: any
): DayCalculation {
  let extraHours50 = 0;
  let extraHours100 = 0;
  let value = 0;

  const schedule = workSchedule?.[String(dayOfWeek)];

  if (schedule?.type === 'holiday') {
    extraHours100 = totalHours;
    value = totalHours * hourlyRate * 2;
  } else if (dayOfWeek === 0) {
    extraHours100 = totalHours;
    value = totalHours * hourlyRate * 2;
  } else if (dayOfWeek === 6) {
    if (totalHours > standardHours) {
      const extra = totalHours - standardHours;
      extraHours50 = extra;
      value = extra * hourlyRate * 1.5;
    }
  } else {
    if (totalHours > standardHours) {
      const extra = totalHours - standardHours;
      extraHours50 = extra;
      value = extra * hourlyRate * 1.5;
    }
  }

  return {
    totalHours,
    extraHours50,
    extraHours100,
    value,
  };
}

export function getDayType(date: Date, holidays: Date[] = []): 'normal' | 'saturday' | 'sunday' | 'holiday' {
  const day = date.getDay();

  if (holidays.some(h => h.toDateString() === date.toDateString())) {
    return 'holiday';
  }

  if (day === 0) return 'sunday';
  if (day === 6) return 'saturday';

  return 'normal';
}

export function getMonthlyStats(
  entries: any[],
  monthlyHours: number,
  hourlyRate: number
) {
  let totalHours = 0;
  let totalExtras50 = 0;
  let totalExtras100 = 0;
  let totalValue = 0;
  let negativeHours = 0;

  entries.forEach(entry => {
    totalHours += entry.total_hours || 0;
    totalExtras50 += entry.extra_hours_50 || 0;
    totalExtras100 += entry.extra_hours_100 || 0;
    totalValue += (entry.extra_hours_50 || 0) * hourlyRate * 1.5;
    totalValue += (entry.extra_hours_100 || 0) * hourlyRate * 2;
  });

  const diff = totalHours - monthlyHours;
  if (diff < 0) {
    negativeHours = Math.abs(diff);
  }

  return {
    totalHours,
    totalExtras50,
    totalExtras100,
    totalValue,
    negativeHours,
    bankHours: diff > 0 ? diff : 0,
  };
}
