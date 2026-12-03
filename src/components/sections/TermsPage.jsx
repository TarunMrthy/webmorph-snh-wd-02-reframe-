import React from 'react';
import { siteConfig } from '../../config/siteConfig';

export default function TermsPage({ onNavigate }) {
  return (
    <section className="pt-[104px] pb-20 px-6 max-w-[820px] mx-auto">
      <div className="font-mono-code text-[0.72rem] text-[var(--accent-label)] tracking-[0.08em] uppercase mb-4">
        Legal / Terms of Service
      </div>
      <h1 className="font-display text-[clamp(2rem,3.5vw,2.8rem)] leading-[1.1] tracking-[-0.02em] text-[var(--text-1)] mb-4">
        Terms of Service
      </h1>
      <p className="font-mono-code text-[0.75rem] text-[var(--text-3)] mb-10">
        Last updated: {siteConfig.year} · {siteConfig.brandName} ({siteConfig.trackCode})
      </p>

      <div className="space-y-6">
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[4px] p-6">
          <h2 className="font-display text-[1.25rem] text-[var(--text-1)] mb-2">
            1. Acceptable Use
          </h2>
          <p className="text-[0.9rem] text-[var(--text-2)] leading-[1.65]">
            You agree to use {siteConfig.brandName} only for lawful analytics exploration and
            interface evaluation. Automated scraping, rate-limit evasion, injection attempts, or
            disruptive load generation against API endpoints are strictly prohibited.
          </p>
        </div>

        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[4px] p-6">
          <h2 className="font-display text-[1.25rem] text-[var(--text-1)] mb-2">
            2. No Warranty
          </h2>
          <p className="text-[0.9rem] text-[var(--text-2)] leading-[1.65]">
            This software is provided &ldquo;AS IS&rdquo; and &ldquo;AS AVAILABLE&rdquo; without
            warranties of any kind, express or implied, including merchantability, fitness for a
            particular purpose, or uninterrupted availability.
          </p>
        </div>

        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[4px] p-6">
          <h2 className="font-display text-[1.25rem] text-[var(--text-1)] mb-2">
            3. Right to Terminate Access
          </h2>
          <p className="text-[0.9rem] text-[var(--text-2)] leading-[1.65]">
            We reserve the right to suspend, throttle, or terminate access to the application or API
            for any IP address or client that violates these terms, exceeds rate limits, or poses a
            security risk.
          </p>
        </div>

        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[4px] p-6">
          <h2 className="font-display text-[1.25rem] text-[var(--text-1)] mb-2">
            4. Governing Law
          </h2>
          <p className="text-[0.9rem] text-[var(--text-2)] leading-[1.65]">
            These Terms of Service are governed by and construed in accordance with the laws of
            India, with exclusive jurisdiction in the courts of Bengaluru, Karnataka.
          </p>
        </div>
      </div>

      <div className="mt-10 flex items-center gap-4 flex-wrap">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="bg-[var(--accent)] text-[var(--base)] font-ui text-[0.875rem] font-semibold px-6 py-2.5 rounded-[4px] no-underline hover:opacity-90 transition-opacity"
        >
          Back to home
        </a>
        <a
          href="/privacy"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/privacy');
          }}
          className="text-[var(--text-2)] hover:text-[var(--text-1)] border border-[var(--border)] font-ui text-[0.875rem] px-5 py-2.5 rounded-[4px] no-underline transition-colors"
        >
          Read Privacy Policy
        </a>
      </div>
    </section>
  );
}

