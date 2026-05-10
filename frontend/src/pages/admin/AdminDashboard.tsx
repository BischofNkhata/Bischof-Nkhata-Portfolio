import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import AdminStatCard from '../../components/AdminStatCard';
import { fetchLabs, fetchProjects, fetchStats } from '../../utils/api';

const AdminDashboard: React.FC = () => {
  const [statsData, setStatsData] = useState({ projects: 0, labs: 0, unread_messages: 0 });
  const [recent, setRecent] = useState({ project: 'No projects yet', lab: 'No labs yet' });

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const [stats, projects, labs] = await Promise.all([
          fetchStats(),
          fetchProjects(),
          fetchLabs(),
        ]);
        if (mounted) {
          setStatsData(stats);
          setRecent({
            project: projects[0]?.title ?? 'No projects yet',
            lab: labs[0]?.title ?? 'No labs yet',
          });
        }
      } catch {
        // Keep defaults if API is temporarily unavailable.
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const stats = [
    {
      label: 'Projects',
      count: statsData.projects,
      to: '/admin/projects',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
        </svg>
      ),
      badgeClass: 'bg-blue-500/15 text-blue-600 dark:text-blue-300',
    },
    {
      label: 'Labs',
      count: statsData.labs,
      to: '/admin/labs',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
        </svg>
      ),
      badgeClass: 'bg-violet-500/15 text-violet-600 dark:text-violet-300',
    },
    {
      label: 'Messages',
      count: statsData.unread_messages,
      to: '/admin/messages',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8m-18 8h18a2 2 0 002-2V8a2 2 0 00-2-2H3a2 2 0 00-2 2v6a2 2 0 002 2z" />
        </svg>
      ),
      badgeClass: 'bg-rose-500/15 text-rose-600 dark:text-rose-300',
    },
  ];

  const quickLinks = [
    { label: 'Add Project', to: '/admin/projects?create=1' },
    { label: 'Add Lab', to: '/admin/labs?create=1' },
  ];

  const recentContent = [
    { label: 'Project', title: recent.project, to: '/admin/projects', accent: 'text-blue-600 dark:text-blue-300' },
    { label: 'Lab', title: recent.lab, to: '/admin/labs', accent: 'text-violet-600 dark:text-violet-300' },
  ];

  return (
    <AdminLayout
      title="Dashboard Overview"
      subtitle="A quick summary of your portfolio content and management shortcuts."
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 max-w-5xl">
        {stats.map((stat) => (
          <AdminStatCard
            key={stat.label}
            to={stat.to}
            label={stat.label}
            value={stat.count}
            icon={stat.icon}
            iconBadgeClass={stat.badgeClass}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5 max-w-5xl">
        <div className="glass-surface rounded-2xl p-6 border border-[var(--color-border)]">
          <h2 className="font-syne font-bold text-lg text-[var(--color-text-primary)] mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl">
            {quickLinks.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                className="inline-flex items-center justify-between gap-2 bg-[var(--color-bg)] border border-[var(--color-border)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] text-[var(--color-text-body)] px-4 py-3 rounded-xl text-sm font-semibold transition-colors min-h-[44px] w-full"
              >
                <span className="inline-flex items-center gap-2">
                  <span className="h-6 w-6 rounded-full bg-[var(--color-accent)]/15 text-[var(--color-accent)] inline-flex items-center justify-center">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                  </span>
                  {link.label}
                </span>
                <span aria-hidden="true">↗</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="glass-surface rounded-2xl p-6 border border-[var(--color-border)]">
          <h2 className="font-syne font-bold text-lg text-[var(--color-text-primary)] mb-4">Recent Content</h2>
          <div className="space-y-3">
            {recentContent.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="flex items-center justify-between gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3.5 hover:border-[var(--color-accent)] hover:bg-[var(--color-surface)] transition-colors min-h-[44px]"
              >
                <div className="min-w-0">
                  <p className={`text-xs font-semibold uppercase tracking-[0.14em] ${item.accent}`}>{item.label}</p>
                  <p className="text-sm text-[var(--color-text-body)] line-clamp-1 mt-1">{item.title}</p>
                </div>
                <span className="text-[var(--color-text-muted)] shrink-0" aria-hidden="true">→</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
