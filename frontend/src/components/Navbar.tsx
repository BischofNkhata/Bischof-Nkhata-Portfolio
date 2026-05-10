import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Theme } from '../utils/theme';

interface NavbarProps {
  theme: Theme;
  onThemeToggle: () => void;
}

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/projects', label: 'Projects' },
  { to: '/labs', label: 'Labs' },
  { to: '/contact', label: 'Contact' },
];

const Navbar: React.FC<NavbarProps> = ({ theme, onThemeToggle }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-semibold transition-all duration-200 px-3 py-2 rounded-lg ${
      isActive
        ? 'text-[var(--color-accent)] bg-[var(--color-accent-soft)]'
        : 'text-[var(--color-text-body)] hover:text-[var(--color-accent)] hover:bg-[var(--color-accent-soft)]/70'
    }`;

  return (
    <nav className="sticky top-0 z-50 border-b border-[var(--color-border)] bg-[var(--color-bg)]/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12">
        <div className="flex items-center justify-between h-16 md:h-[74px]">
          {/* Logo */}
          <Link
            to="/"
            className="font-syne font-bold text-lg text-[var(--color-text-primary)] tracking-tight flex items-center gap-2"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--color-accent)] text-xs text-white">BN</span>
            Bischof Nkhata
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-4 glass-surface rounded-2xl px-2 py-1.5">
            {navLinks.map((link) => (
              <NavLink key={link.to} to={link.to} className={linkClass} end={link.to === '/'}>
                {link.label}
              </NavLink>
            ))}
            <button
              onClick={onThemeToggle}
              aria-label="Toggle dark mode"
              className="ml-2 p-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] hover:text-[var(--color-accent)] hover:border-[var(--color-accent)] transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
            >
              {theme === 'light' ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              )}
            </button>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            className="md:hidden p-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            {menuOpen ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile dropdown */}
        {menuOpen && (
          <div className="md:hidden border-t border-[var(--color-border)] py-3 section-reveal">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `block py-3 px-3 border-b border-[var(--color-border)] text-sm font-semibold transition-colors rounded-lg ${
                    isActive
                      ? 'text-[var(--color-accent)] bg-[var(--color-accent-soft)]'
                      : 'text-[var(--color-text-body)]'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <button
              onClick={() => { onThemeToggle(); setMenuOpen(false); }}
              className="flex items-center gap-2 w-full py-3 px-3 text-sm font-semibold text-[var(--color-text-body)] min-h-[44px]"
            >
              {theme === 'light' ? (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                  </svg>
                  Dark Mode
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                  Light Mode
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
