import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { FileText, ArrowLeft } from 'lucide-react';

interface MonthlyReportProps {
  profile: any;
  entries: any[];
  currentMonth: Date;
  onBack: () => void;
}

export function MonthlyReport({ profile, entries, currentMonth, onBack }: MonthlyReportProps) {
  const [reportData, setReportData] = useState<any>(null);

  useEffect(() => {
    calculateReport();
  }, [entries, profile, currentMonth]);

  const calculateReport = () => {
    const hourlyRate = profile.monthly_salary / profile.monthly_hours;

    let normalHours = 0;
    let extra50Hours = 0;
    let extra100Hours = 0;
    let extra50Value = 0;
    let extra100Value = 0;

    const dailyBreakdown: any[] = [];

    entries.forEach(entry => {
      const regularHours = entry.total_hours - entry.extra_hours_50 - entry.extra_hours_100;
      normalHours += regularHours;
      extra50Hours += entry.extra_hours_50;
      extra100Hours += entry.extra_hours_100;

      extra50Value += entry.extra_hours_50 * hourlyRate * 1.5;
      extra100Value += entry.extra_hours_100 * hourlyRate * 2;

      dailyBreakdown.push({
        date: entry.entry_date,
        hours: entry.total_hours,
        extra50: entry.extra_hours_50,
        extra100: entry.extra_hours_100,
      });
    });

    const totalNormalValue = normalHours * hourlyRate;
    const totalExtraValue = extra50Value + extra100Value;
    const totalValue = totalNormalValue + totalExtraValue;

    setReportData({
      normalHours: normalHours.toFixed(2),
      extra50Hours: extra50Hours.toFixed(2),
      extra100Hours: extra100Hours.toFixed(2),
      normalValue: totalNormalValue.toFixed(2),
      extra50Value: extra50Value.toFixed(2),
      extra100Value: extra100Value.toFixed(2),
      totalValue: totalValue.toFixed(2),
      totalHours: (normalHours + extra50Hours + extra100Hours).toFixed(2),
      dailyBreakdown,
    });
  };

  if (!reportData) {
    return <div>Carregando relatório...</div>;
  }

  const daysShort = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab'];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <FileText className="w-6 h-6 text-blue-600" />
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Relatório Mensal</h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {currentMonth.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-700 border-b border-slate-200 dark:border-slate-700">
                  <th className="px-3 sm:px-4 py-3 text-left font-semibold text-slate-900 dark:text-white">
                    Dias Normais
                  </th>
                  {Array.from({ length: 12 }).map((_, i) => (
                    <th key={i} className="px-2 sm:px-3 py-3 text-center font-semibold text-slate-900 dark:text-white text-xs sm:text-sm">
                      {(i + 1).toString().padStart(2, '0')}
                    </th>
                  ))}
                  <th className="px-3 sm:px-4 py-3 text-center font-semibold text-slate-900 dark:text-white">Total</th>
                  <th className="px-3 sm:px-4 py-3 text-center font-semibold text-slate-900 dark:text-white">Valor</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-slate-200 dark:border-slate-700 bg-blue-50 dark:bg-blue-900/20">
                  <td className="px-3 sm:px-4 py-3 font-medium text-slate-900 dark:text-white text-xs sm:text-sm">
                    Horas Normais
                  </td>
                  {Array.from({ length: 12 }).map((_, i) => {
                    const dayNum = i + 1;
                    const dayData = reportData.dailyBreakdown.find(d => {
                      const date = new Date(d.date);
                      return date.getDate() === dayNum;
                    });
                    const regularHours = dayData
                      ? (dayData.hours - dayData.extra50 - dayData.extra100).toFixed(2)
                      : '00.00';
                    return (
                      <td
                        key={i}
                        className="px-2 sm:px-3 py-3 text-center font-mono text-slate-900 dark:text-white text-xs sm:text-sm"
                      >
                        {regularHours}
                      </td>
                    );
                  })}
                  <td className="px-3 sm:px-4 py-3 text-center font-mono font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
                    {reportData.normalHours}
                  </td>
                  <td className="px-3 sm:px-4 py-3 text-center font-mono font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
                    R$ {reportData.normalValue}
                  </td>
                </tr>

                <tr className="border-b border-slate-200 dark:border-slate-700 bg-orange-50 dark:bg-orange-900/20">
                  <td className="px-3 sm:px-4 py-3 font-medium text-slate-900 dark:text-white text-xs sm:text-sm">
                    Dom. & Fer.
                  </td>
                  {Array.from({ length: 12 }).map((_, i) => {
                    const dayNum = i + 1;
                    const dayData = reportData.dailyBreakdown.find(d => {
                      const date = new Date(d.date);
                      return date.getDate() === dayNum;
                    });
                    const extra100 = dayData ? dayData.extra100.toFixed(2) : '00.00';
                    return (
                      <td
                        key={i}
                        className="px-2 sm:px-3 py-3 text-center font-mono text-slate-900 dark:text-white text-xs sm:text-sm"
                      >
                        {extra100}
                      </td>
                    );
                  })}
                  <td className="px-3 sm:px-4 py-3 text-center font-mono font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
                    {reportData.extra100Hours}
                  </td>
                  <td className="px-3 sm:px-4 py-3 text-center font-mono font-bold text-orange-600 dark:text-orange-400 text-xs sm:text-sm">
                    R$ {reportData.extra100Value}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm p-4 sm:p-6">
            <h3 className="font-bold text-lg sm:text-xl text-slate-900 dark:text-white mb-4">
              Resumo Mensal
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 p-3 sm:p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">Horas Normais</p>
                <p className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  {reportData.normalHours}h
                </p>
              </div>

              <div className="bg-green-50 dark:bg-green-900/20 p-3 sm:p-4 rounded-lg border border-green-200 dark:border-green-800">
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">Extras 50%</p>
                <p className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  {reportData.extra50Hours}h
                </p>
              </div>

              <div className="bg-orange-50 dark:bg-orange-900/20 p-3 sm:p-4 rounded-lg border border-orange-200 dark:border-orange-800">
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">Extras 100%</p>
                <p className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  {reportData.extra100Hours}h
                </p>
              </div>

              <div className="bg-purple-50 dark:bg-purple-900/20 p-3 sm:p-4 rounded-lg border border-purple-200 dark:border-purple-800">
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">Total de Horas</p>
                <p className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  {reportData.totalHours}h
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 mt-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 p-3 sm:p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">Base</p>
                <p className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  R$ {reportData.normalValue}
                </p>
              </div>

              <div className="bg-green-50 dark:bg-green-900/20 p-3 sm:p-4 rounded-lg border border-green-200 dark:border-green-800">
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">Extras 50%</p>
                <p className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  R$ {reportData.extra50Value}
                </p>
              </div>

              <div className="bg-orange-50 dark:bg-orange-900/20 p-3 sm:p-4 rounded-lg border border-orange-200 dark:border-orange-800">
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">Extras 100%</p>
                <p className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  R$ {reportData.extra100Value}
                </p>
              </div>

              <div className="bg-green-100 dark:bg-green-900/40 p-3 sm:p-4 rounded-lg border-2 border-green-500 dark:border-green-600 col-span-2 sm:col-span-1">
                <p className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400">TOTAL</p>
                <p className="text-xl sm:text-2xl font-bold text-green-600 dark:text-green-400">
                  R$ {reportData.totalValue}
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
