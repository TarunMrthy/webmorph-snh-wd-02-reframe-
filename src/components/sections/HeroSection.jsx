import React from 'react';
import { Play } from 'lucide-react';
import { siteConfig } from '../../config/siteConfig';
import { useIntentStore } from '../../store/intentStore';
import MorphDemoWindow from '../dashboard/MorphDemoWindow';

export default function HeroSection({ onScrollToDemo }) {
  const setWorkspaceOpen = useIntentStore((s) => s.setWorkspaceOpen);
  const startAutoDemo = useIntentStore((s) => s.startAutoDemo);

  return (
    <section
      id="home"
      className="pt-[88px] pb-20 px-6 max-w-[1280px] min-h-[calc(100vh-56px)] mx-auto grid grid-cols-1 md:grid-cols-[1fr_1.1fr] gap-9 md:gap-[60px] items-start"
    >
      <div className="md:sticky md:top-[88px] md:min-h-[420px] md:flex md:flex-col md:justify-center">
        <div className="font-mono-code text-[0.75rem] text-[var(--accent-label)] tracking-[0.08em] mb-5 flex items-center gap-2">
          <span className="w-5 h-px bg-[var(--accent-label)] inline-block" />
          {siteConfig.trackCode} / {siteConfig.brandName}
        </div>
        <h1 className="font-display text-[clamp(2rem,3.5vw,3.2rem)] leading-[1.1] tracking-[-0.02em] text-[var(--text-1)] mb-5">
          Interfaces that
          <br />
          <em className="italic text-[var(--accent)]">restructure</em>
          <br />
          around intent.
        </h1>
        <p className="text-[var(--text-2)] text-[1rem] leading-[1.65] max-w-[44ch] mb-9">
          Type what you need to accomplish. Reframe interprets your goal and rebuilds the entire
          dashboard around it — no clicking through menus, no hunting for data.
        </p>
        <div className="flex gap-3 flex-wrap items-center">
          <button
            type="button"
            onClick={startAutoDemo}
            className="inline-flex items-center justify-center gap-2 bg-[var(--accent)] text-[var(--base)] border border-[var(--accent)] py-[11px] px-6 font-ui text-[0.875rem] font-semibold rounded-[4px] cursor-pointer hover:opacity-90 transition-opacity shadow-[0_0_0_2px_var(--accent-dim)] w-full sm:w-auto"
          >
            <Play className="w-3.5 h-3.5 fill-current shrink-0" />
            <span>Auto Demo</span>
          </button>
          <button
            type="button"
            onClick={() => setWorkspaceOpen(true)}
            className="bg-transparent text-[var(--text-1)] border border-[var(--border)] py-[11px] px-5 font-ui text-[0.875rem] font-medium rounded-[4px] cursor-pointer hover:border-[var(--accent-border)] transition-colors w-full sm:w-auto"
          >
            Open full workspace
          </button>
          <button
            type="button"
            onClick={onScrollToDemo}
            className="bg-transparent text-[var(--text-2)] border border-[var(--border)] py-[11px] px-5 font-ui text-[0.875rem] font-normal rounded-[4px] cursor-pointer hover:border-[var(--text-3)] hover:text-[var(--text-1)] transition-colors w-full sm:w-auto"
          >
            Try below
          </button>
        </div>
      </div>

      <MorphDemoWindow />
    </section>
  );
}
