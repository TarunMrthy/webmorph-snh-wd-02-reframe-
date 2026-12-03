import React, { useState } from 'react';
import { siteConfig } from '../../config/siteConfig';
import LogoMark from './LogoMark';

export default function Navbar({ onGoHome, onScrollToDemo }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNavClick = (hash) => {
    setMenuOpen(false);
    onGoHome(hash);
  };

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-[100] bg-[rgba(8,8,8,0.92)] backdrop-blur-[12px] border-b border-[var(--border-2)] h-[56px] flex items-center px-6">
        <div className="max-w-[1280px] w-full mx-auto flex items-center justify-between">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#home');
            }}
            aria-label="Reframe home"
            className="flex items-center gap-2.5 no-underline cursor-pointer"
          >
            <LogoMark />
            <span className="font-display text-[1.15rem] text-[var(--text-1)] tracking-[-0.01em]">
              {siteConfig.brandName}
            </span>
          </a>

          <ul className="hidden md:flex items-center gap-1 list-none">
            <li>
              <a
                href="/#how-it-works"
                onClick={(e) => {
                  e.preventDefault();
                  onGoHome('#how-it-works');
                }}
                className="text-[var(--text-2)] hover:text-[var(--text-1)] no-underline text-[0.875rem] px-3 py-1.5 rounded-[4px] transition-colors"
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
                className="text-[var(--text-2)] hover:text-[var(--text-1)] no-underline text-[0.875rem] px-3 py-1.5 rounded-[4px] transition-colors"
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
                className="text-[var(--text-2)] hover:text-[var(--text-1)] no-underline text-[0.875rem] px-3 py-1.5 rounded-[4px] transition-colors"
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
                className="text-[var(--text-2)] hover:text-[var(--text-1)] no-underline text-[0.875rem] px-3 py-1.5 rounded-[4px] transition-colors"
              >
                Contact
              </a>
            </li>
            <li>
              <a
                href="/#demo"
                onClick={(e) => {
                  e.preventDefault();
                  onScrollToDemo();
                }}
                className="bg-[var(--accent)] text-[var(--base)] font-medium px-4 py-1.5 rounded-[4px] text-[0.875rem] no-underline hover:opacity-90 transition-opacity ml-1"
              >
                Try demo
              </a>
            </li>
          </ul>

          <button
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex md:hidden flex-col gap-[5px] cursor-pointer p-1 bg-transparent border-none"
          >
            <span
              className={`block w-[22px] h-[1.5px] bg-[var(--text-2)] transition-all ${
                menuOpen ? 'translate-y-[6.5px] rotate-45' : ''
              }`}
            />
            <span
              className={`block w-[22px] h-[1.5px] bg-[var(--text-2)] transition-all ${
                menuOpen ? 'opacity-0' : ''
              }`}
            />
            <span
              className={`block w-[22px] h-[1.5px] bg-[var(--text-2)] transition-all ${
                menuOpen ? '-translate-y-[6.5px] -rotate-45' : ''
              }`}
            />
          </button>
        </div>
      </nav>

      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="fixed top-[56px] left-0 right-0 bg-[var(--surface)] border-b border-[var(--border)] z-[99] px-6 pt-4 pb-6 flex flex-col gap-1 md:hidden"
        >
          <a
            href="/#how-it-works"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#how-it-works');
            }}
            className="text-[var(--text-2)] hover:text-[var(--text-1)] no-underline text-[0.9rem] py-2.5 border-b border-[var(--border-2)]"
          >
            How it works
          </a>
          <a
            href="/#stack"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#stack');
            }}
            className="text-[var(--text-2)] hover:text-[var(--text-1)] no-underline text-[0.9rem] py-2.5 border-b border-[var(--border-2)]"
          >
            Stack
          </a>
          <a
            href="/#build-plan"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#build-plan');
            }}
            className="text-[var(--text-2)] hover:text-[var(--text-1)] no-underline text-[0.9rem] py-2.5 border-b border-[var(--border-2)]"
          >
            Build plan
          </a>
          <a
            href="/#contact"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#contact');
            }}
            className="text-[var(--text-2)] hover:text-[var(--text-1)] no-underline text-[0.9rem] py-2.5 border-b border-[var(--border-2)]"
          >
            Contact
          </a>
          <a
            href="/#demo"
            onClick={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              onScrollToDemo();
            }}
            className="text-[var(--text-2)] hover:text-[var(--text-1)] no-underline text-[0.9rem] py-2.5"
          >
            Try demo
          </a>
        </nav>
      )}
    </>
  );
}
