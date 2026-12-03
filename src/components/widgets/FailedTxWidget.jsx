import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { CAUSE_LABELS, CAUSE_ORDER, FAILURE_HOURLY_SERIES } from '../../data/mockData';
import { useIntentStore } from '../../store/intentStore';
import WidgetHeader from './WidgetHeader';

const CAUSE_PILLS = [
  { key: 'all', label: 'All' },
  { key: 'insufficient_funds', label: 'Insufficient' },
  { key: 'card_expired', label: 'Card' },
  { key: 'network_timeout', label: 'Timeout' },
  { key: 'fraud_blocked', label: 'Fraud' },
];

export default function FailedTxWidget({ tier = 'secondary', fullWorkspace = false }) {
  const [localFilter, setLocalFilter] = useState('all');
  const prevCauseRef = useRef(null);

  const transactions = useIntentStore((s) => s.transactions);
  const selectedTxId = useIntentStore((s) => s.selectedTxId);
  const selectedCauseKey = useIntentStore((s) => s.selectedCauseKey);
  const focusMode = useIntentStore((s) => s.focusMode);
  const selectTransaction = useIntentStore((s) => s.selectTransaction);
  const selectCause = useIntentStore((s) => s.selectCause);
  const clearSelection = useIntentStore((s) => s.clearSelection);
  const resolveTransaction = useIntentStore((s) => s.resolveTransaction);

  useEffect(() => {
    if (prevCauseRef.current && !selectedCauseKey) {
      setLocalFilter('all');
    }
    prevCauseRef.current = selectedCauseKey;
  }, [selectedCauseKey]);

  const isPrimary = tier === 'primary';
  const unresolvedTxs = useMemo(
    () => transactions.filter((tx) => tx.status === 'failed'),
    [transactions]
  );

  const topTwoCauses = useMemo(() => {
    const counts = CAUSE_ORDER.map((key) => ({
      key,
      label: CAUSE_LABELS[key],
      count: unresolvedTxs.filter((tx) => tx.causeKey === key).length,
    }));
    return counts.sort((a, b) => b.count - a.count).slice(0, 2);
  }, [unresolvedTxs]);

  const effectiveCauseFilter = selectedCauseKey || (localFilter !== 'all' ? localFilter : null);
  const filteredRows = useMemo(() => {
    if (!effectiveCauseFilter) return transactions;
    return transactions.filter((tx) => tx.causeKey === effectiveCauseFilter);
  }, [transactions, effectiveCauseFilter]);

  if (!isPrimary) {
    return (
      <div className="flex flex-col h-full justify-between">
        <div>
          <WidgetHeader
            widgetId="failed_tx"
            title="Failed Transactions — Today"
            isPrimary={false}
            fullWorkspace={fullWorkspace}
            statusDot={<span className="w-[5px] h-[5px] rounded-full bg-[var(--danger)]" />}
          />

          <div className="font-display text-[1.5rem] leading-tight tracking-[-0.02em] text-[var(--danger)]">
            {unresolvedTxs.length} active
          </div>
          <div className="font-mono-code text-[0.68rem] text-[var(--danger)] mt-0.5">
            +28% from yesterday · {transactions.length - unresolvedTxs.length} resolved
          </div>

          <div className="flex flex-col gap-1.5 mt-3">
            {topTwoCauses.map((cause) => (
              <div
                key={cause.key}
                className="flex items-center justify-between text-[0.72rem] py-1 border-b border-[var(--border-2)] last:border-b-0"
              >
                <span className="text-[var(--text-2)]">{cause.label}</span>
                <span className="font-mono-code text-[var(--danger)]">{cause.count} tx</span>
              </div>
            ))}
          </div>
        </div>

        <div className="font-mono-code text-[0.62rem] text-[var(--text-3)] mt-2.5 pt-2 border-t border-[var(--border-2)]">
          Pin or query failures to unlock full ledger &amp; Retry / Refund controls
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <WidgetHeader
        widgetId="failed_tx"
        title="Failed Transactions — Today"
        isPrimary
        fullWorkspace={fullWorkspace}
        statusDot={<span className="w-[5px] h-[5px] rounded-full bg-[var(--danger)]" />}
      />

      <div className="flex items-baseline justify-between gap-3 flex-wrap">
        <div>
          <div className="font-display text-[1.5rem] leading-tight tracking-[-0.02em] text-[var(--danger)]">
            {unresolvedTxs.length} unresolved
          </div>
          <div className="font-mono-code text-[0.68rem] text-[var(--text-2)] mt-0.5">
            <span className="text-[var(--danger)]">+28% from yesterday</span>
            {' · '}
            {transactions.length - unresolvedTxs.length} resolved in session
          </div>
        </div>

        <div className="flex gap-1 flex-wrap items-center">
          {CAUSE_PILLS.map((pill) => {
            const active =
              (pill.key === 'all' && !effectiveCauseFilter) ||
              effectiveCauseFilter === pill.key;
            return (
              <button
                key={pill.key}
                type="button"
                onClick={() => {
                  setLocalFilter(pill.key);
                  if (pill.key === 'all') {
                    if (selectedTxId || selectedCauseKey) clearSelection();
                  } else if (selectedCauseKey && pill.key !== selectedCauseKey) {
                    selectCause(pill.key);
                  }
                }}
                className={`font-mono-code text-[0.62rem] px-2 py-0.5 rounded border transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--danger)]/60 bg-[var(--danger)]/15 text-[var(--text-1)]'
                    : 'border-[var(--border)] text-[var(--text-3)] hover:text-[var(--text-2)]'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="h-[88px] w-full mt-3 mb-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={FAILURE_HOURLY_SERIES}
            margin={{ top: 4, right: 4, left: 4, bottom: 0 }}
          >
            <defs>
              <linearGradient id="failGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#C97070" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#C97070" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="hour"
              tick={{ fill: '#8A8A8A', fontSize: 10, fontFamily: 'IBM Plex Mono' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#111111',
                border: '1px solid #2A2A2A',
                borderRadius: '4px',
                fontFamily: 'IBM Plex Mono',
                fontSize: '11px',
                color: '#F5F0E8',
              }}
            />
            <Area
              type="monotone"
              dataKey="failures"
              stroke="#C97070"
              strokeWidth={1.8}
              fill="url(#failGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="flex flex-col gap-1 mt-1 max-h-[260px] overflow-y-auto pr-0.5">
        {filteredRows.map((tx) => {
          const isSelected =
            selectedTxId === tx.id || (!selectedTxId && selectedCauseKey === tx.causeKey);
          const isResolved = tx.status !== 'failed';

          return (
            <div
              key={tx.id}
              className={`flex items-center justify-between gap-2 text-[0.72rem] px-2 rounded-[3px] border-b border-[var(--border-2)] last:border-b-0 transition-colors ${
                focusMode ? 'py-2.5' : 'py-1.5'
              } ${
                isSelected
                  ? 'bg-[var(--accent-dim)] border border-[var(--accent-border)]'
                  : 'hover:bg-[var(--surface-3)]/50'
              }`}
            >
              <button
                type="button"
                onClick={() => selectTransaction(tx.id)}
                aria-pressed={selectedTxId === tx.id}
                aria-label={`Inspect transaction ${tx.id} from ${tx.customer}`}
                className="flex items-center gap-2 flex-1 min-w-0 text-left bg-transparent border-none p-0 cursor-pointer"
              >
                <span className="font-mono-code text-[var(--text-3)] shrink-0">{tx.id}</span>
                <span className="text-[var(--text-2)] flex-1 min-w-0 truncate">
                  <span className="text-[var(--text-1)]">{tx.customer}</span>
                  <span className="text-[var(--text-3)]"> · {tx.causeLabel}</span>
                  {fullWorkspace && (
                    <span className="font-mono-code text-[0.62rem] text-[var(--text-3)] ml-1.5">
                      [{tx.gateway}]
                    </span>
                  )}
                </span>
              </button>

              <div className="flex items-center gap-1 shrink-0">
                {isResolved ? (
                  <span className="font-mono-code text-[0.6rem] uppercase px-1.5 py-0.5 rounded bg-[var(--accent-dim)] text-[var(--accent)] border border-[var(--accent-border)]">
                    {tx.status}
                  </span>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => resolveTransaction(tx.id, 'retried')}
                      className={`font-mono-code text-[0.62rem] rounded border border-[var(--border)] text-[var(--text-2)] hover:text-[var(--accent)] hover:border-[var(--accent-border)] transition-colors cursor-pointer ${
                        focusMode ? 'px-2.5 py-1' : 'px-1.5 py-0.5'
                      }`}
                    >
                      Retry
                    </button>
                    <button
                      type="button"
                      onClick={() => resolveTransaction(tx.id, 'refunded')}
                      className={`font-mono-code text-[0.62rem] rounded border border-[var(--border)] text-[var(--text-2)] hover:text-[var(--danger)] hover:border-[var(--danger)]/50 transition-colors cursor-pointer ${
                        focusMode ? 'px-2.5 py-1' : 'px-1.5 py-0.5'
                      }`}
                    >
                      Refund
                    </button>
                  </>
                )}
              </div>

              <span
                className={`font-mono-code shrink-0 w-[56px] text-right ${
                  isResolved ? 'text-[var(--text-3)] line-through' : 'text-[var(--danger)]'
                }`}
              >
                -${tx.amount.toLocaleString()}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

