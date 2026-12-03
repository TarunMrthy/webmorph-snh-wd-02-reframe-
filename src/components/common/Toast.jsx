import React from 'react';
import { useIntentStore } from '../../store/intentStore';

export default function Toast() {
  const toast = useIntentStore((s) => s.toast);

  return (
    <div
      id="toast"
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className={`fixed top-[72px] right-6 bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text-1)] font-mono-code text-[0.75rem] px-4 py-2.5 rounded-[4px] z-[999] max-w-[360px] pointer-events-none transition-all duration-200 ${
        toast.visible ? 'translate-y-0 opacity-100' : '-translate-y-3 opacity-0'
      } ${
        toast.type === 'error'
          ? 'border-l-2 border-l-[var(--danger)]'
          : 'border-l-2 border-l-[var(--success)]'
      }`}
    >
      {toast.message}
    </div>
  );
}
