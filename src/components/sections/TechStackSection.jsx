import React from 'react';
import Reveal from '../common/Reveal';

const STACK_ITEMS = [
  { layer: 'frontend', name: 'React + Vite' },
  { layer: 'styling', name: 'Tailwind CSS' },
  { layer: 'animation', name: 'Framer Motion' },
  { layer: 'charts', name: 'Recharts' },
  { layer: 'state', name: 'Zustand' },
  { layer: 'backend', name: 'Flask (Python)' },
  { layer: 'intent AI', name: 'Claude Haiku API' },
  { layer: 'persistence', name: 'LocalStorage + Memory' },
];

export default function TechStackSection() {
  return (
    <div id="stack" className="border-y border-[var(--border)] bg-[var(--surface)] my-6">
      <div className="max-w-[1280px] mx-auto px-6 py-20 grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-9 md:gap-[60px] items-start">
        <Reveal>
          <div className="font-mono-code text-[0.72rem] text-[var(--accent-label)] tracking-[0.08em] uppercase mb-4">
            Architecture
          </div>
          <h2 className="font-display text-[1.5rem] tracking-[-0.02em] mb-4">
            What it&apos;s built with
          </h2>
          <p className="text-[0.875rem] text-[var(--text-2)] leading-[1.65] max-w-[34ch]">
            Every tool chosen for speed-to-demo, not for résumé padding. No unnecessary abstraction.
          </p>
        </Reveal>

        <Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {STACK_ITEMS.map((item) => (
              <div
                key={item.layer}
                className="bg-[var(--surface-2)] border border-[var(--border)] rounded-[3px] px-4 py-3.5"
              >
                <span className="font-mono-code text-[0.65rem] text-[var(--text-3)] mb-1 block">
                  {item.layer}
                </span>
                <div className="text-[0.875rem] text-[var(--text-1)] font-medium">{item.name}</div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </div>
  );
}

