import React from 'react';
import Reveal from '../common/Reveal';

const STEPS = [
  {
    num: '01',
    title: 'Intent capture',
    description:
      'The user types a goal in plain language. The input accepts full sentences, keywords, or anything in between.',
  },
  {
    num: '02',
    title: 'Classification',
    description:
      'A lightweight Python classifier maps the input to a named intent. Complex queries fall back to a Claude API call for precision.',
  },
  {
    num: '03',
    title: 'Layout morphing',
    description:
      'The frontend receives a layout config — primary, secondary, hidden — and Framer Motion handles all transitions automatically.',
  },
];

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="max-w-[1280px] mx-auto px-6 py-24">
      <Reveal>
        <div className="font-mono-code text-[0.72rem] text-[var(--accent-label)] tracking-[0.08em] uppercase mb-4">
          Process
        </div>
        <h2 className="font-display text-[clamp(1.6rem,2.5vw,2.2rem)] tracking-[-0.02em] mb-12 max-w-[36ch]">
          From natural language to restructured interface, in under 300ms.
        </h2>
      </Reveal>

      <Reveal>
        <div className="grid grid-cols-1 md:grid-cols-3 border border-[var(--border)] rounded-[4px] overflow-hidden bg-[var(--border)] gap-px">
          {STEPS.map((step) => (
            <div key={step.num} className="bg-[var(--surface)] px-7 py-8 relative">
              <span className="absolute top-0 left-7 w-6 h-[2px] bg-[var(--accent-label)]" />
              <span className="font-mono-code text-[0.65rem] text-[var(--text-3)] mb-4 block">
                {step.num}
              </span>
              <h3 className="font-display text-[1.1rem] mb-2.5 text-[var(--text-1)]">
                {step.title}
              </h3>
              <p className="text-[0.875rem] text-[var(--text-2)] leading-[1.6] max-w-[30ch]">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

