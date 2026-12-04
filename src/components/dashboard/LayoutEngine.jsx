import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle } from 'lucide-react';
import { DATE_RANGE_PRESETS, INTENT_METADATA, scoreAndRankWidgets } from '../../engine/intentClassifier';
import { baseKpis, funnelStages } from '../../data/mockData';
import { useIntentStore } from '../../store/intentStore';
import EventTimelineWidget from '../widgets/EventTimelineWidget';
import FailedTxWidget from '../widgets/FailedTxWidget';
import KPICards from '../widgets/KPICards';
import RevenueWidget from '../widgets/RevenueWidget';
import RootCauseWidget from '../widgets/RootCauseWidget';
import UserFunnelWidget from '../widgets/UserFunnelWidget';

const WIDGET_REGISTRY = {
  kpi: KPICards,
  failed_tx: FailedTxWidget,
  revenue: RevenueWidget,
  root_cause: RootCauseWidget,
  funnel: UserFunnelWidget,
  events: EventTimelineWidget,
};

function formatFreshness(elapsedMs) {
  const sec = Math.max(0, Math.floor(elapsedMs / 1000));
  if (sec < 60) return `Updated ${sec}s ago`;
  const min = Math.floor(sec / 60);
  return `Updated ${min} min ago`;
}

function evaluateWidgetAnomaly(id, transactions, dateRangePreset) {
  const factor = (DATE_RANGE_PRESETS[dateRangePreset] || DATE_RANGE_PRESETS['30d']).factor;
  const unresolvedCount = transactions.filter((t) => t.status === 'failed').length;
  const scaledFailures = Math.max(
    unresolvedCount,
    Math.round((baseKpis.baselineDailyFailures + unresolvedCount) * Math.max(0.4, factor))
  );
  const activationRate = Math.round((funnelStages[2].count / funnelStages[0].count) * 100);

  if (id === 'failed_tx' && scaledFailures > 100) {
    return `Failures (${scaledFailures}) exceed 100`;
  }
  if (id === 'funnel' && activationRate < 25) {
    return `Activation rate (${activationRate}%) below 25%`;
  }
  if (id === 'kpi') {
    return 'Gateway uptime (98.1%) below 99%';
  }
  return null;
}

