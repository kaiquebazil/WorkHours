export function PageLoading() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
      <div className="text-slate-600 dark:text-slate-400">Carregando...</div>
    </div>
  );
}

export function ModalLoading() {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-800 rounded-lg p-6">
        <p className="text-slate-600 dark:text-slate-400">Carregando...</p>
      </div>
    </div>
  );
}

export function InlineLoading({ text = 'Carregando...' }: { text?: string }) {
  return <p className="text-slate-600 dark:text-slate-400 text-sm">{text}</p>;
}
