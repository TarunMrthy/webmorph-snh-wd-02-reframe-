import React from 'react';
import { siteConfig } from '../../config/siteConfig';
import LogoMark from './LogoMark';

export default function Footer({ onGoHome, onScrollToDemo, onNavigate }) {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="max-w-[1280px] mx-auto px-6 pt-10 pb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-[1.5fr_1fr_1fr_1fr] gap-7 md:gap-10 mb-9">
          <div className="sm:col-span-2 md:col-span-1">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onGoHome('#home');
              }}
              aria-label="Reframe home"
              className="inline-flex items-center gap-2 no-underline mb-2.5"
            >
              <LogoMark />
              <span className="font-display text-[1rem] text-[var(--text-1)]">
                {siteConfig.brandName}
              </span>
            </a>
            <p className="text-[0.8rem] text-[var(--text-3)] leading-[1.6] max-w-[30ch]">
              An intent-native analytics dashboard built for the SpectoV SNH hackathon. Interfaces
              that restructure themselves around what you&apos;re trying to accomplish.
            </p>
          </div>

          <div>
            <div className="font-mono-code text-[0.65rem] text-[var(--text-3)] tracking-[0.06em] uppercase mb-3.5">
              Navigation
            </div>
            <ul className="list-none flex flex-col gap-2">
              <li>
                <a
                  href="/#home"
                  onClick={(e) => {
                    e.preventDefault();
                    onGoHome('#home');
                  }}
                  className="text-[var(--text-3)] hover:text-[var(--text-2)] no-underline text-[0.8rem] transition-colors"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="/#how-it-works"
                  onClick={(e) => {
                    e.preventDefault();
                    onGoHome('#how-it-works');
                  }}
                  className="text-[var(--text-3)] hover:text-[var(--text-2)] no-underline text-[0.8rem] transition-colors"
                >
                  How it works
                </a>
              </li>
              <li>
                <a
                  href="/#stack"
                  onClick={(e) => {
                    e.preventDefault();
                    onGoHome('#stack');
                  }}
                  className="text-[var(--text-3)] hover:text-[var(--text-2)] no-underline text-[0.8rem] transition-colors"
                >
                  Stack
                </a>
              </li>
              <li>
                <a
                  href="/#build-plan"
                  onClick={(e) => {
                    e.preventDefault();
                    onGoHome('#build-plan');
                  }}
                  className="text-[var(--text-3)] hover:text-[var(--text-2)] no-underline text-[0.8rem] transition-colors"
                >
                  Build plan
                </a>
              </li>
              <li>
                <a
                  href="/#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    onGoHome('#contact');
                  }}
                  className="text-[var(--text-3)] hover:text-[var(--text-2)] no-underline text-[0.8rem] transition-colors"
                >
                  Contact
                </a>
              </li>
            </ul>
          </div>

          <div>
            <div className="font-mono-code text-[0.65rem] text-[var(--text-3)] tracking-[0.06em] uppercase mb-3.5">
              Project
            </div>
            <ul className="list-none flex flex-col gap-2">
              <li>
                <a
                  href={siteConfig.contact.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--text-3)] hover:text-[var(--text-2)] no-underline text-[0.8rem] transition-colors"
                >
                  GitHub repo
                </a>
              </li>
              <li>
                <a
                  href="/#demo"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToDemo();
                  }}
                  className="text-[var(--text-3)] hover:text-[var(--text-2)] no-underline text-[0.8rem] transition-colors"
                >
                  Live demo
                </a>
              </li>
              <li>
                <a
                  href="/#stack"
                  onClick={() => onGoHome('#stack')}
                  className="text-[var(--text-3)] hover:text-[var(--text-2)] no-underline text-[0.8rem] transition-colors"
                >
                  Architecture
                </a>
              </li>
              <li>
                <a
                  href="/#contact"
                  onClick={() => onGoHome('#contact')}
                  className="text-[var(--text-3)] hover:text-[var(--text-2)] no-underline text-[0.8rem] transition-colors"
                >
                  Report a bug
                </a>
              </li>
            </ul>
          </div>

          <div>
            <div className="font-mono-code text-[0.65rem] text-[var(--text-3)] tracking-[0.06em] uppercase mb-3.5">
              Legal
            </div>
            <ul className="list-none flex flex-col gap-2">
              <li>
                <a
                  href="/privacy"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/privacy');
                  }}
                  className="text-[var(--text-3)] hover:text-[var(--text-2)] no-underline text-[0.8rem] transition-colors"
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="/terms"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/terms');
                  }}
                  className="text-[var(--text-3)] hover:text-[var(--text-2)] no-underline text-[0.8rem] transition-colors"
                >
                  Terms of Service
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[var(--border-2)] pt-5 flex items-center justify-between flex-wrap gap-2">
          <span className="font-mono-code text-[0.7rem] text-[var(--text-3)]">
            © {siteConfig.year} {siteConfig.author} — {siteConfig.institution}. All rights reserved.
          </span>
          <div className="flex gap-2">
            <span className="font-mono-code text-[0.65rem] text-[var(--text-3)] border border-[var(--border)] rounded-[2px] px-[7px] py-[2px]">
              {siteConfig.trackCode}
            </span>
            <span className="font-mono-code text-[0.65rem] text-[var(--text-3)] border border-[var(--border)] rounded-[2px] px-[7px] py-[2px]">
              {siteConfig.eventLabel}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