export default function LayoutEngine({ fullWorkspace = false, layoutPrefix = 'demo' }) {
  const [nowMs, setNowMs] = useState(Date.now());
  const layout = useIntentStore((s) => s.layout);
  const order = useIntentStore((s) => s.order);
  const focusMode = useIntentStore((s) => s.focusMode);
  const highlightedWidgetId = useIntentStore((s) => s.highlightedWidgetId);
  const newlyPromotedIds = useIntentStore((s) => s.newlyPromotedIds);
  const comparisonState = useIntentStore((s) => s.comparisonState);
  const exitComparisonMode = useIntentStore((s) => s.exitComparisonMode);
  const transactions = useIntentStore((s) => s.transactions);
  const dateRangePreset = useIntentStore((s) => s.dateRangePreset);
  const widgetNotes = useIntentStore((s) => s.widgetNotes);
  const openNoteIds = useIntentStore((s) => s.openNoteIds);
  const setWidgetNote = useIntentStore((s) => s.setWidgetNote);
  const widgetLastUpdated = useIntentStore((s) => s.widgetLastUpdated);

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 10000);
    return () => clearInterval(id);
  }, []);

  if (comparisonState) {
    const left = scoreAndRankWidgets(comparisonState.a, false, {});
    const right = scoreAndRankWidgets(comparisonState.b, false, {});
    const leftIds = left.order.filter((id) => (left.layout[id] || '').includes('primary'));
    const rightIds = right.order.filter((id) => (right.layout[id] || '').includes('primary'));

    return (
      <div id={fullWorkspace ? undefined : 'dashboardGridDemo'}>
        <div className="px-4 py-2.5 bg-[var(--surface-2)] border-b border-[var(--border)] flex items-center justify-between gap-2 flex-wrap">
          <div className="font-mono-code text-[0.7rem] text-[var(--text-1)] flex items-center gap-2">
            <span>{INTENT_METADATA[comparisonState.a]?.label.split(' — ')[0] || comparisonState.a}</span>
            <span className="text-[var(--text-3)]">|</span>
            <span>{INTENT_METADATA[comparisonState.b]?.label.split(' — ')[0] || comparisonState.b}</span>
          </div>
          <button
            type="button"
            onClick={exitComparisonMode}
            className="font-mono-code text-[0.64rem] px-2.5 py-1 rounded-[3px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text-2)] hover:text-[var(--text-1)] cursor-pointer"
          >
            Exit comparison
          </button>
        </div>

        <div className="p-3.5 sm:px-4 grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            { key: comparisonState.a, ids: leftIds },
            { key: comparisonState.b, ids: rightIds },
          ].map((col, colIdx) => (
            <div key={`${col.key}-${colIdx}`} className="flex flex-col gap-2.5 min-w-0">
              <div className="font-mono-code text-[0.62rem] text-[var(--accent-label)] uppercase tracking-[0.06em]">
                {col.key.replace('_', ' ')}
              </div>
              {col.ids.map((id) => {
                const WidgetComponent = WIDGET_REGISTRY[id];
                if (!WidgetComponent) return null;
                return (
                  <div
                    key={`${col.key}-${id}`}
                    data-widget-id={id}
                    className="min-w-0 overflow-hidden bg-[var(--surface-2)] border border-[var(--border)] border-l-2 border-l-[var(--accent)] rounded-[4px] p-3"
                  >
                    <WidgetComponent tier="primary" isSpan={false} fullWorkspace={fullWorkspace} />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  }

  const visibleIds = (order && order.length > 0 ? order : Object.keys(WIDGET_REGISTRY)).filter(
    (id) => {
      const cls = layout[id] || 'secondary';
      return cls !== 'hidden' && WIDGET_REGISTRY[id];
    }
  );

  const gridColsClass =
    fullWorkspace && focusMode
      ? 'grid-cols-1 gap-4'
      : fullWorkspace
        ? 'grid-cols-1 md:grid-cols-2 gap-3.5'
        : 'p-3.5 sm:px-4 grid-cols-1 md:grid-cols-2 gap-2.5';

  return (
    <motion.div
      id={fullWorkspace ? undefined : 'dashboardGridDemo'}
      layout
      className={`grid ${gridColsClass}`}
    >
      <AnimatePresence mode="popLayout">
        {visibleIds.map((id) => {
          const cls = layout[id] || 'secondary';
          const tier = cls.includes('primary') ? 'primary' : 'secondary';
          const isPrimary = tier === 'primary';
          const isSecondary = tier === 'secondary';
          const isSpan = cls.includes('span-2');
          const isHighlighted = highlightedWidgetId === id;
          const isNewlyPromoted = newlyPromotedIds.includes(id);
          const WidgetComponent = WIDGET_REGISTRY[id];

          const anomalyMsg = isPrimary
            ? evaluateWidgetAnomaly(id, transactions, dateRangePreset)
            : null;

          const noteVal = String(widgetNotes?.[id] || '');
          const isNoteOpen = Boolean(openNoteIds?.[id]);
          const hasSavedNote = noteVal.trim().length > 0;

          const updatedAt = widgetLastUpdated?.[id] || nowMs;
          const elapsed = Math.max(0, nowMs - updatedAt);
          const isStale = elapsed > 300000;

          return (
            <motion.div
              key={id}
              layout
              layoutId={`${layoutPrefix}-${id}`}
              id={fullWorkspace ? `widget-${id}` : `demo-widget-${id}`}
              data-widget-id={id}
              tabIndex={fullWorkspace ? 0 : undefined}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{
                opacity: isSecondary ? 0.62 : 1,
                scale: 1,
              }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{
                layout: { type: 'spring', stiffness: 340, damping: 30 },
                opacity: { duration: 0.2 },
              }}
              className={`min-w-0 overflow-hidden bg-[var(--surface-2)] border rounded-[4px] min-h-[92px] outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)] transition-colors flex flex-col justify-between ${
                anomalyMsg ? 'border-[var(--danger)]/70' : 'border-[var(--border)]'
              } ${isPrimary ? 'border-l-2 border-l-[var(--accent)]' : ''} ${
                isNewlyPromoted && isPrimary ? 'primary-promote-pulse' : ''
              } ${isHighlighted ? 'ring-2 ring-[var(--accent)] border-[var(--accent)]' : ''} ${
                isSpan && !(fullWorkspace && focusMode) ? 'md:col-span-2' : ''
              } ${fullWorkspace ? (focusMode ? 'p-5' : 'p-4') : 'p-3'}`}
            >
              <div>
                <WidgetComponent
                  tier={tier}
                  isSpan={isSpan}
                  fullWorkspace={fullWorkspace}
                />
              </div>

              <div>
                {anomalyMsg && (
                  <div className="mt-2.5 px-2 py-1 rounded-[3px] bg-[var(--danger)]/10 border border-[var(--danger)]/35 text-[var(--danger)] font-mono-code text-[0.62rem] flex items-center gap-1.5">
                    <AlertTriangle className="w-3 h-3 shrink-0" />
                    <span>Anomaly — {anomalyMsg}</span>
                  </div>
                )}

                {(isNoteOpen || hasSavedNote) && (
                  <div
                    className={`mt-2 ${isNoteOpen ? 'block' : 'hidden note-print-only'} ${
                      hasSavedNote ? 'has-saved-note' : ''
                    }`}
                  >
                    <textarea
                      value={noteVal}
                      onChange={(e) => setWidgetNote(id, e.target.value)}
                      placeholder="Add an investigation note about this panel..."
                      aria-label={`Investigation note for ${id}`}
                      className="w-full min-h-[54px] bg-[var(--surface)] border border-[var(--border)] rounded-[3px] p-2 font-mono-code text-[0.72rem] text-[var(--text-1)] outline-none focus:border-[var(--accent-border)] resize-y"
                    />
                  </div>
                )}

                <div
                  className={`mt-2 text-right font-mono-code text-[0.58rem] ${
                    isStale ? 'text-[var(--warning)]' : 'text-[var(--text-3)]'
                  }`}
                >
                  {isStale
                    ? `Data may be stale — Updated ${Math.floor(elapsed / 60000)} min ago`
                    : formatFreshness(elapsed)}
                </div>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </motion.div>
  );
}
