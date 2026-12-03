import React from 'react';

export default function NotFoundPage({ onGoHome }) {
  return (
    <div className="min-h-screen flex items-center justify-center text-center px-6">
      <div>
        <div className="font-display text-[clamp(5rem,15vw,10rem)] leading-none text-[var(--surface-3)] tracking-[-0.04em] mb-5">
          4<span className="text-[var(--accent)]">0</span>4
        </div>
        <h2 className="font-display text-[1.4rem] mb-3 text-[var(--text-1)]">Page not found.</h2>
        <p className="text-[var(--text-2)] text-[0.9rem] mb-7 max-w-[36ch] mx-auto">
          The page you&apos;re looking for doesn&apos;t exist or was moved. Head back and try again.
        </p>
        <button
          type="button"
          onClick={() => onGoHome('#home')}
          className="bg-[var(--accent)] text-[var(--base)] border-none py-[11px] px-6 font-ui text-[0.875rem] font-semibold rounded-[4px] cursor-pointer hover:opacity-88 transition-opacity"
        >
          Back to home
        </button>
      </div>
    </div>
  );
}

