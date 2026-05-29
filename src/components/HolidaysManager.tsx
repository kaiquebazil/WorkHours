import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { X, Plus, Trash2 } from 'lucide-react';

interface HolidaysManagerProps {
  userId: string;
  currentMonth: Date;
  onClose: () => void;
  onSaved: () => void;
}

export function HolidaysManager({ userId, currentMonth, onClose, onSaved }: HolidaysManagerProps) {
  const [holidays, setHolidays] = useState<any[]>([]);
  const [newDate, setNewDate] = useState('');
  const [newName, setNewName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHolidays();
  }, [currentMonth]);

  const loadHolidays = async () => {
    try {
      const startDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
      const endDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);

      const { data, error } = await supabase
        .from('holidays')
        .select('*')
        .eq('user_id', userId)
        .gte('holiday_date', startDate.toISOString().split('T')[0])
        .lte('holiday_date', endDate.toISOString().split('T')[0])
        .order('holiday_date');

      if (error) throw error;
      setHolidays(data || []);
    } catch (err) {
      console.error('Error loading holidays:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddHoliday = async () => {
    if (!newDate) return;

    try {
      const { error } = await supabase
        .from('holidays')
        .insert({
          user_id: userId,
          holiday_date: newDate,
          holiday_name: newName || 'Feriado',
        });

      if (error) throw error;
      setNewDate('');
      setNewName('');
      await loadHolidays();
      onSaved();
    } catch (err: any) {
      alert('Erro ao adicionar feriado: ' + err.message);
    }
  };

  const handleDeleteHoliday = async (id: string) => {
    try {
      const { error } = await supabase
        .from('holidays')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await loadHolidays();
      onSaved();
    } catch (err: any) {
      alert('Erro ao deletar feriado: ' + err.message);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white dark:bg-slate-800 rounded-lg p-6">
          <p className="text-slate-600 dark:text-slate-400">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700 sticky top-0 bg-white dark:bg-slate-800">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Gerenciar Feriados</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Data do Feriado
            </label>
            <input
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Nome do Feriado (opcional)
            </label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ex: Carnaval, Corpus Christi..."
              className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
            />
          </div>

          <button
            onClick={handleAddHoliday}
            disabled={!newDate}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Adicionar Feriado
          </button>

          <div className="border-t border-slate-200 dark:border-slate-700 pt-4">
            <h3 className="font-medium text-slate-900 dark:text-white mb-3">
              Feriados em {currentMonth.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
            </h3>

            {holidays.length === 0 ? (
              <p className="text-sm text-slate-600 dark:text-slate-400">Nenhum feriado cadastrado</p>
            ) : (
              <div className="space-y-2">
                {holidays.map(holiday => (
                  <div
                    key={holiday.id}
                    className="flex items-center justify-between bg-slate-50 dark:bg-slate-700 p-3 rounded-lg"
                  >
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">
                        {new Date(holiday.holiday_date).toLocaleDateString('pt-BR')}
                      </p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {holiday.holiday_name}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteHoliday(holiday.id)}
                      className="p-2 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition text-red-600 dark:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
