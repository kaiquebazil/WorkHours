import { Checkbox, TimeInput, NumberInput, Select } from './ui/Input';
import { WORK_TYPES } from '../lib/constants';
import { DAY_NAMES } from '../lib/constants';

interface DayScheduleCardProps {
  day: number;
  schedule: {
    start: string;
    end: string;
    lunch: boolean;
    hours: number;
    type: 'work' | 'holiday';
  };
  onChange: (field: string, value: any) => void;
  compact?: boolean;
}

export function DayScheduleCard({ day, schedule, onChange, compact = false }: DayScheduleCardProps) {
  return (
    <div className={`bg-slate-50 dark:bg-slate-700 p-4 rounded-lg ${compact ? '' : 'space-y-2'}`}>
      <div className={`flex items-center justify-between ${compact ? 'mb-2' : ''}`}>
        <label className={`font-medium text-slate-900 dark:text-white ${compact ? 'text-sm' : ''}`}>
          {DAY_NAMES[day]}
        </label>
        <Select
          value={schedule.type}
          onChange={(e) => onChange('type', e.target.value)}
          options={WORK_TYPES}
          className={`text-sm px-3 py-1 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white ${
            compact ? 'w-24' : ''
          }`}
        />
      </div>

      {schedule.type === 'work' && (
        <div className={`space-y-${compact ? '1' : '2'}`}>
          <div className={`grid grid-cols-3 gap-${compact ? '1' : '2'}`}>
            <TimeInput
              label={compact ? 'Ent.' : 'Entrada'}
              value={schedule.start}
              onChange={(e) => onChange('start', e.target.value)}
            />
            <TimeInput
              label={compact ? 'Saí.' : 'Saída'}
              value={schedule.end}
              onChange={(e) => onChange('end', e.target.value)}
            />
            <NumberInput
              label={compact ? 'H' : 'Horas'}
              value={schedule.hours}
              onChange={(e) => onChange('hours', parseFloat(e.target.value))}
              step="0.5"
            />
          </div>
          <Checkbox
            checked={schedule.lunch}
            onChange={(e) => onChange('lunch', e.target.checked)}
            label={compact ? 'Almoço' : 'Com intervalo de almoço'}
          />
        </div>
      )}
    </div>
  );
}
