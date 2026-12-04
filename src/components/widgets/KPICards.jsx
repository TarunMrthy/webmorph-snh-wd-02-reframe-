import React from 'react';
import { DATE_RANGE_PRESETS } from '../../engine/intentClassifier';
import { baseKpis } from '../../data/mockData';
import { useIntentStore } from '../../store/intentStore';
import WidgetHeader from './WidgetHeader';

export default function KPICards({
  tier = 'secondary',
  isSpan = false,
  fullWorkspace = false,
}) {
  const transactions = useIntentStore((s) => s.transactions);
  const dateRangePreset = useIntentStore((s) => s.dateRangePreset);
  const isPrimary = tier === 'primary';
  const useFourColumns = isPrimary && (isSpan || fullWorkspace);

  const rangeObj = DATE_RANGE_PRESETS[dateRangePreset] || DATE_RANGE_PRESETS['30d'];
  const unresolvedCount = transactions.filter((t) => t.status === 'failed').length;
  const scaledFailures = Math.max(
    unresolvedCount,
    Math.round((baseKpis.baselineDailyFailures + unresolvedCount) * Math.max(0.4, rangeObj.factor))
  );
  const scaledRevenueM = (2.4 * Math.max(0.15, rangeObj.factor)).toFixed(2);
  const scaledUsersK = (14.2 * Math.max(0.2, rangeObj.factor)).toFixed(1);
  const recoveredAmount = transactions
    .filter((t) => t.status !== 'failed')
    .reduce((sum, t) => sum + t.amount, 0);

  const cards = [
    {
      id: 'mrr',
      label: 'Period Revenue',
      value: `$${scaledRevenueM}M`,
      delta: `+8.3% (${rangeObj.label})`,
      tone: 'default',
      health: 'healthy',
    },
    {
      id: 'users',
      label: 'Active Users',
      value: `${scaledUsersK}k`,
      delta: baseKpis.activeUsersDelta,
      tone: 'default',
      health: 'healthy',
    },
    {
      id: 'uptime',
      label: 'Gateway Uptime',
      value: baseKpis.uptimeLabel,
      delta: baseKpis.uptimeDelta,
      tone: 'success',
      health: 'healthy',
    },
    {
      id: 'failures',
      label: `Failed (${rangeObj.label})`,
      value: String(scaledFailures),
      delta: unresolvedCount === 0 ? 'all triaged' : `${unresolvedCount} unresolved`,
      tone: unresolvedCount === 0 ? 'success' : 'danger',
      health: unresolvedCount === 0 ? 'healthy' : 'alert',
    },
  ];

  return (
    <div className="flex flex-col h-full justify-between min-w-0">
      <WidgetHeader
        widgetId="kpi"
        title="KPI Summary"
        isPrimary={isPrimary}
        fullWorkspace={fullWorkspace}
        rightBadge={
          recoveredAmount > 0 ? (
            <span className="font-mono-code text-[0.6rem] px-1.5 py-0.5 rounded bg-[var(--accent-dim)] border border-[var(--accent-border)] text-[var(--accent)]">
              Recovered ${recoveredAmount.toLocaleString()}
            </span>
          ) : null
        }
        statusDot={<span className="w-[5px] h-[5px] rounded-full bg-[var(--success)]" />}
      />

      <div
        className={`grid gap-2.5 mt-1 ${
          useFourColumns ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-2'
        }`}
      >
        {cards.map((metric) => {
          const valColor =
            metric.tone === 'danger' ? 'text-[var(--danger)]' : 'text-[var(--text-1)]';
          const deltaColor =
            metric.tone === 'danger' ? 'text-[var(--danger)]' : 'text-[var(--success)]';

          return (
            <div
              key={metric.id}
              className={
                isPrimary
                  ? 'min-w-0 overflow-hidden bg-[var(--surface)]/60 border border-[var(--border-2)] rounded-[4px] p-2.5 flex flex-col justify-between'
                  : 'min-w-0'
              }
            >
              {isPrimary && (
                <div className="flex items-center justify-between gap-1.5 mb-1 min-w-0">
                  <span className="font-mono-code text-[0.58rem] text-[var(--text-3)] uppercase truncate">
                    {metric.label}
                  </span>
                  <span
                    className={`w-[5px] h-[5px] rounded-full shrink-0 ${
                      metric.health === 'alert' ? 'bg-[var(--danger)]' : 'bg-[var(--success)]'
                    }`}
                  />
                </div>
              )}
              <div
                className={`font-display leading-tight tracking-[-0.02em] truncate ${
                  useFourColumns ? 'text-[1.45rem]' : 'text-[1.35rem]'
                } ${valColor}`}
              >
                {metric.value}
              </div>
              <div className={`font-mono-code text-[0.65rem] mt-0.5 leading-snug truncate ${deltaColor}`}>
                {metric.delta}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
