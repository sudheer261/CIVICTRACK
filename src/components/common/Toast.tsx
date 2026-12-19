import React from 'react';
import { useCivic } from '../../context/CivicContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useCivic();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0 pointer-events-none"
    >
      {toasts.map((toast) => {
        const iconMap = {
          success: { icon: 'check_circle', style: 'bg-primary text-on-primary border-accent' },
          info: { icon: 'info', style: 'bg-primary text-on-primary border-secondary' },
          warning: { icon: 'warning', style: 'bg-warning-container text-on-warning-container border-warning' },
          error: { icon: 'error', style: 'bg-error text-on-error border-error' },
        }[toast.tone];

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-lg shadow-lg border ${iconMap.style}`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="material-symbols-outlined text-lg shrink-0" aria-hidden="true">
                {iconMap.icon}
              </span>
              <p className="text-sm font-medium leading-snug">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="opacity-75 hover:opacity-100 shrink-0"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        );
      })}
    </div>
  );
};
