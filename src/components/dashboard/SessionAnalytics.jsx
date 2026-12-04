import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useIntentStore } from '../../store/intentStore';

function formatDuration(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

export default function SessionAnalytics() {
  const [open, setOpen] = useState(false);
  const [nowMs, setNowMs] = useState(Date.now());
  const sessionStats = useIntentStore((s) => s.sessionStats);
  const resetSessionAnalytics = useIntentStore((s) => s.resetSessionAnalytics);

  useEffect(() => {
    if (!open) return;
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, [open]);

  let topKey = '—';
  let topCount = 0;
  for (const [k, c] of Object.entries(sessionStats.counts || {})) {
    if (c > topCount) {
      topCount = c;
      topKey = k.replace('_', ' ');
    }
  }

  let avgGapSec = 0;
  const times = sessionStats.intentTimes || [];
  if (times.length > 1) {
    let total = 0;
    for (let i = 1; i < times.length; i += 1) {
      total += (times[i] - times[i - 1]) / 1000;
    }
    avgGapSec = Math.round(total / (times.length - 1));
  }

  const elapsedSec = Math.max(0, Math.floor((nowMs - sessionStats.startedAt) / 1000));

  return (
    <div className="border-t border-[var(--border)] bg-[var(--surface)] no-print">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="w-full px-4 py-2 flex items-center justify-between bg-transparent border-none cursor-pointer font-mono-code text-[0.64rem] uppercase tracking-[0.06em] text-[var(--text-2)] hover:text-[var(--text-1)]"
      >
        <span>Session Analytics ({sessionStats.totalIntents})</span>
        {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
      </button>

      {open && (
        <div className="px-4 pb-3.5 pt-1 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="bg-[var(--surface-2)] border border-[var(--border)] rounded-[4px] p-2.5">
              <div className="font-mono-code text-[0.58rem] text-[var(--text-3)] uppercase mb-1">
                Total Intents
              </div>
              <div className="font-display text-[1.2rem] text-[var(--text-1)] leading-tight">
                {sessionStats.totalIntents}
              </div>
            </div>
            <div className="bg-[var(--surface-2)] border border-[var(--border)] rounded-[4px] p-2.5">
              <div className="font-mono-code text-[0.58rem] text-[var(--text-3)] uppercase mb-1">
                Most Used
              </div>
              <div className="font-display text-[1.2rem] text-[var(--text-1)] leading-tight truncate">
                {topKey}
              </div>
              <div className="font-mono-code text-[0.6rem] text-[var(--text-2)] mt-0.5">
                {topCount} triggers
              </div>
            </div>
            <div className="bg-[var(--surface-2)] border border-[var(--border)] rounded-[4px] p-2.5">
              <div className="font-mono-code text-[0.58rem] text-[var(--text-3)] uppercase mb-1">
                Avg Gap · Session
              </div>
              <div className="font-display text-[1.2rem] text-[var(--text-1)] leading-tight">
                {avgGapSec}s
              </div>
              <div className="font-mono-code text-[0.6rem] text-[var(--text-2)] mt-0.5">
                {formatDuration(elapsedSec)} active
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={resetSessionAnalytics}
              className="font-mono-code text-[0.62rem] px-2.5 py-1 rounded-[3px] border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-2)] hover:text-[var(--text-1)] cursor-pointer"
            >
              Reset session
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
