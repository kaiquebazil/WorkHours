import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { ArrowRight } from 'lucide-react';

interface DaySchedule {
  start: string;
  end: string;
  lunch: boolean;
  hours: number;
  type: 'work' | 'holiday';
}

export function OnboardingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    monthlySalary: '',
    monthlyHours: '220',
    workSchedule: {
      '0': { start: '00:00', end: '00:00', lunch: false, hours: 0, type: 'holiday' as const },
      '1': { start: '08:00', end: '16:00', lunch: false, hours: 8, type: 'work' as const },
      '2': { start: '08:00', end: '16:00', lunch: false, hours: 8, type: 'work' as const },
      '3': { start: '08:00', end: '16:00', lunch: false, hours: 8, type: 'work' as const },
      '4': { start: '08:00', end: '16:00', lunch: false, hours: 8, type: 'work' as const },
      '5': { start: '08:00', end: '16:00', lunch: false, hours: 8, type: 'work' as const },
      '6': { start: '08:00', end: '12:00', lunch: false, hours: 4, type: 'work' as const },
    },
    bankHoursMode: false,
  });

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleDayScheduleChange = (day: number, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      workSchedule: {
        ...prev.workSchedule,
        [String(day)]: {
          ...prev.workSchedule[String(day) as keyof typeof prev.workSchedule],
          [field]: value,
          hours: field === 'type' && value === 'holiday' ? 0 : (prev.workSchedule[String(day) as keyof typeof prev.workSchedule] as any).hours
        }
      }
    }));
  };

  const handleSubmit = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('user_profiles')
        .upsert({
          user_id: user.id,
          name: formData.name,
          monthly_salary: parseFloat(formData.monthlySalary),
          monthly_hours: parseFloat(formData.monthlyHours),
          work_schedule: formData.workSchedule,
          bank_hours_mode: formData.bankHoursMode,
        });

      if (error) throw error;
      navigate('/dashboard');
    } catch (err: any) {
      alert('Erro ao salvar configurações: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const days = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  const daysShort = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-lg shadow-lg p-8">
        <div className="mb-6">
          <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
            Passo {step} de 3
          </p>
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
              Bem-vindo!
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              Primeiro, vamos configurar seus dados básicos.
            </p>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Seu Nome
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
                placeholder="João Silva"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Salário Mensal (R$)
              </label>
              <input
                type="number"
                value={formData.monthlySalary}
                onChange={(e) => handleInputChange('monthlySalary', e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
                placeholder="2200.00"
                step="0.01"
              />
            </div>

            <button
              onClick={() => setStep(2)}
              disabled={!formData.name || !formData.monthlySalary}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              Próximo <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
              Horários por Dia
            </h2>

            <div className="space-y-3 max-h-64 overflow-y-auto">
              {daysShort.map((dayShort, index) => (
                <div key={index} className="bg-slate-50 dark:bg-slate-700 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <label className="font-medium text-slate-900 dark:text-white">
                      {days[index]}
                    </label>
                    <select
                      value={(formData.workSchedule[String(index) as keyof typeof formData.workSchedule] as any).type}
                      onChange={(e) => handleDayScheduleChange(index, 'type', e.target.value)}
                      className="text-sm px-3 py-1 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
                    >
                      <option value="work">Trabalho</option>
                      <option value="holiday">Folga</option>
                    </select>
                  </div>

                  {(formData.workSchedule[String(index) as keyof typeof formData.workSchedule] as any).type === 'work' && (
                    <div className="space-y-2">
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">
                            Entrada
                          </label>
                          <input
                            type="time"
                            value={(formData.workSchedule[String(index) as keyof typeof formData.workSchedule] as any).start}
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
                            value={(formData.workSchedule[String(index) as keyof typeof formData.workSchedule] as any).end}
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
                            value={(formData.workSchedule[String(index) as keyof typeof formData.workSchedule] as any).hours}
                            onChange={(e) => handleDayScheduleChange(index, 'hours', parseFloat(e.target.value))}
                            className="w-full px-3 py-1 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white text-sm"
                            step="0.5"
                          />
                        </div>
                      </div>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={(formData.workSchedule[String(index) as keyof typeof formData.workSchedule] as any).lunch}
                          onChange={(e) => handleDayScheduleChange(index, 'lunch', e.target.checked)}
                          className="w-4 h-4"
                        />
                        <span className="text-sm text-slate-600 dark:text-slate-400">Com intervalo de almoço</span>
                      </label>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setStep(1)}
                className="flex-1 bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white font-medium py-2 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition"
              >
                Voltar
              </button>
              <button
                onClick={() => setStep(3)}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition flex items-center justify-center gap-2"
              >
                Próximo <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
              Configurações Finais
            </h2>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Carga Horária Mensal
              </label>
              <input
                type="number"
                value={formData.monthlyHours}
                onChange={(e) => handleInputChange('monthlyHours', e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
              />
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Padrão: 220 horas (8h x 22 dias úteis)
              </p>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.bankHoursMode}
                  onChange={(e) => handleInputChange('bankHoursMode', e.target.checked)}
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

            <div className="flex gap-2">
              <button
                onClick={() => setStep(2)}
                className="flex-1 bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white font-medium py-2 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition"
              >
                Voltar
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-2 rounded-lg transition disabled:opacity-50"
              >
                {loading ? 'Salvando...' : 'Começar!'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
