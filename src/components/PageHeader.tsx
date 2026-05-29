import { ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';
import { IconButton } from './ui/Button';
import { ArrowLeft } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  onBack?: () => void;
  actions?: React.ReactNode;
}

export function PageHeader({ title, subtitle, icon: Icon, onBack, actions }: PageHeaderProps) {
  return (
    <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          {onBack && (
            <IconButton
              icon={ArrowLeft}
              onClick={onBack}
              title="Voltar"
            />
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {Icon && <Icon className="w-6 h-6 text-blue-600 flex-shrink-0" />}
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white truncate">{title}</h1>
            </div>
            {subtitle && (
              <p className="text-sm text-slate-600 dark:text-slate-400 truncate">{subtitle}</p>
            )}
          </div>
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
}
