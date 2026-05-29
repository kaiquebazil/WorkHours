import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatMonth, prevMonth, nextMonth } from '../lib/dateUtils';

interface MonthNavigatorProps {
  currentMonth: Date;
  onChange: (date: Date) => void;
  showButtons?: boolean;
}

export function MonthNavigator({ currentMonth, onChange, showButtons = true }: MonthNavigatorProps) {
  return (
    <div className="flex items-center gap-2 sm:gap-4 w-full sm:w-auto">
      {showButtons && (
        <button
          onClick={() => onChange(prevMonth(currentMonth))}
          className="px-3 sm:px-4 py-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition text-sm sm:text-base"
          aria-label="Mês anterior"
        >
          ←
        </button>
      )}
      <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white flex-1">
        {formatMonth(currentMonth)}
      </h2>
      {showButtons && (
        <button
          onClick={() => onChange(nextMonth(currentMonth))}
          className="px-3 sm:px-4 py-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition text-sm sm:text-base"
          aria-label="Próximo mês"
        >
          →
        </button>
      )}
    </div>
  );
}
