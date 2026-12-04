import React from 'react';
import { EyeOff, Pencil, Pin, RotateCcw } from 'lucide-react';
import { useIntentStore } from '../../store/intentStore';

export default function WidgetHeader({
  widgetId,
  title,
  isPrimary,
  fullWorkspace,
  statusDot,
  rightBadge,
}) {
  const focusMode = useIntentStore((s) => s.focusMode);
  const scores = useIntentStore((s) => s.scores);
  const pinnedWidgets = useIntentStore((s) => s.pinnedWidgets);
  const dismissedWidgets = useIntentStore((s) => s.dismissedWidgets);
  const widgetNotes = useIntentStore((s) => s.widgetNotes);
  const sendFeedback = useIntentStore((s) => s.sendFeedback);
  const toggleWidgetNote = useIntentStore((s) => s.toggleWidgetNote);

  const scoreObj = scores?.[widgetId];
  const isPinned = pinnedWidgets.includes(widgetId) || (scoreObj?.user_feedback_bias || 0) > 0;
  const isDismissed =
    dismissedWidgets.includes(widgetId) || (scoreObj?.user_feedback_bias || 0) < 0;
  const hasSavedNote = Boolean(String(widgetNotes?.[widgetId] || '').trim());

  const btnSizing = focusMode ? 'min-w-[34px] min-h-[34px] p-1.5' : 'p-1';

  return (
    <div className="flex items-center justify-between flex-wrap gap-2 mb-2 min-w-0">
      <div className="flex items-center gap-2 min-w-0">
        <span
          className={`font-mono-code tracking-[0.04em] uppercase truncate ${
            focusMode ? 'text-[0.75rem] text-[var(--text-2)]' : 'text-[0.65rem] text-[var(--text-3)]'
          }`}
        >
          {title}
        </span>
        {isPrimary && fullWorkspace && (
          <span className="font-mono-code text-[0.58rem] text-[var(--accent)] px-1.5 py-0.5 rounded bg-[var(--accent-dim)] border border-[var(--accent-border)] shrink-0">
            PRIMARY
          </span>
        )}
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {rightBadge}
        {fullWorkspace && scoreObj && (
          <span
            title={`Priority score: ${scoreObj.score}/100`}
            className="font-mono-code text-[0.6rem] text-[var(--text-3)] px-1.5 py-0.5 rounded border border-[var(--border)] bg-[var(--surface)]"
          >
            {scoreObj.score}
          </span>
        )}

        <div className="flex items-center gap-1 no-print">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleWidgetNote(widgetId);
            }}
            title="Add or view investigation note"
            aria-label={`Toggle note for ${title}`}
            className={`${btnSizing} rounded border transition-colors cursor-pointer ${
              hasSavedNote
                ? 'border-[var(--accent-border)] bg-[var(--accent-dim)] text-[var(--accent)]'
                : 'border-transparent text-[var(--text-3)] hover:text-[var(--text-1)] hover:border-[var(--border)]'
            }`}
          >
            <Pencil className="w-3 h-3" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              sendFeedback(widgetId, isPinned ? 'reset' : 'pin');
            }}
            title={isPinned ? 'Unpin widget' : 'Pin widget (+25 priority)'}
            aria-label={isPinned ? `Unpin ${title}` : `Pin ${title}`}
            aria-pressed={isPinned}
            className={`${btnSizing} rounded border transition-colors cursor-pointer ${
              isPinned
                ? 'border-[var(--accent)] bg-[var(--accent-dim)] text-[var(--accent)]'
                : 'border-transparent text-[var(--text-3)] hover:text-[var(--text-1)] hover:border-[var(--border)]'
            }`}
          >
            <Pin className="w-3 h-3" />
          </button>

          {fullWorkspace && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                sendFeedback(widgetId, isDismissed ? 'reset' : 'dismiss');
              }}
              title={isDismissed ? 'Reset dismiss bias' : 'Dismiss widget (-25 priority)'}
              aria-label={isDismissed ? `Reset ${title}` : `Dismiss ${title}`}
              className={`${btnSizing} rounded border transition-colors cursor-pointer ${
                isDismissed
                  ? 'border-[var(--danger)]/50 bg-[var(--danger)]/10 text-[var(--danger)]'
                  : 'border-[var(--border)] text-[var(--text-3)] hover:text-[var(--danger)] hover:border-[var(--danger)]/40'
              }`}
            >
              {isDismissed ? <RotateCcw className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
            </button>
          )}
        </div>
        {statusDot}
      </div>
    </div>
  );
}
