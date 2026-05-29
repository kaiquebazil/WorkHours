import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { ArrowLeft, Save } from 'lucide-react';

export function SettingsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<any>(null);

  useEffect(() => {
    if (!user) return;

    const loadProfile = async () => {
      try {
        const { data, error } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        if (error) throw error;
        if (!data) {
          navigate('/onboarding');
          return;
        }

        setProfile(data);
        setFormData({
          name: data.name,
          monthly_salary: data.monthly_salary,
          monthly_hours: data.monthly_hours,
          work_schedule: data.work_schedule,
          bank_hours_mode: data.bank_hours_mode,
        });
      } catch (err) {
        console.error('Error loading profile:', err);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [user, navigate]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleDayScheduleChange = (day: number, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      work_schedule: {
        ...prev.work_schedule,
        [String(day)]: {
          ...prev.work_schedule[String(day)],
          [field]: value
        }
      }
    }));
  };

  const handleSave = async () => {
    if (!user || !formData) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('user_profiles')
        .update(formData)
        .eq('user_id', user.id);

      if (error) throw error;
      alert('Configurações salvas com sucesso!');
      navigate('/dashboard');
    } catch (err: any) {
      alert('Erro ao salvar: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading || !formData) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="text-slate-600 dark:text-slate-400">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Configurações</h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm p-8 space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Nome
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Salário Mensal (R$)
              </label>
              <input
                type="number"
                value={formData.monthly_salary}
                onChange={(e) => handleInputChange('monthly_salary', parseFloat(e.target.value))}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
                step="0.01"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Carga Horária Mensal
              </label>
              <input
                type="number"
                value={formData.monthly_hours}
                onChange={(e) => handleInputChange('monthly_hours', parseFloat(e.target.value))}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
                step="0.1"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
              Horários por Dia
            </label>
            <div className="space-y-3">
              {['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'].map((dayName, index) => (
                <div key={index} className="bg-slate-50 dark:bg-slate-700 p-3 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <label className="font-medium text-slate-900 dark:text-white text-sm">
                      {dayName}
                    </label>
                    <select
                      value={formData.work_schedule[String(index)].type}
                      onChange={(e) => handleDayScheduleChange(index, 'type', e.target.value)}
                      className="text-sm px-3 py-1 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
                    >
                      <option value="work">Trabalho</option>
                      <option value="holiday">Folga</option>
                    </select>
                  </div>

                  {formData.work_schedule[String(index)].type === 'work' && (
                    <div className="space-y-2">
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">
                            Entrada
                          </label>
                          <input
                            type="time"
                            value={formData.work_schedule[String(index)].start}
                            onChange={(e) => handleDayScheduleChange(index, 'start', e.target.value)}
                            className="w-full px-3 py-1 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">
                            Saída
                          </label>
                          <input
                            type="time"
                            value={formData.work_schedule[String(index)].end}
                            onChange={(e) => handleDayScheduleChange(index, 'end', e.target.value)}
                            className="w-full px-3 py-1 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">
                            Horas
                          </label>
                          <input
                            type="number"
                            value={formData.work_schedule[String(index)].hours}
                            onChange={(e) => handleDayScheduleChange(index, 'hours', parseFloat(e.target.value))}
                            className="w-full px-3 py-1 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white text-sm"
                            step="0.5"
                          />
                        </div>
                      </div>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={formData.work_schedule[String(index)].lunch}
                          onChange={(e) => handleDayScheduleChange(index, 'lunch', e.target.checked)}
                          className="w-4 h-4"
                        />
                        <span className="text-sm text-slate-600 dark:text-slate-400">Com almoço</span>
                      </label>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.bank_hours_mode}
                onChange={(e) => handleInputChange('bank_hours_mode', e.target.checked)}
                className="w-4 h-4 cursor-pointer"
              />
              <div>
                <p className="font-medium text-slate-900 dark:text-white">
                  Modo Banco de Horas
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Acumular horas extras em vez de receber pagamento
                </p>
              </div>
            </label>
          </div>

          <div className="flex gap-2 pt-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex-1 bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white font-medium py-2 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
