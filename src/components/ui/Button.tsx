import { ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}

interface IconButtonProps {
  icon: LucideIcon;
  onClick?: () => void;
  title?: string;
  disabled?: boolean;
}

export function PrimaryButton({ children, onClick, disabled, className = '' }: ButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition disabled:opacity-50 flex items-center justify-center gap-2 ${className}`}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({ children, onClick, className = '' }: ButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white font-medium py-2 px-4 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition ${className}`}
    >
      {children}
    </button>
  );
}

export function DangerButton({ children, onClick, className = '' }: ButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition ${className}`}
    >
      {children}
    </button>
  );
}

export function SuccessButton({ children, onClick, className = '' }: ButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition ${className}`}
    >
      {children}
    </button>
  );
}

export function IconButton({ icon: Icon, onClick, title, disabled }: IconButtonProps) {
  return (
    <button
      onClick={onClick}
      title={title}
      disabled={disabled}
      className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition disabled:opacity-50"
    >
      <Icon className="w-5 h-5 text-slate-600 dark:text-slate-400" />
    </button>
  );
}
