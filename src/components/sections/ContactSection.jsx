import React, { useState } from 'react';
import { siteConfig } from '../../config/siteConfig';
import { submitContactApi } from '../../engine/intentClassifier';
import { useIntentStore } from '../../store/intentStore';
import Reveal from '../common/Reveal';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactSection() {
  const showToast = useIntentStore((s) => s.showToast);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({ name: '', email: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    const clientErrors = {
      name: !trimmedName ? 'Name is required.' : '',
      email: !trimmedEmail || !EMAIL_RE.test(trimmedEmail) ? 'Enter a valid email address.' : '',
      message:
        trimmedMessage.length < 10 || trimmedMessage.length > 1000
          ? 'Message must be between 10 and 1000 characters.'
          : '',
    };

    if (clientErrors.name || clientErrors.email || clientErrors.message) {
      setErrors(clientErrors);
      showToast('Please fix the highlighted form fields.', 'error');
      return;
    }

    setErrors({ name: '', email: '', message: '' });
    setSubmitting(true);

    const response = await submitContactApi({
      name: trimmedName,
      email: trimmedEmail,
      message: trimmedMessage,
    });

    setSubmitting(false);

    if (response.ok) {
      setSubmitted(true);
      showToast('Message sent successfully.', 'success');
      return;
    }

    if (response.errors) {
      setErrors({
        name: response.errors.name || '',
        email: response.errors.email || '',
        message: response.errors.message || '',
      });
      showToast('Please fix the highlighted form fields.', 'error');
      return;
    }

    showToast(
      response.error || 'Could not reach the server. Check your connection.',
      'error'
    );
  };

  return (
    <section id="contact" className="max-w-[1280px] mx-auto px-6 py-24 mt-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-[60px] items-start">
        <Reveal>
          <div className="font-mono-code text-[0.72rem] text-[var(--accent-label)] tracking-[0.08em] uppercase mb-4">
            Contact
          </div>
          <h2 className="font-display text-[1.5rem] tracking-[-0.02em] mb-4">Get in touch</h2>
          <p className="text-[var(--text-2)] text-[0.9rem] leading-[1.65] mb-6">
            Built as a hackathon submission for the SpectoV WEB DEVELOPMENT track (
            {siteConfig.trackCode}). Questions about the architecture, demo, or codebase — reach
            out.
          </p>
          <div className="flex flex-col gap-2.5">
            <a
              href={`mailto:${siteConfig.contact.email}`}
              aria-label="Send email"
              className="flex items-center gap-2.5 text-[var(--text-2)] hover:text-[var(--text-1)] no-underline text-[0.875rem] font-mono-code transition-colors"
            >
              <span className="w-7 h-7 bg-[var(--surface-2)] border border-[var(--border)] rounded-[3px] flex items-center justify-center text-[0.75rem] shrink-0">
                @
              </span>
              {siteConfig.contact.email}
            </a>
            <a
              href={siteConfig.contact.phoneHref}
              aria-label="Call phone number"
              className="flex items-center gap-2.5 text-[var(--text-2)] hover:text-[var(--text-1)] no-underline text-[0.875rem] font-mono-code transition-colors"
            >
              <span className="w-7 h-7 bg-[var(--surface-2)] border border-[var(--border)] rounded-[3px] flex items-center justify-center text-[0.75rem] shrink-0">
                #
              </span>
              {siteConfig.contact.phone}
            </a>
            <a
              href={siteConfig.contact.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="flex items-center gap-2.5 text-[var(--text-2)] hover:text-[var(--text-1)] no-underline text-[0.875rem] font-mono-code transition-colors"
            >
              <span className="w-7 h-7 bg-[var(--surface-2)] border border-[var(--border)] rounded-[3px] flex items-center justify-center text-[0.75rem] shrink-0">
                gh
              </span>
              {siteConfig.contact.githubHandle}
            </a>
          </div>
        </Reveal>

        <Reveal>
          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-4">
              <label
                htmlFor="nameInput"
                className="block font-mono-code text-[0.72rem] text-[var(--text-3)] mb-1.5 tracking-[0.03em]"
              >
                Name
              </label>
              <input
                id="nameInput"
                type="text"
                value={name}
                disabled={submitted || submitting}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'nameError' : undefined}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                }}
                placeholder="Your name"
                autoComplete="name"
                className="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded-[3px] text-[var(--text-1)] font-ui text-[0.875rem] px-3.5 py-2.5 outline-none focus:border-[var(--accent-border)] placeholder:text-[var(--text-3)] disabled:opacity-60"
              />
              {errors.name && (
                <div id="nameError" className="text-[0.75rem] text-[var(--danger)] mt-1">
                  {errors.name}
                </div>
              )}
            </div>

            <div className="mb-4">
              <label
                htmlFor="emailInput"
                className="block font-mono-code text-[0.72rem] text-[var(--text-3)] mb-1.5 tracking-[0.03em]"
              >
                Email
              </label>
              <input
                id="emailInput"
                type="email"
                value={email}
                disabled={submitted || submitting}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'emailError' : undefined}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                }}
                placeholder="you@company.com"
                autoComplete="email"
                className="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded-[3px] text-[var(--text-1)] font-ui text-[0.875rem] px-3.5 py-2.5 outline-none focus:border-[var(--accent-border)] placeholder:text-[var(--text-3)] disabled:opacity-60"
              />
              {errors.email && (
                <div id="emailError" className="text-[0.75rem] text-[var(--danger)] mt-1">
                  {errors.email}
                </div>
              )}
            </div>

            <div className="mb-4">
              <label
                htmlFor="msgInput"
                className="block font-mono-code text-[0.72rem] text-[var(--text-3)] mb-1.5 tracking-[0.03em]"
              >
                Message
              </label>
              <textarea
                id="msgInput"
                value={message}
                disabled={submitted || submitting}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? 'msgError' : undefined}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (errors.message) setErrors((prev) => ({ ...prev, message: '' }));
                }}
                placeholder="What would you like to know? (10–1000 characters)"
                maxLength={1000}
                className="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded-[3px] text-[var(--text-1)] font-ui text-[0.875rem] px-3.5 py-2.5 outline-none focus:border-[var(--accent-border)] placeholder:text-[var(--text-3)] resize-y min-h-[100px] leading-[1.5] disabled:opacity-60"
              />
              {errors.message && (
                <div id="msgError" className="text-[0.75rem] text-[var(--danger)] mt-1">
                  {errors.message}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitted || submitting}
              className="w-full bg-[var(--accent)] text-[var(--base)] border-none py-[11px] px-6 font-ui text-[0.875rem] font-semibold rounded-[4px] cursor-pointer hover:opacity-88 transition-opacity disabled:opacity-60"
            >
              {submitting ? 'Sending...' : 'Send message'}
            </button>

            {submitted && (
              <div className="bg-[var(--accent-dim)] border border-[var(--accent-border)] rounded-[3px] px-4 py-3 text-[0.875rem] text-[var(--accent)] mt-3">
                Message sent. I&apos;ll get back to you within 24 hours.
              </div>
            )}
          </form>
        </Reveal>
      </div>
    </section>
  );
}
