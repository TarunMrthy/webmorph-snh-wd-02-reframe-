import React from 'react';
import { useIntentStore } from '../../store/intentStore';
import WidgetHeader from './WidgetHeader';

export default function EventTimelineWidget({ tier = 'secondary', fullWorkspace = false }) {
  const events = useIntentStore((s) => s.events);
  const selectedTxId = useIntentStore((s) => s.selectedTxId);
  const selectedCauseKey = useIntentStore((s) => s.selectedCauseKey);
  const selectTransaction = useIntentStore((s) => s.selectTransaction);

  const isPrimary = tier === 'primary';
  const visibleEvents = isPrimary ? events : events.slice(0, 3);
  const hasContext = Boolean(selectedTxId || selectedCauseKey);

  return (
    <div className="flex flex-col h-full justify-between">
      <WidgetHeader
        widgetId="events"
        title="Event Timeline"
        isPrimary={isPrimary}
        fullWorkspace={fullWorkspace}
        rightBadge={
          isPrimary ? (
            <span className="font-mono-code text-[0.62rem] text-[var(--text-3)]">
              {events.length} events
            </span>
          ) : null
        }
      />

      <div
        className={`flex flex-col gap-[6px] mt-1 ${
          isPrimary ? 'max-h-[270px] overflow-y-auto pr-1' : ''
        }`}
      >
        {visibleEvents.map((ev) => {
          const matchesTx = selectedTxId ? ev.txId === selectedTxId : false;
          const matchesCause =
            !selectedTxId && selectedCauseKey ? ev.causeKey === selectedCauseKey : false;
          const isMatched = matchesTx || matchesCause;
          const isDimmed = hasContext && !isMatched;

          const dotColor =
            ev.severity === 'ok'
              ? 'bg-[var(--success)]'
              : ev.severity === 'warning'
                ? 'bg-[var(--warning)]'
                : 'bg-[var(--danger)]';

          return (
            <div
              key={ev.id}
              className={`flex gap-2.5 items-start rounded-[3px] px-2 py-1.5 transition-all ${
                isMatched
                  ? 'bg-[var(--accent-dim)] border border-[var(--accent-border)]'
                  : isDimmed
                    ? 'opacity-35'
                    : ''
              }`}
            >
              <span className="font-mono-code text-[0.65rem] text-[var(--text-3)] shrink-0 pt-[1px] min-w-[54px]">
                {ev.time}
              </span>
              <span className={`w-[5px] h-[5px] rounded-full shrink-0 mt-[6px] ${dotColor}`} />
              <div className="flex-1 min-w-0">
                <span
                  className={`text-[0.75rem] leading-snug ${
                    isMatched ? 'text-[var(--text-1)]' : 'text-[var(--text-2)]'
                  }`}
                >
                  {ev.message}
                </span>
                {isPrimary && ev.txId && (
                  <button
                    type="button"
                    onClick={() => selectTransaction(ev.txId)}
                    className={`ml-2 inline-flex font-mono-code text-[0.6rem] px-1.5 py-0.5 rounded border cursor-pointer transition-colors ${
                      selectedTxId === ev.txId
                        ? 'border-[var(--accent)] bg-[var(--accent-dim)] text-[var(--accent)]'
                        : 'border-[var(--border)] text-[var(--text-3)] hover:text-[var(--accent)] hover:border-[var(--accent-border)]'
                    }`}
                  >
                    {ev.txId}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
