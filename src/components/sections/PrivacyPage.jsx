import React from 'react';
import { siteConfig } from '../../config/siteConfig';

export default function PrivacyPage({ onNavigate }) {
  return (
    <section className="pt-[104px] pb-20 px-6 max-w-[820px] mx-auto">
      <div className="font-mono-code text-[0.72rem] text-[var(--accent-label)] tracking-[0.08em] uppercase mb-4">
        Legal / Privacy Policy
      </div>
      <h1 className="font-display text-[clamp(2rem,3.5vw,2.8rem)] leading-[1.1] tracking-[-0.02em] text-[var(--text-1)] mb-4">
        Privacy Policy
      </h1>
      <p className="font-mono-code text-[0.75rem] text-[var(--text-3)] mb-10">
        Last updated: {siteConfig.year} · {siteConfig.brandName} ({siteConfig.trackCode})
      </p>

      <div className="space-y-6">
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[4px] p-6">
          <h2 className="font-display text-[1.25rem] text-[var(--text-1)] mb-2">
            1. Data We Collect
          </h2>
          <p className="text-[0.9rem] text-[var(--text-2)] leading-[1.65]">
            {siteConfig.brandName} processes natural-language intent queries in memory solely to
            compute widget priority scores and restructure the active dashboard layout. No personal
            usage profiles or analytics queries are stored permanently by our servers.
          </p>
        </div>

        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[4px] p-6">
          <h2 className="font-display text-[1.25rem] text-[var(--text-1)] mb-2">
            2. Contact Form Submissions
          </h2>
          <p className="text-[0.9rem] text-[var(--text-2)] leading-[1.65]">
            Contact form submissions (name, email address, and message) are validated on the server
            and stored privately in the site operator&apos;s inbox/message store (or forwarded via the
            configured form-delivery provider) solely to respond to your inquiry. They are never
            sold or shared with advertising networks.
          </p>
        </div>

        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[4px] p-6">
          <h2 className="font-display text-[1.25rem] text-[var(--text-1)] mb-2">
            3. Local Preferences &amp; Rate Limiting
          </h2>
          <p className="text-[0.9rem] text-[var(--text-2)] leading-[1.65]">
            Optional widget pin and dismiss preferences are stored locally in your browser or
            transient workspace state. API endpoints apply IP-based rate limiting (20 requests per
            minute) in memory to protect service availability.
          </p>
        </div>

        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[4px] p-6">
          <h2 className="font-display text-[1.25rem] text-[var(--text-1)] mb-2">
            4. Data Requests &amp; Contact
          </h2>
          <p className="text-[0.9rem] text-[var(--text-2)] leading-[1.65]">
            For privacy questions or data inquiries, contact{' '}
            <a
              href={`mailto:${siteConfig.contact.email}`}
              className="text-[var(--accent)] underline underline-offset-4"
            >
              {siteConfig.contact.email}
            </a>
            .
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
          href="/terms"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/terms');
          }}
          className="text-[var(--text-2)] hover:text-[var(--text-1)] border border-[var(--border)] font-ui text-[0.875rem] px-5 py-2.5 rounded-[4px] no-underline transition-colors"
        >
          Read Terms of Service
        </a>
      </div>
    </section>
  );
}

