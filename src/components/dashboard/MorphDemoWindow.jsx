import React from 'react';
import { Maximize2, Play, Square, Terminal } from 'lucide-react';
import { DATE_RANGE_PRESETS } from '../../engine/intentClassifier';
import { evaluateNextSuggestion, useIntentStore } from '../../store/intentStore';
import IntentBar from './IntentBar';
import LayoutEngine from './LayoutEngine';
import SessionAnalytics from './SessionAnalytics';

export default function MorphDemoWindow() {
  const intentLabel = useIntentStore((s) => s.intentLabel);
  const latencyMs = useIntentStore((s) => s.latencyMs);
  const engine = useIntentStore((s) => s.engine);
  const showTelemetry = useIntentStore((s) => s.showTelemetry);
  const toggleTelemetry = useIntentStore((s) => s.toggleTelemetry);
  const setWorkspaceOpen = useIntentStore((s) => s.setWorkspaceOpen);
  const dateRangePreset = useIntentStore((s) => s.dateRangePreset);
  const setDateRangePreset = useIntentStore((s) => s.setDateRangePreset);
  const copyShareLink = useIntentStore((s) => s.copyShareLink);
  const exportPdfReport = useIntentStore((s) => s.exportPdfReport);
  const submitIntent = useIntentStore((s) => s.submitIntent);

  const autoDemoRunning = useIntentStore((s) => s.autoDemoRunning);
  const toggleAutoDemo = useIntentStore((s) => s.toggleAutoDemo);

  const currentIntent = useIntentStore((s) => s.currentIntent);
  const transactions = useIntentStore((s) => s.transactions);
  const comparisonState = useIntentStore((s) => s.comparisonState);
  const queryAnswer = useIntentStore((s) => s.queryAnswer);

  const nextSuggestion = evaluateNextSuggestion({
    currentIntent,
    transactions,
    dateRangePreset,
    comparisonState,
    queryAnswer,
  });

  const activeRangeLabel = DATE_RANGE_PRESETS[dateRangePreset]?.label || 'last 30 days';

  return (
    <div
      id="demo"
      className="bg-[var(--surface)] border border-[var(--border)] rounded-[6px] overflow-hidden min-h-[420px] flex flex-col justify-between"
    >
      <div>
        <div className="print-only-header">
          <h2 className="font-display text-[1.5rem]">Reframe Report</h2>
          <p className="font-mono-code text-[0.72rem]">
            {intentLabel} · {activeRangeLabel} · Exported {new Date().toLocaleString()}
          </p>
        </div>

        <div className="bg-[var(--surface-2)] border-b border-[var(--border)] px-3.5 py-2.5 flex items-center justify-between gap-2 flex-wrap no-print">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex gap-1.5 shrink-0">
              <span className="w-[9px] h-[9px] rounded-full bg-[#E05C5C]" />
              <span className="w-[9px] h-[9px] rounded-full bg-[#D4A843]" />
              <span className="w-[9px] h-[9px] rounded-full bg-[var(--accent)]" />
            </div>
            <span className="font-mono-code text-[0.7rem] text-[var(--text-3)] truncate hidden sm:inline">
              analytics.reframe.io
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <select
              id="dateRangeSelect"
              aria-label="Date range filter"
              value={dateRangePreset}
              onChange={(e) => setDateRangePreset(e.target.value)}
              className="bg-[var(--surface)] border border-[var(--border)] text-[var(--text-2)] font-mono-code text-[0.66rem] px-2 py-1 rounded-[3px] cursor-pointer"
            >
              <option value="today">Today</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
            </select>

            <button
              type="button"
              onClick={copyShareLink}
              className="bg-[var(--surface)] border border-[var(--border)] text-[var(--text-2)] hover:text-[var(--text-1)] font-mono-code text-[0.66rem] px-2 py-1 rounded-[3px] cursor-pointer"
            >
              Copy link
            </button>

            <button
              type="button"
              id="exportPdfBtn"
              onClick={exportPdfReport}
              className="bg-[var(--surface)] border border-[var(--border)] text-[var(--text-2)] hover:text-[var(--text-1)] font-mono-code text-[0.66rem] px-2 py-1 rounded-[3px] cursor-pointer"
            >
              Export PDF
            </button>

            <button
              type="button"
              id="autoDemoBtn"
              onClick={toggleAutoDemo}
              aria-label={autoDemoRunning ? 'Stop automated demo' : 'Launch Auto Demo in full workspace'}
              className={`inline-flex items-center gap-1.5 font-mono-code text-[0.68rem] font-semibold px-2.5 py-1 rounded-[3px] border cursor-pointer transition-all ${
                autoDemoRunning
                  ? 'border-[var(--danger)] text-[var(--danger)] bg-[var(--surface)]'
                  : 'border-[var(--accent)] bg-[var(--accent)] text-[var(--base)] hover:opacity-90 shadow-[0_0_0_2px_var(--accent-dim)]'
              }`}
            >
              {autoDemoRunning ? (
                <Square className="w-2.5 h-2.5 fill-current" />
              ) : (
                <Play className="w-2.5 h-2.5 fill-current" />
              )}
              <span>{autoDemoRunning ? 'Stop demo' : 'Auto Demo'}</span>
            </button>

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

      <div>
        <SessionAnalytics />

        <div className="px-4 py-2 font-mono-code text-[0.68rem] text-[var(--text-3)] border-t border-[var(--border)] flex items-center justify-between gap-2 no-print">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-[6px] h-[6px] rounded-full bg-[var(--accent)] animate-pulse shrink-0" />
            <span className="truncate">
              {intentLabel} · {activeRangeLabel}
            </span>
          </div>
          <span className="shrink-0 text-[0.62rem] hidden sm:inline">
            {engine} · {latencyMs}ms
          </span>
        </div>

        {nextSuggestion && (
          <div className="px-4 py-2 border-t border-[var(--border-2)] bg-[var(--surface)] font-mono-code text-[0.68rem] text-[var(--text-2)] flex items-center gap-1.5 flex-wrap no-print">
            <span>Next:</span>
            <button
              type="button"
              onClick={() => submitIntent(nextSuggestion.query)}
              className="bg-transparent border-none p-0 font-inherit text-[var(--accent)] underline underline-offset-4 cursor-pointer text-left hover:opacity-80"
            >
              {nextSuggestion.text}
            </button>
            <span>→</span>
          </div>
        )}
      </div>
    </div>
  );
}
