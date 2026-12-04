import React, { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { siteConfig } from '../../config/siteConfig';
import { useIntentStore } from '../../store/intentStore';
import LogoMark from './LogoMark';

export default function Navbar({ onGoHome, onScrollToDemo }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const theme = useIntentStore((s) => s.theme);
  const toggleTheme = useIntentStore((s) => s.toggleTheme);
  const peerLive = useIntentStore((s) => s.peerLive);

  const handleNavClick = (hash) => {
    setMenuOpen(false);
    onGoHome(hash);
  };

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-[100] bg-[var(--nav-bg)] backdrop-blur-[12px] border-b border-[var(--border-2)] h-[56px] flex items-center px-6">
        <div className="max-w-[1280px] w-full mx-auto flex items-center justify-between gap-3">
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

          <div className="flex items-center gap-2">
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

            <span
              aria-live="polite"
              title={peerLive ? 'Synced live across open tabs' : 'Single tab session'}
              className={`hidden md:inline-flex items-center gap-1.5 font-mono-code text-[0.65rem] px-2 py-1 rounded-[3px] border ${
                peerLive
                  ? 'border-[var(--success)] text-[var(--success)] bg-[var(--accent-dim)]'
                  : 'border-[var(--border)] text-[var(--text-2)] bg-[var(--surface)]'
              }`}
            >
              <span
                className={`w-[5px] h-[5px] rounded-full ${
                  peerLive ? 'bg-[var(--success)]' : 'bg-[var(--text-3)]'
                }`}
              />
              <span>{peerLive ? 'Live' : 'Solo'}</span>
            </span>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              className="hidden md:inline-flex items-center justify-center w-[30px] h-[30px] rounded-[4px] bg-[var(--surface)] border border-[var(--border)] text-[var(--text-2)] hover:text-[var(--text-1)] cursor-pointer transition-colors"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            </button>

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
            className="text-[var(--accent)] font-medium no-underline text-[0.9rem] pt-2.5 border-b border-[var(--border-2)] pb-2.5"
          >
            Try demo
          </a>
          <div className="flex items-center justify-between pt-3">
            <span
              className={`inline-flex items-center gap-1.5 font-mono-code text-[0.65rem] px-2 py-1 rounded-[3px] border ${
                peerLive
                  ? 'border-[var(--success)] text-[var(--success)] bg-[var(--accent-dim)]'
                  : 'border-[var(--border)] text-[var(--text-2)] bg-[var(--surface-2)]'
              }`}
            >
              <span
                className={`w-[5px] h-[5px] rounded-full ${
                  peerLive ? 'bg-[var(--success)]' : 'bg-[var(--text-3)]'
                }`}
              />
              <span>{peerLive ? 'Live' : 'Solo'}</span>
            </span>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text-1)] font-mono-code text-[0.7rem] cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
            </button>
          </div>
        </nav>
      )}
    </>
  );
}
