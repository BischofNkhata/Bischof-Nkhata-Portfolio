import React, { useEffect, useState } from 'react';
import AdminSidebar from './AdminSidebar';
import { getStoredTheme, toggleTheme, Theme } from '../utils/theme';

interface AdminLayoutProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ title, subtitle, actions, children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>(() => getStoredTheme());

  useEffect(() => {
    const handleThemeChange = (event: Event) => {
      const nextTheme = (event as CustomEvent<Theme>).detail;
      if (nextTheme === 'light' || nextTheme === 'dark') {
        setTheme(nextTheme);
      }
    };

    window.addEventListener('themechange', handleThemeChange as EventListener);
    return () => window.removeEventListener('themechange', handleThemeChange as EventListener);
  }, []);

  const themeIcon = theme === 'light' ? (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
    </svg>
  ) : (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  );

  const desktopThemeToggle = (
    <button
      onClick={() => setTheme((current) => toggleTheme(current))}
      aria-label="Toggle admin theme"
      className="hidden lg:inline-flex items-center justify-center gap-2 bg-[var(--color-bg)] border border-[var(--color-border)] hover:border-[var(--color-accent)] text-[var(--color-text-body)] px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors min-h-[44px]"
    >
      {themeIcon}
      {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
    </button>
  );

  const mobileThemeToggle = (
    <button
      onClick={() => setTheme((current) => toggleTheme(current))}
      aria-label="Toggle admin theme"
      className="lg:hidden flex items-center justify-center p-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] min-h-[44px] min-w-[44px] text-[var(--color-text-muted)] hover:text-[var(--color-accent)] hover:border-[var(--color-accent)] transition-colors"
    >
      {themeIcon}
    </button>
  );

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex">
      <AdminSidebar mobileOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 lg:ml-64">
        <div className="lg:hidden flex items-center gap-3 px-4 py-3 bg-[var(--color-surface)] border-b border-[var(--color-border)]">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg border border-[var(--color-border)] min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Open admin menu"
          >
            <svg className="w-5 h-5 text-[var(--color-text-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <p className="font-syne font-bold text-[var(--color-text-primary)] flex-1 min-w-0 truncate">{title}</p>
          <div className="shrink-0">{mobileThemeToggle}</div>
        </div>

        <div className="p-4 md:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-accent)] mb-2">Admin</p>
              <h1 className="font-syne font-bold text-2xl md:text-3xl text-[var(--color-text-primary)]">{title}</h1>
              {subtitle && <p className="text-sm text-[var(--color-text-muted)] mt-2">{subtitle}</p>}
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              {desktopThemeToggle}
              {actions && <div className="flex items-center gap-3">{actions}</div>}
            </div>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;

