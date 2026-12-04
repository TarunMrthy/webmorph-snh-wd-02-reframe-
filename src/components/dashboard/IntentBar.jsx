import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Mic, Undo2, X } from 'lucide-react';
import {
  AUTOCOMPLETE_EXAMPLES,
  INTENT_METADATA,
  QUICK_INTENT_CHIPS,
} from '../../engine/intentClassifier';
import { useIntentStore } from '../../store/intentStore';

export default function IntentBar({ compact = false }) {
  const inputRef = useRef(null);
  const wrapRef = useRef(null);
  const [acOpen, setAcOpen] = useState(false);
  const [acIndex, setAcIndex] = useState(-1);
  const [listening, setListening] = useState(false);

  const queryInput = useIntentStore((s) => s.queryInput);
  const currentIntent = useIntentStore((s) => s.currentIntent);
  const confidence = useIntentStore((s) => s.confidence);
  const altSuggestions = useIntentStore((s) => s.altSuggestions);
  const queryAnswer = useIntentStore((s) => s.queryAnswer);
  const closeQueryAnswer = useIntentStore((s) => s.closeQueryAnswer);
  const isInterpreting = useIntentStore((s) => s.isInterpreting);
  const history = useIntentStore((s) => s.history);
  const undoStack = useIntentStore((s) => s.undoStack);
  const focusMode = useIntentStore((s) => s.focusMode);
  const setQueryInput = useIntentStore((s) => s.setQueryInput);
  const submitIntent = useIntentStore((s) => s.submitIntent);
  const restoreFromHistory = useIntentStore((s) => s.restoreFromHistory);
  const undoMorph = useIntentStore((s) => s.undoMorph);
  const showToast = useIntentStore((s) => s.showToast);

  const hasSpeechRec =
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  const matches = useMemo(() => {
    const trimmed = String(queryInput || '').trim().toLowerCase();
    if (!trimmed) return [];
    return AUTOCOMPLETE_EXAMPLES.filter((ex) => ex.toLowerCase().includes(trimmed)).slice(0, 3);
  }, [queryInput]);

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      const inField = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && !inField) {
        e.preventDefault();
        undoMorph();
        return;
      }

      if (e.key === '/' && !inField) {
        e.preventDefault();
        inputRef.current?.focus();
        return;
      }

      if (e.key === 'Escape') {
        setAcOpen(false);
        setAcIndex(-1);
        if (document.activeElement === inputRef.current) {
          inputRef.current.blur();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undoMorph]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setAcOpen(false);
      }
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  const handleVoiceInput = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) return;
    const recognition = new SpeechRec();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    setListening(true);

    recognition.onresult = (event) => {
      setListening(false);
      const transcript = event.results?.[0]?.[0]?.transcript?.trim();
      if (transcript) {
        setQueryInput(transcript);
        setAcOpen(false);
        submitIntent(transcript);
      } else {
        showToast('Voice not detected. Try again.', 'error');
      }
    };
    recognition.onerror = () => {
      setListening(false);
      showToast('Voice not detected. Try again.', 'error');
    };
    recognition.onnomatch = () => {
      setListening(false);
      showToast('Voice not detected. Try again.', 'error');
    };
    recognition.onend = () => setListening(false);
    try {
      recognition.start();
    } catch {
      setListening(false);
      showToast('Voice input unavailable in this browser.', 'error');
    }
  };

  const onFormSubmit = (e) => {
    e.preventDefault();
    if (acOpen && acIndex >= 0 && matches[acIndex]) {
      const pick = matches[acIndex];
      setAcOpen(false);
      setAcIndex(-1);
      submitIntent(pick);
      return;
    }
    setAcOpen(false);
    submitIntent();
  };

  const onInputKeyDown = (e) => {
    if (!acOpen || matches.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setAcIndex((prev) => (prev + 1) % matches.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setAcIndex((prev) => (prev <= 0 ? matches.length - 1 : prev - 1));
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setAcOpen(false);
      setAcIndex(-1);
    }
  };

  const pct = Math.round((confidence ?? 1) * 100);
  const confTone =
    pct >= 80
      ? 'text-[var(--success)]'
      : pct >= 60
        ? 'text-[var(--warning)]'
        : 'text-[var(--danger)]';

  return (
    <div ref={wrapRef} className="relative">
      <form
        id={compact ? 'intentBarWrap' : undefined}
        onSubmit={onFormSubmit}
        className={compact ? 'p-3.5 border-b border-[var(--border)] relative' : 'pb-3 relative'}
      >
        <div
          role="search"
          className={`flex items-center gap-2 bg-[var(--surface-2)] border border-[var(--border)] rounded-[4px] px-3 focus-within:border-[var(--accent-border)] transition-colors ${
            focusMode && !compact ? 'py-3' : 'py-2'
          }`}
        >
          <span className="font-mono-code text-[0.8rem] text-[var(--text-3)] shrink-0">/</span>
          <input
            ref={inputRef}
            type="text"
            value={queryInput}
            onChange={(e) => {
              setQueryInput(e.target.value);
              setAcOpen(true);
              setAcIndex(-1);
            }}
            onKeyDown={onInputKeyDown}
            placeholder="Describe what you need to investigate..."
            aria-label="Intent input"
            autoComplete="off"
            maxLength={140}
            className="bg-transparent border-none text-[var(--text-1)] font-ui text-[0.875rem] outline-none flex-1 min-w-0 placeholder:text-[var(--text-3)]"
          />

          {undoStack.length > 0 && compact && (
            <button
              type="button"
              onClick={undoMorph}
              title="Undo last intent (Ctrl+Z)"
              aria-label="Undo last intent"
              className="inline-flex items-center gap-1 font-mono-code text-[0.64rem] text-[var(--text-2)] hover:text-[var(--text-1)] border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 rounded-[3px] cursor-pointer shrink-0"
            >
              <Undo2 className="w-3 h-3" />
              <span className="hidden sm:inline">Undo</span>
            </button>
          )}

          {hasSpeechRec && (
            <button
              type="button"
              onClick={handleVoiceInput}
              aria-label="Voice intent input"
              title="Speak your intent"
              className={`w-[26px] h-[26px] rounded-[3px] border inline-flex items-center justify-center cursor-pointer shrink-0 transition-colors ${
                listening
                  ? 'border-[var(--accent)] text-[var(--accent)] bg-[var(--accent-dim)] animate-pulse'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-2)] hover:text-[var(--text-1)]'
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
            </button>
          )}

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

        {acOpen && matches.length > 0 && (
          <div
            role="listbox"
            aria-label="Intent suggestions"
            className="absolute left-3.5 right-3.5 top-[calc(100%-6px)] z-50 bg-[var(--surface)] border border-[var(--border)] rounded-[4px] shadow-xl overflow-hidden"
          >
            {matches.map((item, idx) => {
              const q = queryInput.trim().toLowerCase();
              const matchPos = item.toLowerCase().indexOf(q);
              const before = item.slice(0, matchPos);
              const hit = item.slice(matchPos, matchPos + q.length);
              const after = item.slice(matchPos + q.length);
              return (
                <button
                  key={item}
                  type="button"
                  role="option"
                  aria-selected={idx === acIndex}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setAcOpen(false);
                    setAcIndex(-1);
                    submitIntent(item);
                  }}
                  className={`w-full text-left px-3 py-2 text-[0.8rem] border-b border-[var(--border-2)] last:border-b-0 cursor-pointer transition-colors block ${
                    idx === acIndex
                      ? 'bg-[var(--surface-2)] text-[var(--text-1)]'
                      : 'bg-transparent text-[var(--text-2)] hover:bg-[var(--surface-2)] hover:text-[var(--text-1)]'
                  }`}
                >
                  {before}
                  <strong className="text-[var(--text-1)] font-semibold">{hit}</strong>
                  {after}
                </button>
              );
            })}
          </div>
        )}
      </form>

      <div
        className={`flex items-center justify-between gap-2 flex-wrap border-b border-[var(--border-2)] font-mono-code text-[0.66rem] ${
          compact ? 'px-4 py-1.5 bg-[var(--surface)]' : 'pb-2 mb-2'
        }`}
      >
        <span className={confTone}>{pct}% confident</span>
        {pct < 60 && altSuggestions.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap text-[var(--text-2)]">
            <span>Did you mean:</span>
            {altSuggestions.map((alt) => (
              <button
                key={alt}
                type="button"
                onClick={() => submitIntent(alt.replace('_', ' '))}
                className="px-1.5 py-0.5 rounded border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-1)] hover:border-[var(--accent-border)] cursor-pointer"
              >
                {INTENT_METADATA[alt] ? alt.replace('_', ' ') : alt}
              </button>
            ))}
          </div>
        )}
      </div>

      {queryAnswer && (
        <div
          role="region"
          aria-label="Data query answer"
          className="m-3.5 mb-0 p-3.5 bg-[var(--surface-2)] border border-[var(--accent-border)] border-l-2 border-l-[var(--accent)] rounded-[4px]"
        >
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="font-mono-code text-[0.7rem] text-[var(--accent-label)]">
              &gt; {queryAnswer.query}
            </span>
            <button
              type="button"
              onClick={closeQueryAnswer}
              aria-label="Close answer"
              className="p-0.5 text-[var(--text-2)] hover:text-[var(--text-1)] bg-transparent border border-[var(--border)] rounded cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-[0.84rem] text-[var(--text-1)] leading-[1.55]">
            {queryAnswer.answer}
          </p>
        </div>
      )}

      <div
        id={compact ? 'intentChips' : undefined}
        role="list"
        aria-label="Quick intent examples"
        className={`flex gap-1.5 items-center overflow-x-auto ${
          compact ? 'px-4 py-2.5 border-b border-[var(--border)]' : 'pb-3 flex-wrap'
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
              className={`font-mono-code text-[0.7rem] border rounded-[3px] cursor-pointer transition-all whitespace-nowrap shrink-0 ${
                focusMode && !compact ? 'px-3 py-1.5' : 'px-[9px] py-[3px]'
              } ${
                isActive
                  ? 'text-[var(--accent)] border-[var(--accent-border)] bg-[var(--accent-dim)]'
                  : 'text-[var(--text-2)] border-[var(--border)] hover:text-[var(--text-1)] hover:border-[var(--text-3)]'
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
                  title={`Restore layout snapshot (${item.query})`}
                  className={`font-mono-code text-[0.62rem] px-2 py-0.5 rounded-[2px] cursor-pointer shrink-0 transition-colors ${
                    isCurrent
                      ? 'text-[var(--accent)] bg-[var(--accent-dim)] border border-[var(--accent-border)]'
                      : 'text-[var(--text-2)] hover:text-[var(--text-1)]'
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
