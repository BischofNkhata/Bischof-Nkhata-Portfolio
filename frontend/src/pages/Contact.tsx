import React, { useState } from 'react';
import { about } from '../data/about';
import { submitContact } from '../utils/api';

const Contact: React.FC = () => {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.MouseEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await submitContact(form);
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full border border-[var(--color-border)] rounded-lg px-4 py-2.5 bg-[var(--color-surface)] text-[var(--color-text-body)] placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:border-transparent transition text-sm';
  const phoneNumber = '+265 992 501 767';

  return (
    <div className="bg-[var(--color-bg)] min-h-screen">
      {/* Header */}
      <div className="bg-[var(--color-surface)] border-b border-[var(--color-border)] py-10 md:py-14">
        <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12">
          <h1 className="font-syne font-extrabold text-3xl md:text-4xl lg:text-5xl text-[var(--color-text-primary)] mb-2">
            Get In Touch
          </h1>
          <p className="text-[var(--color-text-muted)] text-sm md:text-base">
            Whether it's a project, collaboration, or just a conversation.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12 py-10 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 md:gap-12">
          {/* Contact details */}
          <div className="md:col-span-2 space-y-5">
            <h2 className="font-syne font-bold text-xl text-[var(--color-text-primary)]">Contact Details</h2>
            <a
              href="tel:+265992501767"
              className="inline-flex items-center gap-2 text-[var(--color-text-body)] hover:text-[var(--color-accent)] transition-colors"
            >
              <span className="h-9 w-9 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] flex items-center justify-center text-[var(--color-text-muted)]">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a2 2 0 011.95 1.55l.72 3.26a2 2 0 01-.57 1.86L9.9 11.1a16 16 0 006.99 6.99l1.43-1.48a2 2 0 011.86-.57l3.26.72A2 2 0 0121.99 18.7V22a2 2 0 01-2 2h-1C9.61 24 0 14.39 0 2.99V2a2 2 0 012-2h1z" />
                </svg>
              </span>
              <span className="text-sm font-medium">{phoneNumber}</span>
            </a>
            <div className="flex flex-wrap gap-3">
              {[
                {
                  href: `mailto:${about.email}`,
                  label: 'Email',
                  icon: (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  ),
                },
                {
                  href: about.github,
                  label: 'GitHub',
                  icon: (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                    </svg>
                  ),
                },
                {
                  href: about.linkedin,
                  label: 'LinkedIn',
                  icon: (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                    </svg>
                  ),
                },
                {
                  href: about.x,
                  label: 'X',
                  icon: (
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.847h-7.406l-5.8-7.584-6.64 7.584H.47l8.6-9.83L0 1.154h7.594l5.243 6.932L18.9 1.153zm-1.29 19.496h2.04L6.486 3.24H4.298L17.61 20.649z" />
                    </svg>
                  ),
                },
                {
                  href: about.whatsapp,
                  label: 'WhatsApp',
                  icon: (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20.52 3.48A11.9 11.9 0 0012.06 0C5.56 0 .24 5.28.24 11.8c0 2.08.54 4.1 1.56 5.88L0 24l6.5-1.7a11.7 11.7 0 005.56 1.42h.01c6.5 0 11.82-5.28 11.82-11.8 0-3.15-1.22-6.1-3.37-8.44zM12.07 21.7h-.01a9.72 9.72 0 01-4.96-1.36l-.35-.2-3.86 1 1.03-3.76-.23-.38a9.75 9.75 0 01-1.5-5.2c0-5.4 4.42-9.8 9.87-9.8 2.63 0 5.1 1.02 6.96 2.88a9.73 9.73 0 012.89 6.92c0 5.4-4.42 9.8-9.84 9.8zm5.38-7.35c-.29-.15-1.72-.85-1.98-.95-.27-.1-.46-.15-.66.15-.19.29-.76.95-.93 1.14-.17.2-.34.22-.63.08-.29-.15-1.22-.45-2.32-1.42-.86-.76-1.44-1.69-1.61-1.98-.17-.3-.02-.46.12-.6.13-.13.29-.34.44-.51.14-.17.19-.29.29-.49.1-.2.05-.37-.02-.51-.07-.15-.66-1.58-.9-2.17-.24-.57-.49-.49-.66-.5h-.56c-.2 0-.51.07-.78.37-.27.29-1.02 1-1.02 2.43 0 1.44 1.05 2.83 1.2 3.03.14.2 2.06 3.14 4.98 4.4.69.3 1.23.48 1.65.62.69.22 1.32.19 1.81.11.55-.08 1.72-.7 1.96-1.37.24-.66.24-1.23.17-1.35-.07-.12-.27-.2-.56-.35z" />
                    </svg>
                  ),
                },
                {
                  href: about.facebook,
                  label: 'Facebook',
                  icon: (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M22.675 0h-21.35C.59 0 0 .58 0 1.297v21.406C0 23.42.59 24 1.325 24h11.49v-9.294H9.692V11.08h3.123V8.41c0-3.1 1.893-4.788 4.66-4.788 1.326 0 2.466.096 2.799.14v3.24h-1.92c-1.505 0-1.796.716-1.796 1.765v2.313h3.587l-.467 3.626h-3.12V24h6.116C23.41 24 24 23.42 24 22.703V1.297C24 .58 23.41 0 22.675 0z" />
                    </svg>
                  ),
                },
              ].map((item) => {
                const isExternal = item.href.startsWith('http');

                return (
                  <a
                    key={item.label}
                    href={item.href}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    className="h-11 w-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] flex items-center justify-center text-[var(--color-text-muted)] hover:text-[var(--color-accent)] hover:border-[var(--color-accent)] transition-colors"
                    aria-label={item.label}
                    title={item.label}
                  >
                    {item.icon}
                  </a>
                );
              })}
            </div>
          </div>

          {/* Contact form */}
          <div className="md:col-span-3">
            {submitted ? (
              <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-8 text-center shadow-sm">
                <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="font-syne font-bold text-xl text-[var(--color-text-primary)] mb-2">Message Sent!</h3>
                <p className="text-sm text-[var(--color-text-muted)]">
                  Thank you for reaching out. I'll get back to you soon.
                </p>
                <button
                  onClick={() => { setSubmitted(false); setForm({ name: '', email: '', subject: '', message: '' }); }}
                  className="mt-4 text-[var(--color-accent)] text-sm font-medium hover:underline"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-6 shadow-sm space-y-4">
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your Name"
                  className={inputClass}
                />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Your Email"
                  className={inputClass}
                />
                <input
                  type="text"
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="Subject"
                  className={inputClass}
                />
                <textarea
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Your Message"
                  rows={6}
                  className={inputClass}
                  style={{ minHeight: '150px' }}
                />
                {error ? (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4 flex gap-3">
                    <svg className="w-5 h-5 text-red-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                    </svg>
                    <div>
                      <p className="text-sm font-semibold text-red-700">Message not delivered</p>
                      <p className="text-sm text-red-600 mt-0.5">{error}</p>
                    </div>
                  </div>
                ) : null}
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="w-full bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-60 text-white py-3 rounded-lg font-medium transition-colors text-sm min-h-[44px]"
                >
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
