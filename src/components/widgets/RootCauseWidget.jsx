import React, { useMemo } from 'react';
import { CAUSE_LABELS, CAUSE_ORDER } from '../../data/mockData';
import { useIntentStore } from '../../store/intentStore';
import WidgetHeader from './WidgetHeader';

export default function RootCauseWidget({ tier = 'secondary', fullWorkspace = false }) {
  const transactions = useIntentStore((s) => s.transactions);
  const selectedCauseKey = useIntentStore((s) => s.selectedCauseKey);
  const selectCause = useIntentStore((s) => s.selectCause);

  const isPrimary = tier === 'primary';

  const { causeRows, totalFailed, totalAtRisk } = useMemo(() => {
    const unresolved = transactions.filter((t) => t.status === 'failed');
    const totalCount = unresolved.length;
    const totalDollars = unresolved.reduce((sum, t) => sum + t.amount, 0);

    const rows = CAUSE_ORDER.map((causeKey) => {
      const matching = unresolved.filter((t) => t.causeKey === causeKey);
      const count = matching.length;
      const dollars = matching.reduce((sum, t) => sum + t.amount, 0);
      const pct = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;

      return {
        causeKey,
        label: CAUSE_LABELS[causeKey],
        count,
        dollars,
        pct,
      };
    }).sort((a, b) => b.count - a.count);

    return {
      causeRows: rows,
      totalFailed: totalCount,
      totalAtRisk: totalDollars,
    };
  }, [transactions]);

  const visibleCauses = isPrimary ? causeRows : causeRows.slice(0, 3);

  return (
    <div className="flex flex-col h-full justify-between">
      <WidgetHeader
        widgetId="root_cause"
        title="Root Cause Breakdown"
        isPrimary={isPrimary}
        fullWorkspace={fullWorkspace}
        rightBadge={
          <span className="font-mono-code text-[0.62rem] text-[var(--danger)]">
            {totalFailed} tx · ${totalAtRisk.toLocaleString()}
          </span>
        }
      />

      <div className="flex flex-col gap-[7px] mt-1">
        {visibleCauses.map((item) => {
          const isActive = selectedCauseKey === item.causeKey;
          const isDimmed = Boolean(selectedCauseKey && !isActive);

          if (!isPrimary) {
            return (
              <div key={item.causeKey}>
                <div className="flex justify-between text-[0.72rem] text-[var(--text-2)] mb-[3px]">
                  <span>{item.label}</span>
                  <span className="font-mono-code text-[var(--danger)]">{item.pct}%</span>
                </div>
                <div className="bg-[var(--surface-3)] h-[3px] rounded-[1px] overflow-hidden">
                  <div
                    className="bg-[var(--danger)] h-full rounded-[1px] transition-all duration-500"
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            );
          }

          return (
            <button
              key={item.causeKey}
              type="button"
              onClick={() => selectCause(item.causeKey)}
              aria-pressed={isActive}
              className={`w-full text-left rounded-[3px] px-2 py-1.5 border transition-all cursor-pointer ${
                isActive
                  ? 'bg-[var(--accent-dim)] border-[var(--accent-border)]'
                  : isDimmed
                    ? 'bg-transparent border-transparent opacity-40 hover:opacity-75'
                    : 'bg-transparent border-transparent hover:bg-[var(--surface-3)]/40 hover:border-[var(--border)]'
              }`}
            >
              <div className="flex justify-between items-center text-[0.72rem] text-[var(--text-2)] mb-1 gap-2 min-w-0">
                <span className={`truncate ${isActive ? 'text-[var(--text-1)] font-medium' : ''}`}>
                  {item.label}
                </span>
                <span
                  className={`font-mono-code text-[0.68rem] shrink-0 ${
                    isActive ? 'text-[var(--accent)]' : 'text-[var(--danger)]'
                  }`}
                >
                  {item.count} tx · {item.pct}% · ${item.dollars.toLocaleString()}
                </span>
              </div>
              <div className="bg-[var(--surface-3)] h-[4px] rounded-[1px] overflow-hidden">
                <div
                  className={`h-full rounded-[1px] transition-all duration-500 ${
                    isActive ? 'bg-[var(--accent)]' : 'bg-[var(--danger)]'
                  }`}
                  style={{ width: `${item.pct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
