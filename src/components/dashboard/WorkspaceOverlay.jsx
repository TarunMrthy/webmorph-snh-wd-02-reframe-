import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Eye, Filter, Play, RotateCcw, Square, Terminal, Undo2, X } from 'lucide-react';
import { AUTO_DEMO_SEQUENCE, useIntentStore } from '../../store/intentStore';
import { siteConfig } from '../../config/siteConfig';
import { CAUSE_LABELS } from '../../data/mockData';
import HiddenDock from '../HiddenDock';
import LogoMark from '../layout/LogoMark';
import WorkflowStepper from '../WorkflowStepper';
import IntentBar from './IntentBar';
import LayoutEngine from './LayoutEngine';
import SessionAnalytics from './SessionAnalytics';

export default function WorkspaceOverlay() {
  const navIndexRef = useRef(-1);

  const workspaceOpen = useIntentStore((s) => s.workspaceOpen);
  const setWorkspaceOpen = useIntentStore((s) => s.setWorkspaceOpen);
  const currentIntent = useIntentStore((s) => s.currentIntent);
  const intentLabel = useIntentStore((s) => s.intentLabel);
  const reasoning = useIntentStore((s) => s.reasoning);
  const latencyMs = useIntentStore((s) => s.latencyMs);
  const engine = useIntentStore((s) => s.engine);
  const confidence = useIntentStore((s) => s.confidence);
  const focusMode = useIntentStore((s) => s.focusMode);
  const toggleFocusMode = useIntentStore((s) => s.toggleFocusMode);
  const showTelemetry = useIntentStore((s) => s.showTelemetry);
  const toggleTelemetry = useIntentStore((s) => s.toggleTelemetry);
  const a11yAnnouncement = useIntentStore((s) => s.a11yAnnouncement);
  const layout = useIntentStore((s) => s.layout);
  const order = useIntentStore((s) => s.order);
  const focusWidgetById = useIntentStore((s) => s.focusWidgetById);
  const selectedTxId = useIntentStore((s) => s.selectedTxId);
  const selectedCauseKey = useIntentStore((s) => s.selectedCauseKey);
  const transactions = useIntentStore((s) => s.transactions);
  const clearSelection = useIntentStore((s) => s.clearSelection);
  const undoStack = useIntentStore((s) => s.undoStack);
  const undoMorph = useIntentStore((s) => s.undoMorph);
  const feedbackBiases = useIntentStore((s) => s.feedbackBiases);
  const sendFeedback = useIntentStore((s) => s.sendFeedback);
  const dateRangePreset = useIntentStore((s) => s.dateRangePreset);
  const setDateRangePreset = useIntentStore((s) => s.setDateRangePreset);
  const copyShareLink = useIntentStore((s) => s.copyShareLink);
  const exportPdfReport = useIntentStore((s) => s.exportPdfReport);
  const autoDemoRunning = useIntentStore((s) => s.autoDemoRunning);
  const autoDemoProgress = useIntentStore((s) => s.autoDemoProgress);
  const autoDemoStepIndex = useIntentStore((s) => s.autoDemoStepIndex);
  const autoDemoStatus = useIntentStore((s) => s.autoDemoStatus);
  const toggleAutoDemo = useIntentStore((s) => s.toggleAutoDemo);
  const stopAutoDemo = useIntentStore((s) => s.stopAutoDemo);

  const selectedTx = transactions.find((tx) => tx.id === selectedTxId) || null;
  const activeCauseLabel = selectedCauseKey ? CAUSE_LABELS[selectedCauseKey] || selectedCauseKey : null;
  const hasActiveContext = Boolean(selectedTxId || selectedCauseKey);
  const hasActiveBiases = Object.keys(feedbackBiases?.[currentIntent] || {}).length > 0;

  useEffect(() => {
    if (!workspaceOpen) return;

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setWorkspaceOpen(false);
        return;
      }

      if (autoDemoRunning) {
        stopAutoDemo();
        return;
      }

      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        undoMorph();
        return;
      }

      if (e.key === 'j' || e.key === 'J' || e.key === 'k' || e.key === 'K') {
        const visibleIds = (order || []).filter((id) => layout[id] && layout[id] !== 'hidden');
        if (visibleIds.length === 0) return;

        e.preventDefault();
        if (e.key === 'j' || e.key === 'J') {
          navIndexRef.current = (navIndexRef.current + 1) % visibleIds.length;
        } else {
          navIndexRef.current =
            navIndexRef.current <= 0 ? visibleIds.length - 1 : navIndexRef.current - 1;
        }
        focusWidgetById(visibleIds[navIndexRef.current]);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    workspaceOpen,
    setWorkspaceOpen,
    order,
    layout,
    focusWidgetById,
    undoMorph,
    autoDemoRunning,
    stopAutoDemo,
  ]);

  return (
    <AnimatePresence>
      {workspaceOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className={`fixed inset-0 z-[150] bg-[var(--base)]/95 backdrop-blur-md overflow-y-auto ${
            focusMode ? 'focus-a11y-mode' : ''
          }`}
          role="dialog"
          aria-modal="true"
          aria-label="Reframe Full Workspace"
        >
          <div aria-live="polite" className="sr-only">
            {a11yAnnouncement}
          </div>

          <div
            onPointerDown={(e) => {
              if (autoDemoRunning && !e.target.closest('#wsAutoDemoBtn')) {
                stopAutoDemo();
              }
            }}
            className="max-w-[1280px] mx-auto px-4 sm:px-6 py-5 min-h-screen flex flex-col"
          >
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[var(--border)] flex-wrap">
              <div className="flex items-center gap-3">
                <LogoMark />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-[1.15rem] text-[var(--text-1)]">
                      {siteConfig.brandName} Workspace
                    </span>
                    <span className="font-mono-code text-[0.62rem] text-[var(--accent)] px-1.5 py-0.5 rounded bg-[var(--accent-dim)] border border-[var(--accent-border)]">
                      {siteConfig.trackCode}
                    </span>
                  </div>
                  <p className="font-mono-code text-[0.68rem] text-[var(--text-3)]">
                    Press <span className="text-[var(--text-2)]">/</span> to focus ·{' '}
                    <span className="text-[var(--text-2)]">Ctrl+Z</span> to undo ·{' '}
                    <span className="text-[var(--text-2)]">J/K</span> to step ·{' '}
                    <span className="text-[var(--text-2)]">Esc</span> to exit
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {hasActiveContext && (
                  <div className="inline-flex items-center gap-2 font-mono-code text-[0.7rem] px-2.5 py-1 rounded border border-[var(--accent-border)] bg-[var(--accent-dim)] text-[var(--accent)]">
                    <Filter className="w-3 h-3 shrink-0" />
                    <span>
                      Context:{' '}
                      {selectedTx
                        ? `${selectedTx.id} · ${selectedTx.causeLabel}`
                        : activeCauseLabel}
                    </span>
                    <button
                      type="button"
                      onClick={clearSelection}
                      className="text-[var(--text-1)] hover:text-[var(--danger)] font-mono-code text-[0.65rem] px-1 border-l border-[var(--accent-border)] pl-2 cursor-pointer bg-transparent border-y-0 border-r-0"
                    >
                      Clear
                    </button>
                  </div>
                )}

                <select
                  aria-label="Workspace date range filter"
                  value={dateRangePreset}
                  onChange={(e) => setDateRangePreset(e.target.value)}
                  className="font-mono-code text-[0.72rem] px-2.5 py-1.5 rounded border border-[var(--border)] bg-[var(--surface)] text-[var(--text-2)] cursor-pointer"
                >
                  <option value="today">Today</option>
                  <option value="7d">Last 7 days</option>
                  <option value="30d">Last 30 days</option>
                </select>

                <button
                  type="button"
                  onClick={copyShareLink}
                  className="font-mono-code text-[0.72rem] px-3 py-1.5 rounded border border-[var(--border)] text-[var(--text-2)] hover:text-[var(--text-1)] hover:border-[var(--text-3)] transition-colors cursor-pointer"
                >
                  Copy link
                </button>

                <button
                  type="button"
                  onClick={exportPdfReport}
                  className="font-mono-code text-[0.72rem] px-3 py-1.5 rounded border border-[var(--border)] text-[var(--text-2)] hover:text-[var(--text-1)] hover:border-[var(--text-3)] transition-colors cursor-pointer"
                >
                  Export PDF
                </button>

                <button
                  type="button"
                  id="wsAutoDemoBtn"
                  onClick={toggleAutoDemo}
                  className={`inline-flex items-center gap-1.5 font-mono-code text-[0.72rem] font-semibold px-3 py-1.5 rounded border cursor-pointer transition-all ${
                    autoDemoRunning
                      ? 'border-[var(--danger)] text-[var(--danger)] bg-[var(--surface)]'
                      : 'border-[var(--accent)] bg-[var(--accent)] text-[var(--base)] hover:opacity-90 shadow-[0_0_0_2px_var(--accent-dim)]'
                  }`}
                >
                  {autoDemoRunning ? (
                    <Square className="w-3 h-3 fill-current" />
                  ) : (
                    <Play className="w-3 h-3 fill-current" />
                  )}
                  <span>{autoDemoRunning ? 'Stop demo' : 'Auto Demo'}</span>
                </button>

                <button
                  type="button"
                  disabled={undoStack.length === 0}
                  onClick={undoMorph}
                  title="Undo last morph (Ctrl+Z)"
                  aria-label="Undo last morph"
                  className="inline-flex items-center gap-1.5 font-mono-code text-[0.72rem] px-3 py-1.5 rounded border border-[var(--border)] text-[var(--text-2)] hover:text-[var(--text-1)] hover:border-[var(--text-3)] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  <span>Undo</span>
                </button>

                <button
                  type="button"
                  disabled={!hasActiveBiases}
                  onClick={() => sendFeedback(null, 'reset')}
                  title="Reset Pin/Dismiss biases for current intent"
                  aria-label="Reset biases for current intent"
                  className="inline-flex items-center gap-1.5 font-mono-code text-[0.72rem] px-3 py-1.5 rounded border border-[var(--border)] text-[var(--text-2)] hover:text-[var(--danger)] hover:border-[var(--danger)]/40 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Biases</span>
                </button>

                <button
                  type="button"
                  aria-pressed={focusMode}
                  onClick={toggleFocusMode}
                  className={`inline-flex items-center gap-1.5 font-mono-code text-[0.72rem] px-3 py-1.5 rounded border transition-colors cursor-pointer ${
                    focusMode
                      ? 'border-[var(--accent)] bg-[var(--accent-dim)] text-[var(--accent)]'
                      : 'border-[var(--border)] text-[var(--text-2)] hover:text-[var(--text-1)]'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Focus Mode</span>
                </button>
                <button
                  type="button"
                  onClick={toggleTelemetry}
                  className={`inline-flex items-center gap-1.5 font-mono-code text-[0.72rem] px-3 py-1.5 rounded border transition-colors cursor-pointer ${
                    showTelemetry
                      ? 'border-[var(--accent-border)] bg-[var(--accent-dim)] text-[var(--accent)]'
                      : 'border-[var(--border)] text-[var(--text-2)] hover:text-[var(--text-1)]'
                  }`}
                >
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Layout JSON</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWorkspaceOpen(false)}
                  aria-label="Close workspace"
                  className="inline-flex items-center gap-1.5 font-mono-code text-[0.72rem] px-3 py-1.5 rounded border border-[var(--border)] text-[var(--text-2)] hover:text-[var(--text-1)] hover:border-[var(--text-3)] transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Exit</span>
                </button>
              </div>
            </div>

            <div className="mt-5 bg-[var(--surface)] border border-[var(--border)] rounded-[6px] overflow-hidden">
              <div className="h-[2px] bg-[var(--border)] relative overflow-hidden" aria-hidden="true">
                <div
                  className="h-full bg-[var(--accent)] transition-[width] duration-300 ease-out"
                  style={{ width: `${autoDemoProgress}%` }}
                />
              </div>
              <div className="p-4">
                <IntentBar />
                <div className="pt-2 border-t border-[var(--border-2)] flex flex-wrap items-center justify-between gap-2 font-mono-code text-[0.68rem] text-[var(--text-3)]">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-[6px] h-[6px] rounded-full animate-pulse shrink-0 ${
                        autoDemoRunning ? 'bg-[var(--success)]' : 'bg-[var(--accent)]'
                      }`}
                    />
                    <span className="text-[var(--text-2)]">
                      {autoDemoStatus || intentLabel}
                    </span>
                    {!autoDemoStatus && (
                      <span className="hidden md:inline text-[var(--text-3)] truncate">
                        — {reasoning}
                      </span>
                    )}
                  </div>
                  <span className="shrink-0">
                    {autoDemoStepIndex !== null
                      ? `Step ${autoDemoStepIndex} / ${AUTO_DEMO_SEQUENCE.length}`
                      : `${engine} · ${latencyMs}ms · ${Math.round(confidence * 100)}% confidence`}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4">
              <WorkflowStepper />
            </div>

            <div className="mt-4 flex-1">
              <LayoutEngine fullWorkspace layoutPrefix="ws" />
            </div>

            <div className="mt-4">
              <HiddenDock />
            </div>

            <div className="mt-4 border border-[var(--border)] rounded-[4px] overflow-hidden">
              <SessionAnalytics />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
