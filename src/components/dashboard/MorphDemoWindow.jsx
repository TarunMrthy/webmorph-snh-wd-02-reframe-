import React from 'react';
import { Maximize2, Terminal } from 'lucide-react';
import { useIntentStore } from '../../store/intentStore';
import IntentBar from './IntentBar';
import LayoutEngine from './LayoutEngine';

export default function MorphDemoWindow() {
  const intentLabel = useIntentStore((s) => s.intentLabel);
  const latencyMs = useIntentStore((s) => s.latencyMs);
  const engine = useIntentStore((s) => s.engine);
  const showTelemetry = useIntentStore((s) => s.showTelemetry);
  const toggleTelemetry = useIntentStore((s) => s.toggleTelemetry);
  const setWorkspaceOpen = useIntentStore((s) => s.setWorkspaceOpen);

  return (
    <div
      id="demo"
      className="bg-[var(--surface)] border border-[var(--border)] rounded-[6px] overflow-hidden min-h-[420px] flex flex-col justify-between"
    >
      <div>
        <div className="bg-[var(--surface-2)] border-b border-[var(--border)] px-4 py-2.5 flex items-center justify-between gap-2">
          <div className="flex gap-1.5">
            <span className="w-[9px] h-[9px] rounded-full bg-[#E05C5C]" />
            <span className="w-[9px] h-[9px] rounded-full bg-[#D4A843]" />
            <span className="w-[9px] h-[9px] rounded-full bg-[#E8E0D0]" />
          </div>
          <span className="font-mono-code text-[0.72rem] text-[var(--text-3)] truncate">
            Reframe — analytics.reframe.io
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleTelemetry}
              title="Open Layout JSON Inspector"
              aria-label="Open Layout JSON Inspector"
              className={`p-1 rounded border text-[var(--text-3)] hover:text-[var(--text-1)] transition-colors cursor-pointer ${
                showTelemetry
                  ? 'border-[var(--accent-border)] text-[var(--accent)] bg-[var(--accent-dim)]'
                  : 'border-transparent hover:border-[var(--border)]'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setWorkspaceOpen(true)}
              title="Open full interactive workspace"
              aria-label="Open full interactive workspace"
              className="p-1 rounded border border-transparent text-[var(--text-3)] hover:text-[var(--accent)] hover:border-[var(--border)] transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <IntentBar compact />
        <LayoutEngine layoutPrefix="demo" />
      </div>

      <div className="px-4 py-2 font-mono-code text-[0.68rem] text-[var(--text-3)] border-t border-[var(--border)] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-[6px] h-[6px] rounded-full bg-[var(--accent)] animate-pulse shrink-0" />
          <span className="truncate">{intentLabel}</span>
        </div>
        <span className="shrink-0 text-[0.62rem] hidden sm:inline">
          {engine} · {latencyMs}ms
        </span>
      </div>
    </div>
  );
}
