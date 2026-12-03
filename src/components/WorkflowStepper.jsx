import React from 'react';
import { ChevronRight } from 'lucide-react';
import { WIDGET_IDS } from '../engine/intentClassifier';
import { useIntentStore } from '../store/intentStore';

export default function WorkflowStepper() {
  const workflowSteps = useIntentStore((s) => s.workflowSteps);
  const highlightedWidgetId = useIntentStore((s) => s.highlightedWidgetId);
  const layout = useIntentStore((s) => s.layout);
  const focusMode = useIntentStore((s) => s.focusMode);
  const focusWidgetById = useIntentStore((s) => s.focusWidgetById);

  if (!workflowSteps || workflowSteps.length === 0) return null;

  const totalWidgets = WIDGET_IDS.length;
  const visibleCount = WIDGET_IDS.filter((id) => (layout?.[id] || 'hidden') !== 'hidden').length;
  const hiddenCount = totalWidgets - visibleCount;

  return (
    <nav
      aria-label="Task workflow stepper"
      className="bg-[var(--surface)] border border-[var(--border)] rounded-[4px] px-3.5 py-2.5 flex items-center justify-between gap-3 flex-wrap"
    >
      <div className="flex items-center gap-1.5 overflow-x-auto min-w-0">
        <span className="font-mono-code text-[0.62rem] text-[var(--text-3)] uppercase tracking-[0.06em] shrink-0 mr-2">
          Workflow
        </span>

        {workflowSteps.map((step, index) => {
          const tier = layout?.[step.widgetId] || 'hidden';
          const isHidden = tier === 'hidden';
          const isHighlighted = highlightedWidgetId === step.widgetId;
          const stepNum = String(index + 1).padStart(2, '0');

          return (
            <React.Fragment key={step.id}>
              {index > 0 && (
                <ChevronRight className="w-3.5 h-3.5 text-[var(--text-3)] shrink-0" />
              )}
              <button
                type="button"
                disabled={isHidden}
                onClick={() => focusWidgetById(step.widgetId)}
                className={`font-mono-code text-[0.7rem] rounded-[3px] border transition-colors shrink-0 ${
                  focusMode ? 'px-3 py-1.5' : 'px-2.5 py-1'
                } ${
                  isHidden
                    ? 'border-[var(--border-2)] text-[var(--text-3)]/50 cursor-not-allowed'
                    : isHighlighted
                      ? 'border-[var(--accent)] bg-[var(--accent-dim)] text-[var(--accent)] cursor-pointer'
                      : 'border-[var(--border)] text-[var(--text-2)] hover:text-[var(--text-1)] hover:border-[var(--accent-border)] cursor-pointer'
                }`}
              >
                {stepNum} {step.label}
              </button>
            </React.Fragment>
          );
        })}
      </div>

      <div
        aria-label="Morph impact summary"
        className="font-mono-code text-[0.65rem] text-[var(--text-3)] shrink-0 flex items-center gap-2 border-l border-[var(--border-2)] pl-3"
      >
        <span>
          Visible: <strong className="text-[var(--accent)]">{visibleCount}/{totalWidgets}</strong>
        </span>
        <span>·</span>
        <span>
          Hidden: <strong className="text-[var(--text-2)]">{hiddenCount}</strong>
        </span>
      </div>
    </nav>
  );
}

