import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Plus } from 'lucide-react';
import { WIDGET_LABELS } from '../data/mockData';
import { useIntentStore } from '../store/intentStore';

export default function HiddenDock() {
  const [expanded, setExpanded] = useState(true);
  const layout = useIntentStore((s) => s.layout);
  const scores = useIntentStore((s) => s.scores);
  const focusMode = useIntentStore((s) => s.focusMode);
  const sendFeedback = useIntentStore((s) => s.sendFeedback);

  const hiddenIds = Object.entries(layout)
    .filter(([, tier]) => tier === 'hidden')
    .map(([id]) => id);

  if (hiddenIds.length === 0) return null;

  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[4px] overflow-hidden">
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
        className={`w-full px-4 flex items-center justify-between text-left bg-transparent border-none cursor-pointer hover:bg-[var(--surface-2)]/50 transition-colors ${
          focusMode ? 'py-3.5' : 'py-2.5'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <span className="font-mono-code text-[0.68rem] uppercase tracking-[0.06em] text-[var(--text-2)]">
            Hidden Modules ({hiddenIds.length})
          </span>
        </div>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-[var(--text-3)]" />
        ) : (
          <ChevronDown className="w-4 h-4 text-[var(--text-3)]" />
        )}
      </button>

      {expanded && (
        <div className="px-4 pb-3.5 pt-2.5 border-t border-[var(--border-2)] flex flex-wrap gap-2">
          {hiddenIds.map((id) => {
            const scoreVal = scores?.[id]?.score ?? 0;
            return (
              <div
                key={id}
                className="inline-flex items-center gap-2.5 bg-[var(--surface-2)] border border-[var(--border)] rounded-[3px] px-3 py-1.5"
              >
                <span className="text-[0.75rem] text-[var(--text-2)]">
                  {WIDGET_LABELS[id] || id}
                </span>
                <span className="font-mono-code text-[0.62rem] text-[var(--text-3)]">
                  {scoreVal}
                </span>
                <button
                  type="button"
                  onClick={() => sendFeedback(id, 'pin')}
                  className="inline-flex items-center gap-1 font-mono-code text-[0.64rem] px-2 py-0.5 rounded border border-[var(--accent-border)] bg-[var(--accent-dim)] text-[var(--accent)] hover:opacity-85 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Restore &amp; Pin</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

