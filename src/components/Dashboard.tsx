import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { supabase } from '../lib/supabase';
import { getMonthlyStats } from '../lib/calculations';
import { Calendar, TrendingUp, Clock, DollarSign, LogOut, Plus, Settings, Moon, Sun, FileText, Gift } from 'lucide-react';
import { WorkEntryForm } from './WorkEntryForm';
import { CalendarTable } from './CalendarTable';
import { MonthlyReport } from './MonthlyReport';
import { HolidaysManager } from './HolidaysManager';

export function DashboardPage() {
  const { user, signOut } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [entries, setEntries] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [showEntryForm, setShowEntryForm] = useState(false);
  const [showHolidaysManager, setShowHolidaysManager] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    if (!user) return;

    const loadData = async () => {
      try {
        const { data: profileData, error: profileError } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        if (profileError) throw profileError;

        if (!profileData) {
          navigate('/onboarding');
          return;
        }

        setProfile(profileData);

        const startDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
        const endDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);

        const { data: entriesData, error: entriesError } = await supabase
          .from('work_entries')
          .select('*')
          .eq('user_id', user.id)
          .gte('entry_date', startDate.toISOString().split('T')[0])
          .lte('entry_date', endDate.toISOString().split('T')[0])
          .order('entry_date', { ascending: true });

        if (entriesError) throw entriesError;

        setEntries(entriesData || []);

        const hourlyRate = profileData.monthly_salary / profileData.monthly_hours;
        const monthStats = getMonthlyStats(entriesData || [], profileData.monthly_hours, hourlyRate);
        setStats(monthStats);
      } catch (err) {
        console.error('Error loading data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user, currentMonth, navigate]);

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/auth');
    } catch (err) {
      console.error('Error signing out:', err);
    }
  };

  if (showReport && !loading) {
    return (
      <MonthlyReport
        profile={profile}
        entries={entries}
        currentMonth={currentMonth}
        onBack={() => setShowReport(false)}
      />
    );
  }

  if (loading || !profile || !stats) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="text-slate-600 dark:text-slate-400">Carregando...</div>
      </div>
    );
  }

  const hourlyRate = profile.monthly_salary / profile.monthly_hours;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 sm:py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
          <div className="flex-1">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">WorkHours</h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">Bem-vindo, {profile.name}</p>
          </div>
          <div className="flex items-center gap-1 sm:gap-2 w-full sm:w-auto">
            <button
              onClick={toggleTheme}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition"
              title="Alternar tema"
            >
              {isDark ? (
                <Sun className="w-5 h-5 text-slate-600 dark:text-slate-400" />
              ) : (
                <Moon className="w-5 h-5 text-slate-600 dark:text-slate-400" />
              )}
            </button>
            <button
              onClick={() => navigate('/settings')}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition"
              title="Configurações"
            >
              <Settings className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            </button>
            <button
              onClick={handleLogout}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition"
              title="Sair"
            >
              <LogOut className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-4 sm:py-8">
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 mb-6 sm:mb-8">
          <div className="bg-white dark:bg-slate-800 rounded-lg p-4 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">Horas Extras</p>
                <p className="text-xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                  {(stats.totalExtras50 + stats.totalExtras100).toFixed(1)}h
                </p>
              </div>
              <Clock className="w-6 sm:w-8 h-6 sm:h-8 text-blue-600 flex-shrink-0" />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-lg p-4 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">Ganho Extra</p>
                <p className="text-xl sm:text-3xl font-bold text-green-600">
                  R$ {stats.totalValue.toFixed(2)}
                </p>
              </div>
              <DollarSign className="w-6 sm:w-8 h-6 sm:h-8 text-green-600 flex-shrink-0" />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-lg p-4 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">Banco de Horas</p>
                <p className="text-xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                  {(stats.bankHours).toFixed(1)}h
                </p>
              </div>
              <TrendingUp className="w-6 sm:w-8 h-6 sm:h-8 text-blue-600 flex-shrink-0" />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-lg p-4 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">Horas Negativas</p>
                <p className="text-xl sm:text-3xl font-bold text-red-600">
                  {stats.negativeHours > 0 ? `-${stats.negativeHours.toFixed(1)}h` : '0h'}
                </p>
              </div>
              <Calendar className="w-6 sm:w-8 h-6 sm:h-8 text-red-600 flex-shrink-0" />
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
          <div className="flex items-center gap-2 sm:gap-4 w-full sm:w-auto">
            <button
              onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
              className="px-3 sm:px-4 py-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition text-sm sm:text-base"
            >
              ←
            </button>
            <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white flex-1">
              {currentMonth.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' })}
            </h2>
            <button
              onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
              className="px-3 sm:px-4 py-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition text-sm sm:text-base"
            >
              →
            </button>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <button
              onClick={() => setShowHolidaysManager(true)}
              className="flex-1 sm:flex-none bg-orange-600 hover:bg-orange-700 text-white font-medium py-2 px-3 sm:px-4 rounded-lg transition flex items-center justify-center gap-2 text-xs sm:text-sm"
            >
              <Gift className="w-4 h-4" />
              <span className="hidden sm:inline">Feriados</span>
            </button>
            <button
              onClick={() => setShowReport(true)}
              className="flex-1 sm:flex-none bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-3 sm:px-4 rounded-lg transition flex items-center justify-center gap-2 text-xs sm:text-sm"
            >
              <FileText className="w-4 h-4" />
              <span className="hidden sm:inline">Relatório</span>
            </button>
            <button
              onClick={() => setShowEntryForm(true)}
              className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-3 sm:px-4 rounded-lg transition flex items-center justify-center gap-2 text-xs sm:text-sm"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Registrar</span>
            </button>
          </div>
        </div>

        {showEntryForm && (
          <WorkEntryForm
            profile={profile}
            onClose={() => setShowEntryForm(false)}
            onSaved={() => {
              setShowEntryForm(false);
              window.location.reload();
            }}
          />
        )}

        {showHolidaysManager && (
          <HolidaysManager
            userId={user.id}
            currentMonth={currentMonth}
            onClose={() => setShowHolidaysManager(false)}
            onSaved={() => {
              window.location.reload();
            }}
          />
        )}

        <CalendarTable profile={profile} entries={entries} currentMonth={currentMonth} />
      </main>
    </div>
  );
}
