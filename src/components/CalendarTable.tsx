import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

interface WorkEntry {
  id: string;
  entry_date: string;
  entry_time: string;
  lunch_exit_time: string | null;
  lunch_return_time: string | null;
  exit_time: string;
  total_hours: number;
  extra_hours_50: number;
  extra_hours_100: number;
  day_type: string;
}

interface CalendarTableProps {
  profile: any;
  entries: WorkEntry[];
  currentMonth: Date;
}

export function CalendarTable({ profile, entries, currentMonth }: CalendarTableProps) {
  const [days, setDays] = useState<any[]>([]);

  useEffect(() => {
    const daysOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
    const firstDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();

    const calendarDays = [];

    for (let i = 0; i < firstDay; i++) {
      calendarDays.push(null);
    }

    for (let day = 1; day <= daysOfMonth; day++) {
      const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
      const dateString = date.toISOString().split('T')[0];
      const dayOfWeek = date.getDay();

      const entry = entries.find(e => e.entry_date === dateString);
      const schedule = profile.work_schedule?.[String(dayOfWeek)] || {};

      calendarDays.push({
        day,
        date: dateString,
        dayOfWeek,
        entry,
        schedule,
      });
    }

    setDays(calendarDays);
  }, [currentMonth, entries, profile.work_schedule]);

  const getDayName = (dayOfWeek: number) => {
    const names = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab'];
    return names[dayOfWeek];
  };

  const getDayTypeBg = (dayOfWeek: number, entry?: WorkEntry) => {
    if (entry) {
      return 'bg-blue-100 dark:bg-blue-900/30 border-blue-300 dark:border-blue-700';
    }

    const schedule = profile.work_schedule?.[String(dayOfWeek)];
    if (schedule?.type === 'holiday') {
      return 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-700';
    }

    return 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700';
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm overflow-x-auto -mx-4 sm:mx-0">
      <table className="w-full border-collapse text-xs sm:text-sm">
        <thead>
          <tr className="bg-slate-100 dark:bg-slate-700 border-b border-slate-200 dark:border-slate-600">
            <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold text-slate-900 dark:text-white text-xs">Dia</th>
            <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold text-slate-900 dark:text-white text-xs hidden sm:table-cell">Colaborador</th>
            <th className="px-1 sm:px-3 py-2 sm:py-3 text-center font-semibold text-slate-900 dark:text-white text-xs">Entrada</th>
            <th className="px-1 sm:px-3 py-2 sm:py-3 text-center font-semibold text-slate-900 dark:text-white text-xs hidden md:table-cell">Saída A.</th>
            <th className="px-1 sm:px-3 py-2 sm:py-3 text-center font-semibold text-slate-900 dark:text-white text-xs hidden md:table-cell">Ret. A.</th>
            <th className="px-1 sm:px-3 py-2 sm:py-3 text-center font-semibold text-slate-900 dark:text-white text-xs">Saída</th>
            <th className="px-1 sm:px-3 py-2 sm:py-3 text-center font-semibold text-slate-900 dark:text-white text-xs">Total</th>
            <th className="px-1 sm:px-3 py-2 sm:py-3 text-center font-semibold text-slate-900 dark:text-white text-xs">Extras</th>
          </tr>
        </thead>
        <tbody>
          {days.map((dayData, idx) => {
            if (!dayData) return null;

            const { day, date, dayOfWeek, entry, schedule } = dayData;
            const isHoliday = schedule.type === 'holiday';
            const bgClass = getDayTypeBg(dayOfWeek, entry);
            const dayName = getDayName(dayOfWeek);

            return (
              <tr
                key={`${date}-${idx}`}
                className={`border-b border-slate-200 dark:border-slate-700 ${bgClass}`}
              >
                <td className="px-2 sm:px-4 py-2 sm:py-3 font-medium text-slate-900 dark:text-white whitespace-nowrap text-xs">
                  {dayName}
                  <br />
                  <span className="text-xs text-slate-600 dark:text-slate-400">
                    {String(day).padStart(2, '0')}/{String(currentMonth.getMonth() + 1).padStart(2, '0')}
                  </span>
                </td>
                <td className="px-2 sm:px-4 py-2 sm:py-3 text-slate-600 dark:text-slate-400 hidden sm:table-cell text-xs">
                  {profile.name}
                </td>
                <td className="px-1 sm:px-3 py-2 sm:py-3 text-center font-mono text-slate-900 dark:text-white text-xs">
                  {isHoliday ? (
                    <span className="text-green-600 dark:text-green-400 font-bold text-xs">FER</span>
                  ) : entry ? (
                    <span className="bg-cyan-200 dark:bg-cyan-700 px-1 sm:px-2 py-1 rounded text-cyan-900 dark:text-cyan-100 font-semibold text-xs">
                      {entry.entry_time}
                    </span>
                  ) : (
                    '-'
                  )}
                </td>
                <td className="px-1 sm:px-3 py-2 sm:py-3 text-center font-mono text-slate-900 dark:text-white hidden md:table-cell text-xs">
                  {entry?.lunch_exit_time ? (
                    <span className="bg-cyan-200 dark:bg-cyan-700 px-1 sm:px-2 py-1 rounded text-cyan-900 dark:text-cyan-100 font-semibold text-xs">
                      {entry.lunch_exit_time}
                    </span>
                  ) : (
                    '-'
                  )}
                </td>
                <td className="px-1 sm:px-3 py-2 sm:py-3 text-center font-mono text-slate-900 dark:text-white hidden md:table-cell text-xs">
                  {entry?.lunch_return_time ? (
                    <span className="bg-cyan-200 dark:bg-cyan-700 px-1 sm:px-2 py-1 rounded text-cyan-900 dark:text-cyan-100 font-semibold text-xs">
                      {entry.lunch_return_time}
                    </span>
                  ) : (
                    '-'
                  )}
                </td>
                <td className="px-1 sm:px-3 py-2 sm:py-3 text-center font-mono text-slate-900 dark:text-white text-xs">
                  {entry ? (
                    <span className="bg-cyan-200 dark:bg-cyan-700 px-1 sm:px-2 py-1 rounded text-cyan-900 dark:text-cyan-100 font-semibold">
                      {entry.exit_time}
                    </span>
                  ) : (
                    '-'
                  )}
                </td>
                <td className="px-1 sm:px-3 py-2 sm:py-3 text-center font-mono font-semibold text-slate-900 dark:text-white text-xs">
                  {entry ? (
                    <span className="bg-slate-200 dark:bg-slate-600 px-1 sm:px-2 py-1 rounded">
                      {entry.total_hours.toFixed(2)}h
                    </span>
                  ) : (
                    '-'
                  )}
                </td>
                <td className="px-1 sm:px-3 py-2 sm:py-3 text-center font-mono text-slate-900 dark:text-white text-xs">
                  {entry ? (
                    <div className="space-y-0.5 sm:space-y-1">
                      {entry.extra_hours_50 > 0 && (
                        <div className="bg-blue-200 dark:bg-blue-700 px-1 py-0.5 rounded text-blue-900 dark:text-blue-100 font-semibold text-xs">
                          +{entry.extra_hours_50.toFixed(1)}h
                        </div>
                      )}
                      {entry.extra_hours_100 > 0 && (
                        <div className="bg-purple-200 dark:bg-purple-700 px-1 py-0.5 rounded text-purple-900 dark:text-purple-100 font-semibold text-xs">
                          +{entry.extra_hours_100.toFixed(1)}h
                        </div>
                      )}
                      {entry.extra_hours_50 === 0 && entry.extra_hours_100 === 0 && (
                        <span className="text-slate-500 dark:text-slate-400 text-xs">-</span>
                      )}
                    </div>
                  ) : (
                    '-'
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
