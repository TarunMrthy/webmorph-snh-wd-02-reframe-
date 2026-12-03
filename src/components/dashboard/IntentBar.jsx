import React, { useEffect, useRef } from 'react';
import { QUICK_INTENT_CHIPS } from '../../engine/intentClassifier';
import { useIntentStore } from '../../store/intentStore';

export default function IntentBar({ compact = false }) {
  const inputRef = useRef(null);
  const queryInput = useIntentStore((s) => s.queryInput);
  const currentIntent = useIntentStore((s) => s.currentIntent);
  const isInterpreting = useIntentStore((s) => s.isInterpreting);
  const history = useIntentStore((s) => s.history);
  const focusMode = useIntentStore((s) => s.focusMode);
  const setQueryInput = useIntentStore((s) => s.setQueryInput);
  const submitIntent = useIntentStore((s) => s.submitIntent);
  const restoreFromHistory = useIntentStore((s) => s.restoreFromHistory);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const onFormSubmit = (e) => {
    e.preventDefault();
    submitIntent();
  };

  return (
    <div>
      <form
        onSubmit={onFormSubmit}
        className={compact ? 'p-3.5 border-b border-[var(--border)]' : 'pb-3'}
      >
        <div
          role="search"
          className={`flex items-center gap-2.5 bg-[var(--surface-2)] border border-[var(--border)] rounded-[4px] px-3.5 focus-within:border-[var(--accent-border)] transition-colors ${
            focusMode && !compact ? 'py-3' : 'py-2'
          }`}
        >
          <span className="font-mono-code text-[0.8rem] text-[var(--text-3)] shrink-0">/</span>
          <input
            ref={inputRef}
            type="text"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder="Describe what you need to investigate..."
            aria-label="Intent input"
            autoComplete="off"
            maxLength={120}
            className="bg-transparent border-none text-[var(--text-1)] font-ui text-[0.875rem] outline-none flex-1 min-w-0 placeholder:text-[var(--text-3)]"
          />
          <button
            type="submit"
            disabled={isInterpreting}
            aria-label="Submit intent"
            className={`bg-[var(--accent)] border-none text-[var(--base)] font-mono-code text-[0.72rem] font-medium rounded-[3px] cursor-pointer shrink-0 hover:opacity-85 transition-opacity disabled:opacity-60 ${
              focusMode && !compact ? 'px-4 py-1.5' : 'px-2.5 py-1'
            }`}
          >
            {isInterpreting ? '...' : 'run'}
          </button>
        </div>
      </form>

      <div
        role="list"
        aria-label="Quick intent examples"
        className={`flex gap-1.5 flex-wrap items-center ${
          compact ? 'px-4 py-2.5 border-b border-[var(--border)] hidden sm:flex' : 'pb-3'
        }`}
      >
        {QUICK_INTENT_CHIPS.map((chip) => {
          const isActive = currentIntent === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              role="listitem"
              onClick={() => submitIntent(chip.query)}
              className={`font-mono-code text-[0.7rem] border rounded-[3px] cursor-pointer transition-all whitespace-nowrap ${
                focusMode && !compact ? 'px-3 py-1.5' : 'px-[9px] py-[3px]'
              } ${
                isActive
                  ? 'text-[var(--accent)] border-[var(--accent-border)] bg-[var(--accent-dim)]'
                  : 'text-[var(--text-3)] border-[var(--border)] hover:text-[var(--text-1)] hover:border-[var(--text-3)]'
              }`}
            >
              {chip.chipLabel}
            </button>
          );
        })}
      </div>

      {history.length > 0 && (
        <div
          aria-label="Intent breadcrumb history"
          className={`flex items-center gap-1.5 overflow-x-auto ${
            compact
              ? 'px-4 py-1.5 border-b border-[var(--border-2)] bg-[var(--base)]/40'
              : 'pb-3'
          }`}
        >
          <span className="font-mono-code text-[0.62rem] text-[var(--text-3)] shrink-0 mr-1">
            history:
          </span>
          {history.map((item, idx) => {
            const isCurrent = idx === history.length - 1 && item.intent === currentIntent;
            return (
              <React.Fragment key={item.id}>
                {idx > 0 && (
                  <span className="font-mono-code text-[0.62rem] text-[var(--text-3)] shrink-0">
                    →
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => restoreFromHistory(item)}
                  title={`Restore "${item.query}"`}
                  className={`font-mono-code text-[0.62rem] px-2 py-0.5 rounded-[2px] cursor-pointer shrink-0 transition-colors ${
                    isCurrent
                      ? 'text-[var(--accent)] bg-[var(--accent-dim)] border border-[var(--accent-border)]'
                      : 'text-[var(--text-3)] hover:text-[var(--text-2)]'
                  }`}
                >
                  {item.intent.replace('_', ' ')}
                </button>
              </React.Fragment>
            );
          })}
        </div>
      )}
    </div>
  );
}
