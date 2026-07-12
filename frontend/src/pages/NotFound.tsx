import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const NotFound: React.FC = () => {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex items-center justify-center px-4">
      <div className="text-center max-w-md w-full">

        {/* Large 404 */}
        <div className="relative mb-6 select-none">
          <p className="text-[10rem] md:text-[12rem] font-extrabold leading-none text-[var(--color-accent)] opacity-10 pointer-events-none">
            404
          </p>
          <div className="absolute inset-0 flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 64 64"
              className="w-16 h-16 text-[var(--color-accent)] opacity-70"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="32" cy="32" r="28" />
              <line x1="32" y1="20" x2="32" y2="36" />
              <circle cx="32" cy="44" r="1.5" fill="currentColor" stroke="none" />
            </svg>
          </div>
        </div>

        <h1 className="text-2xl md:text-3xl font-bold text-[var(--color-text-primary)] mb-3">
          Page not found
        </h1>

        <p className="text-[var(--color-text-muted)] text-sm md:text-base mb-2 leading-relaxed">
          The URL{' '}
          <code className="bg-[var(--color-surface)] px-2 py-0.5 rounded text-xs font-mono text-[var(--color-accent)] break-all">
            {location.pathname}
          </code>{' '}
          doesn't exist or may have been moved.
        </p>

        <p className="text-[var(--color-text-muted)] text-sm mb-8">
          Check the address or head back to somewhere safe.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 bg-[var(--color-accent)] hover:opacity-90 text-white px-6 py-3 rounded-lg font-medium transition-opacity text-sm min-h-[44px]"
          >
            ← Go Home
          </Link>
          <Link
            to="/projects"
            className="inline-flex items-center justify-center gap-2 border border-[var(--color-border)] text-[var(--color-text-primary)] hover:bg-[var(--color-surface)] px-6 py-3 rounded-lg font-medium transition-colors text-sm min-h-[44px]"
          >
            Browse Projects
          </Link>
        </div>

        {/* Quick links */}
        <div className="mt-10 pt-6 border-t border-[var(--color-border)]">
          <p className="text-xs text-[var(--color-text-muted)] mb-3 uppercase tracking-wider">
            Quick links
          </p>
          <div className="flex flex-wrap justify-center gap-x-5 gap-y-2">
            {[
              { to: '/projects', label: 'Projects' },
              { to: '/labs', label: 'Labs' },
              { to: '/about', label: 'About' },
              { to: '/contact', label: 'Contact' },
            ].map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className="text-sm text-[var(--color-accent)] hover:underline"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default NotFound;
