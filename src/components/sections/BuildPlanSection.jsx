import React from 'react';
import Reveal from '../common/Reveal';

const MILESTONES = [
  {
    day: 'Day 1',
    task: 'Setup + Backend',
    detail:
      'Vite + React scaffold, Tailwind, Flask running. /api/interpret-intent endpoint returning layout configs. Zustand store wired to intent state.',
    done: true,
  },
  {
    day: 'Day 2',
    task: 'Widgets + Layout Engine',
    detail:
      'All 6 widget components built with mock data. LayoutEngine reads intent config and positions widgets. Switching works seamlessly.',
    done: true,
  },
  {
    day: 'Day 3',
    task: 'Intent Bar + Framer Motion',
    detail:
      'Floating intent input, AnimatePresence + layout prop on every widget. Active widgets get left-border accent. Intent breadcrumb history added.',
    done: true,
  },
  {
    day: 'Day 4',
    task: 'Polish + Demo prep',
    detail:
      'Typography finalized, responsive pass, 4 scripted demo intents rehearsed, README written, ready for Vercel deployment.',
    done: true,
  },
];

export default function BuildPlanSection() {
  return (
    <section id="build-plan" className="max-w-[1280px] mx-auto px-6 py-20">
      <Reveal>
        <div className="font-mono-code text-[0.72rem] text-[var(--accent-label)] tracking-[0.08em] uppercase mb-4">
          Timeline
        </div>
        <h2 className="font-display text-[clamp(1.6rem,2.5vw,2.2rem)] tracking-[-0.02em] mb-12 max-w-[36ch]">
          Four days to a demoable, impressive build.
        </h2>
      </Reveal>

      <Reveal className="max-w-[600px]">
        <div className="relative pl-6 before:content-[''] before:absolute before:left-0 before:top-2 before:bottom-2 before:w-px before:bg-[var(--border)]">
          {MILESTONES.map((item) => (
            <div key={item.day} className="relative mb-7 last:mb-0">
              <span
                className={`absolute -left-[28px] top-[7px] w-[7px] h-[7px] rounded-full border ${item.done
                    ? 'bg-[var(--accent)] border-[var(--accent)]'
                    : 'bg-[var(--border)] border-[var(--border)]'
                  }`}
              />
              <div className="font-mono-code text-[0.65rem] text-[var(--accent-label)] mb-1">
                {item.day}
              </div>
              <div className="text-[0.875rem] text-[var(--text-1)] font-medium mb-1">
                {item.task}
              </div>
              <div className="text-[0.8rem] text-[var(--text-2)] leading-[1.5]">{item.detail}</div>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

