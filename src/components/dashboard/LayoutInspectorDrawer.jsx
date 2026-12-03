import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, RotateCcw, X } from 'lucide-react';
import { WIDGET_LABELS } from '../../data/mockData';
import { useIntentStore } from '../../store/intentStore';

export default function LayoutInspectorDrawer() {
  const [copied, setCopied] = React.useState(false);

  const showTelemetry = useIntentStore((s) => s.showTelemetry);
  const toggleTelemetry = useIntentStore((s) => s.toggleTelemetry);
  const currentIntent = useIntentStore((s) => s.currentIntent);
  const intentLabel = useIntentStore((s) => s.intentLabel);
  const confidence = useIntentStore((s) => s.confidence);
  const engine = useIntentStore((s) => s.engine);
  const latencyMs = useIntentStore((s) => s.latencyMs);
  const focusMode = useIntentStore((s) => s.focusMode);
  const layout = useIntentStore((s) => s.layout);
  const order = useIntentStore((s) => s.order);
  const scores = useIntentStore((s) => s.scores);
  const reasoning = useIntentStore((s) => s.reasoning);
  const workflowSteps = useIntentStore((s) => s.workflowSteps);
  const feedbackBiases = useIntentStore((s) => s.feedbackBiases);
  const sendFeedback = useIntentStore((s) => s.sendFeedback);

  const activeIntentBiases = feedbackBiases?.[currentIntent] || {};
  const hasBiases = Object.keys(activeIntentBiases).length > 0;
  const isFlask = engine === 'flask-scorer';

  const fullPayload = {
    intent: currentIntent,
    label: intentLabel,
    confidence,
    engine,
    latencyMs,
    workflowSteps,
    layout,
    scores,
    reasoning,
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(fullPayload, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      return;
    }
  };

  return (
    <AnimatePresence>
      {showTelemetry && (
        <motion.aside
          initial={{ x: '100%', opacity: 0.5 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0.5 }}
          transition={{ type: 'spring', stiffness: 360, damping: 34 }}
          aria-label="Layout JSON Inspector Drawer"
          className="fixed top-0 right-0 bottom-0 w-full max-w-[440px] z-[200] bg-[var(--surface)] border-l border-[var(--border)] flex flex-col"
        >
          <div className="px-5 py-4 border-b border-[var(--border)] flex items-center justify-between gap-3 bg-[var(--surface-2)]">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono-code text-[0.75rem] text-[var(--accent)]">
                  Layout JSON Inspector
                </span>
                <span
                  className={`font-mono-code text-[0.6rem] px-1.5 py-0.5 rounded border ${
                    isFlask
                      ? 'border-[var(--accent-border)] bg-[var(--accent-dim)] text-[var(--accent)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-2)]'
                  }`}
                >
                  {engine} · {latencyMs}ms
                </span>
              </div>
              <div className="font-mono-code text-[0.65rem] text-[var(--text-3)] mt-1">
                confidence {confidence.toFixed(2)} · focusMode {String(focusMode)}
              </div>
            </div>
            <button
              type="button"
              onClick={toggleTelemetry}
              aria-label="Close inspector drawer"
              className="p-1.5 rounded border border-[var(--border)] text-[var(--text-2)] hover:text-[var(--text-1)] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            <div className="bg-[var(--base)] border border-[var(--border)] rounded-[4px] p-3.5 space-y-2">
              <div className="font-mono-code text-[0.65rem] text-[var(--text-3)] uppercase">
                Scoring Reasoning
              </div>
              <p className="text-[0.78rem] text-[var(--text-2)] leading-relaxed">{reasoning}</p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono-code text-[0.65rem] text-[var(--text-3)] uppercase">
                  Priority Score Matrix
                </span>
                {hasBiases && (
                  <button
                    type="button"
                    onClick={() => sendFeedback(null, 'reset')}
                    className="inline-flex items-center gap-1 font-mono-code text-[0.62rem] text-[var(--danger)] hover:underline bg-transparent border-none cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset biases</span>
                  </button>
                )}
              </div>

              <div className="border border-[var(--border)] rounded-[4px] overflow-hidden divide-y divide-[var(--border-2)]">
                {order.map((wid) => {
                  const s = scores?.[wid];
                  const tier = layout?.[wid] || 'hidden';
                  if (!s) return null;
                  return (
                    <div
                      key={wid}
                      className="bg-[var(--surface-2)]/70 px-3 py-2 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-[0.76rem] text-[var(--text-1)] truncate">
                          {WIDGET_LABELS[wid] || wid}
                        </div>
                        <div className="font-mono-code text-[0.6rem] text-[var(--text-3)]">
                          rel {s.intent_relevance} + urg {s.urgency_boost} + bias{' '}
                          {s.user_feedback_bias} - a11y {s.a11y_clutter_penalty}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`font-mono-code text-[0.6rem] px-1.5 py-0.5 rounded border ${
                            tier.includes('primary')
                              ? 'border-[var(--accent-border)] text-[var(--accent)] bg-[var(--accent-dim)]'
                              : tier === 'secondary'
                                ? 'border-[var(--border)] text-[var(--text-2)]'
                                : 'border-[var(--border-2)] text-[var(--text-3)]'
                          }`}
                        >
                          {tier}
                        </span>
                        <span className="font-mono-code text-[0.72rem] text-[var(--text-1)] w-7 text-right">
                          {s.score}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="font-mono-code text-[0.65rem] text-[var(--text-3)] uppercase mb-2">
                Workflow Steps
              </div>
              <div className="flex flex-wrap gap-1.5">
                {workflowSteps.map((step, idx) => (
                  <span
                    key={step.id}
                    className="font-mono-code text-[0.65rem] px-2 py-1 rounded border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-2)]"
                  >
                    {idx + 1}. {step.label} → {step.widgetId}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono-code text-[0.65rem] text-[var(--text-3)] uppercase">
                  Raw Payload
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 font-mono-code text-[0.62rem] px-2 py-1 rounded border border-[var(--border)] text-[var(--text-2)] hover:text-[var(--text-1)] cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-3 h-3 text-[var(--accent)]" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>{copied ? 'Copied' : 'Copy JSON'}</span>
                </button>
              </div>
              <pre className="p-3.5 rounded-[4px] bg-[var(--base)] border border-[var(--border)] font-mono-code text-[0.68rem] text-[var(--accent)] overflow-x-auto leading-relaxed">
                {JSON.stringify(fullPayload, null, 2)}
              </pre>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
