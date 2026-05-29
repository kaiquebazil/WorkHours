import { useState, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { calculateDayHours, calculateExtras, getDayType } from '../lib/calculations';
import { X } from 'lucide-react';

interface WorkEntryFormProps {
  profile: any;
  onClose: () => void;
  onSaved: () => void;
}

export function WorkEntryForm({ profile, onClose, onSaved }: WorkEntryFormProps) {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [entryTime, setEntryTime] = useState('');
  const [lunchExitTime, setLunchExitTime] = useState('');
  const [lunchReturnTime, setLunchReturnTime] = useState('');
  const [exitTime, setExitTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<any>(null);

  const dayInfo = useMemo(() => {
    const d = new Date(date);
    const dayOfWeek = d.getDay();
    const dayNames = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    const schedule = (profile.work_schedule?.[String(dayOfWeek)] as any) || {};

    return {
      dayOfWeek,
      dayName: dayNames[dayOfWeek],
      schedule,
      isHoliday: schedule.type === 'holiday'
    };
  }, [date, profile.work_schedule]);

  const standardHours = dayInfo.schedule.hours || 8;

  const handlePreview = () => {
    if (!entryTime || !exitTime) return;

    const totalHours = calculateDayHours(
      entryTime,
      exitTime,
      lunchExitTime || undefined,
      lunchReturnTime || undefined,
      dayInfo.schedule.lunch
    );

    const hourlyRate = profile.monthly_salary / profile.monthly_hours;

    const calc = calculateExtras(totalHours, standardHours, dayInfo.dayOfWeek, hourlyRate, profile.work_schedule);
    setPreview({
      totalHours: calc.totalHours,
      extraHours50: calc.extraHours50,
      extraHours100: calc.extraHours100,
      value: calc.value,
      dayType: dayInfo.dayOfWeek
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!preview) return;

    setLoading(true);
    try {
      const session = await supabase.auth.getSession();
      const { error } = await supabase
        .from('work_entries')
        .upsert({
          user_id: session.data.session?.user.id,
          entry_date: date,
          entry_time: entryTime,
          lunch_exit_time: (dayInfo.schedule.lunch && lunchExitTime) ? lunchExitTime : null,
          lunch_return_time: (dayInfo.schedule.lunch && lunchReturnTime) ? lunchReturnTime : null,
          exit_time: exitTime,
          total_hours: preview.totalHours,
          extra_hours_50: preview.extraHours50,
          extra_hours_100: preview.extraHours100,
          day_type: dayInfo.dayOfWeek === 0 ? 'sunday' : dayInfo.dayOfWeek === 6 ? 'saturday' : 'normal',
        });

      if (error) throw error;
      onSaved();
    } catch (err: any) {
      alert('Erro ao salvar: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Registrar Dia</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Data
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
            />
            <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                {dayInfo.dayName}
                {dayInfo.isHoliday && (
                  <span className="ml-2 text-red-600 font-bold">(FERIADO/FOLGA)</span>
                )}
              </p>
              {!dayInfo.isHoliday && dayInfo.schedule.start && (
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Horário padrão: {dayInfo.schedule.start} - {dayInfo.schedule.end} ({dayInfo.schedule.hours}h)
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Entrada
              </label>
              <input
                type="time"
                value={entryTime}
                onChange={(e) => setEntryTime(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Saída
              </label>
              <input
                type="time"
                value={exitTime}
                onChange={(e) => setExitTime(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
              />
            </div>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-700 pt-4">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
              Almoço (opcional)
            </p>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-400 mb-2">
                  Saída
                </label>
                <input
                  type="time"
                  value={lunchExitTime}
                  onChange={(e) => setLunchExitTime(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-400 mb-2">
                  Retorno
                </label>
                <input
                  type="time"
                  value={lunchReturnTime}
                  onChange={(e) => setLunchReturnTime(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white text-sm"
                />
              </div>
            </div>
          </div>

          {dayInfo.isHoliday && (
            <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-sm text-red-700 dark:text-red-400 font-medium">
                Este é um dia de folga/feriado configurado
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={handlePreview}
            disabled={dayInfo.isHoliday}
            className="w-full bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white font-medium py-2 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Visualizar
          </button>

          {preview && (
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Total de horas:</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {preview.totalHours.toFixed(2)}h
                  </span>
                </div>
                {preview.extraHours50 > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Extras 50%:</span>
                    <span className="font-semibold text-blue-600">
                      {preview.extraHours50.toFixed(2)}h
                    </span>
                  </div>
                )}
                {preview.extraHours100 > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Extras 100%:</span>
                    <span className="font-semibold text-purple-600">
                      {preview.extraHours100.toFixed(2)}h
                    </span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-blue-200 dark:border-blue-700">
                  <span className="text-slate-600 dark:text-slate-400">Valor extra:</span>
                  <span className="font-semibold text-green-600">
                    R$ {preview.value.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-2 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white font-medium py-2 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || !preview}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-2 rounded-lg transition disabled:opacity-50"
            >
              {loading ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
