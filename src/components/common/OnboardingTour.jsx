import React, { useEffect, useState } from 'react';
import { useIntentStore } from '../../store/intentStore';

const STEPS = [
  {
    targetId: 'intentBarWrap',
    title: 'Intent Input',
    desc: 'Type any goal in plain English — or ask questions starting with "what", "why", or "how".',
  },
  {
    targetId: 'intentChips',
    title: 'Quick Intents',
    desc: 'Pick a quick intent pill or use "vs" between two goals to compare side-by-side.',
  },
  {
    targetId: 'dashboardGridDemo',
    title: 'Adaptive Grid',
    desc: 'Primary widgets promote with notes, freshness tracking, pinning, and threshold alerts.',
  },
  {
    targetId: 'exportPdfBtn',
    title: 'PDF Export',
    desc: 'Export your active layout snapshot and saved investigation notes as a styled PDF report.',
  },
];

export default function OnboardingTour() {
  const onboardingStep = useIntentStore((s) => s.onboardingStep);
  const nextOnboardingStep = useIntentStore((s) => s.nextOnboardingStep);
  const endOnboarding = useIntentStore((s) => s.endOnboarding);
  const [pos, setPos] = useState({ top: 100, left: 24 });

  useEffect(() => {
    if (onboardingStep === null) return;
    const step = STEPS[onboardingStep];
    if (!step) return;
    const target = document.getElementById(step.targetId);
    if (!target) {
      endOnboarding();
      return;
    }
    const rect = target.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const top = spaceBelow >= 170 ? rect.bottom + 10 : Math.max(68, rect.top - 160);
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - 296));
    setPos({ top, left });
  }, [onboardingStep, endOnboarding]);

  if (onboardingStep === null || !STEPS[onboardingStep]) return null;
  const step = STEPS[onboardingStep];

  return (
    <>
      <div
        onClick={endOnboarding}
        className="fixed inset-0 bg-black/40 z-[900]"
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="false"
        aria-label="Guided onboarding tooltip"
        style={{ top: `${pos.top}px`, left: `${pos.left}px` }}
        className="fixed z-[910] w-[280px] max-w-[calc(100vw-24px)] bg-[var(--surface)] border border-[var(--accent-border)] rounded-[6px] p-4 shadow-2xl"
      >
        <div className="font-mono-code text-[0.62rem] text-[var(--accent-label)] mb-1">
          Step {onboardingStep + 1} of {STEPS.length}
        </div>
        <h3 className="font-display text-[1.15rem] text-[var(--text-1)] mb-1.5">{step.title}</h3>
        <p className="text-[0.8rem] text-[var(--text-2)] leading-[1.5] mb-3">{step.desc}</p>
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={endOnboarding}
            className="bg-transparent border border-[var(--border)] text-[var(--text-2)] hover:text-[var(--text-1)] font-mono-code text-[0.66rem] px-2.5 py-1 rounded-[3px] cursor-pointer"
          >
            Skip
          </button>
          <button
            type="button"
            onClick={nextOnboardingStep}
            className="bg-[var(--accent)] border-none text-[var(--base)] font-mono-code text-[0.68rem] font-medium px-3 py-1 rounded-[3px] cursor-pointer"
          >
            {onboardingStep === STEPS.length - 1 ? 'Done' : 'Next'}
          </button>
        </div>
      </div>
    </>
  );
}
