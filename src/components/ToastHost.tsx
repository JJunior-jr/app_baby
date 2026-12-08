import React from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useToastStore } from '../services/toastStore';

/** Toast global, exibido acima da navegação inferior. */
export const ToastHost: React.FC = () => {
  const current = useToastStore((s) => s.current);
  const dismiss = useToastStore((s) => s.dismiss);

  if (!current) return null;

  const Icon = current.tone === 'error' ? AlertCircle : current.tone === 'success' ? CheckCircle2 : Info;
  const iconColor =
    current.tone === 'error'
      ? 'var(--color-danger)'
      : current.tone === 'success'
        ? 'var(--color-success)'
        : 'var(--color-accent)';

  return (
    <div
      className="fixed inset-x-0 bottom-24 z-[60] flex justify-center px-4 pointer-events-none"
      role="status"
      aria-live="polite"
    >
      <div
        key={current.id}
        className="pointer-events-auto w-full max-w-[400px] flex items-center gap-3 rounded-xl border px-4 py-3 shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-200"
        style={{
          backgroundColor: 'var(--color-secondary-elevated)',
          borderColor: 'var(--color-border)',
          color: 'var(--color-card-text)',
        }}
      >
        <Icon className="w-5 h-5 shrink-0" style={{ color: iconColor }} />
        <span className="flex-1 text-sm font-semibold leading-snug">{current.message}</span>
        {current.actionLabel && current.onAction && (
          <button
            type="button"
            onClick={() => {
              current.onAction?.();
              dismiss();
            }}
            className="shrink-0 min-h-[44px] px-3 -my-2 -mr-2 text-sm font-bold rounded-lg active:scale-95 transition cursor-pointer"
            style={{ color: 'var(--color-accent)' }}
          >
            {current.actionLabel}
          </button>
        )}
      </div>
    </div>
  );
};
