import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { about } from '../data/about';
import { fetchLabs, fetchProjects } from '../utils/api';

const About: React.FC = () => {
  const [stats, setStats] = useState({ projects: 0, labs: 0 });
  const [statsLoading, setStatsLoading] = useState(true);

  const skills = [
    {
      title: 'System Development',
      blurb: 'Build modern applications and APIs that are scalable, maintainable, and secure by design.',
      icon: (
        <svg className="w-6 h-6 text-[var(--color-accent)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
        </svg>
      ),
      items: ['Web Application Development', 'React', 'Java', 'Python', 'JavaScript', 'MySQL', 'PostgreSQL'],
    },
    {
      title: 'Cybersecurity',
      blurb: 'Identify risks early and harden systems with practical security testing and remediation.',
      icon: (
        <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
      items: ['Network Security', 'Vulnerability Scanning', 'Security Auditing', 'Penetration Testing Basics'],
    },
    {
      title: 'System Administration',
      blurb: 'Operate and optimize server infrastructure so teams can rely on stable, secure services.',
      icon: (
        <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
        </svg>
      ),
      items: ['Active Directory Setup', 'DNS Configuration', 'Windows Server', 'Network Configuration'],
    },
  ];

  useEffect(() => {
    let mounted = true;
    const loadStats = async () => {
      try {
        const [projectsData, labsData] = await Promise.all([
          fetchProjects(),
          fetchLabs(),
        ]);
        if (mounted) {
          setStats({
            projects: projectsData.length,
            labs: labsData.length,
          });
        }
      } catch {
        if (mounted) {
          setStats({ projects: 0, labs: 0 });
        }
      } finally {
        if (mounted) setStatsLoading(false);
      }
    };
    void loadStats();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="bg-[var(--color-bg)] min-h-screen">

      <section className="py-10 md:py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-8 md:gap-12">
            <aside className="md:col-span-2 flex flex-col items-center md:items-start gap-5 reveal-on-scroll is-visible">
              <div className="relative w-44 h-44 md:w-56 md:h-56 lg:w-72 lg:h-72 rounded-3xl overflow-hidden border border-[var(--color-border)] shadow-[var(--shadow-elevated)]">
                <img src="/assets/profile.jpg" alt="Bischof Nkhata" className="w-full h-full object-cover" />
              </div>
              <div className="text-center md:text-left glass-surface rounded-2xl p-4 md:p-5 w-full">
                <p className="font-syne font-bold text-xl text-[var(--color-text-primary)]">{about.name}</p>
                <p className="text-sm text-[var(--color-text-muted)] mt-1">{about.title}</p>
                <div className="flex gap-3 mt-4 justify-center md:justify-start">
                  <a href={about.github} target="_blank" rel="noopener noreferrer" className="h-10 w-10 rounded-xl border border-[var(--color-border)] flex items-center justify-center text-[var(--color-text-muted)] hover:text-[var(--color-accent)] hover:border-[var(--color-accent)] transition-colors" aria-label="GitHub">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                    </svg>
                  </a>
                  <a href={about.linkedin} target="_blank" rel="noopener noreferrer" className="h-10 w-10 rounded-xl border border-[var(--color-border)] flex items-center justify-center text-[var(--color-text-muted)] hover:text-[var(--color-accent)] hover:border-[var(--color-accent)] transition-colors" aria-label="LinkedIn">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                    </svg>
                  </a>
                  <a href={about.x} target="_blank" rel="noopener noreferrer" className="h-10 w-10 rounded-xl border border-[var(--color-border)] flex items-center justify-center text-[var(--color-text-muted)] hover:text-[var(--color-accent)] hover:border-[var(--color-accent)] transition-colors" aria-label="X">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.847h-7.406l-5.8-7.584-6.64 7.584H.47l8.6-9.83L0 1.154h7.594l5.243 6.932L18.9 1.153zm-1.29 19.496h2.04L6.486 3.24H4.298L17.61 20.649z" />
                    </svg>
                  </a>
                  <a href={about.whatsapp} target="_blank" rel="noopener noreferrer" className="h-10 w-10 rounded-xl border border-[var(--color-border)] flex items-center justify-center text-[var(--color-text-muted)] hover:text-[var(--color-accent)] hover:border-[var(--color-accent)] transition-colors" aria-label="WhatsApp">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20.52 3.48A11.9 11.9 0 0012.06 0C5.56 0 .24 5.28.24 11.8c0 2.08.54 4.1 1.56 5.88L0 24l6.5-1.7a11.7 11.7 0 005.56 1.42h.01c6.5 0 11.82-5.28 11.82-11.8 0-3.15-1.22-6.1-3.37-8.44zM12.07 21.7h-.01a9.72 9.72 0 01-4.96-1.36l-.35-.2-3.86 1 1.03-3.76-.23-.38a9.75 9.75 0 01-1.5-5.2c0-5.4 4.42-9.8 9.87-9.8 2.63 0 5.1 1.02 6.96 2.88a9.73 9.73 0 012.89 6.92c0 5.4-4.42 9.8-9.84 9.8zm5.38-7.35c-.29-.15-1.72-.85-1.98-.95-.27-.1-.46-.15-.66.15-.19.29-.76.95-.93 1.14-.17.2-.34.22-.63.08-.29-.15-1.22-.45-2.32-1.42-.86-.76-1.44-1.69-1.61-1.98-.17-.3-.02-.46.12-.6.13-.13.29-.34.44-.51.14-.17.19-.29.29-.49.1-.2.05-.37-.02-.51-.07-.15-.66-1.58-.9-2.17-.24-.57-.49-.49-.66-.5h-.56c-.2 0-.51.07-.78.37-.27.29-1.02 1-1.02 2.43 0 1.44 1.05 2.83 1.2 3.03.14.2 2.06 3.14 4.98 4.4.69.3 1.23.48 1.65.62.69.22 1.32.19 1.81.11.55-.08 1.72-.7 1.96-1.37.24-.66.24-1.23.17-1.35-.07-.12-.27-.2-.56-.35z" />
                    </svg>
                  </a>
                  <a href={about.facebook} target="_blank" rel="noopener noreferrer" className="h-10 w-10 rounded-xl border border-[var(--color-border)] flex items-center justify-center text-[var(--color-text-muted)] hover:text-[var(--color-accent)] hover:border-[var(--color-accent)] transition-colors" aria-label="Facebook">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M22.675 0h-21.35C.59 0 0 .58 0 1.297v21.406C0 23.42.59 24 1.325 24h11.49v-9.294H9.692V11.08h3.123V8.41c0-3.1 1.893-4.788 4.66-4.788 1.326 0 2.466.096 2.799.14v3.24h-1.92c-1.505 0-1.796.716-1.796 1.765v2.313h3.587l-.467 3.626h-3.12V24h6.116C23.41 24 24 23.42 24 22.703V1.297C24 .58 23.41 0 22.675 0z" />
                    </svg>
                  </a>
                </div>
              </div>
            </aside>

            <div className="md:col-span-3 space-y-6">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-accent)]">
                Professional Profile
              </p>
              <h2 className="font-syne font-bold text-2xl md:text-3xl text-[var(--color-text-primary)] leading-snug md:leading-tight">
                Who is Bischof Nkhata?
              </h2>
               {about.bio.map((paragraph, i) => (
                 <p
                   key={i}
                   className={i === 0 ? 'text-[var(--color-text-primary)] leading-7 md:leading-8 text-justify' : 'text-[var(--color-text-body)] leading-7 md:leading-8 text-justify'}
                 >
                   {paragraph}
                 </p>
               ))}

              <div className="grid grid-cols-2 gap-3 mt-6">
                {[
                  {
                    label: 'Projects',
                    count: statsLoading ? '...' : stats.projects,
                    iconClass: 'text-blue-600 dark:text-blue-300',
                    badgeClass: 'bg-blue-500/15',
                    icon: (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7h18M3 12h18M3 17h18" />
                      </svg>
                    ),
                  },
                  {
                    label: 'Labs',
                    count: statsLoading ? '...' : stats.labs,
                    iconClass: 'text-violet-600 dark:text-violet-300',
                    badgeClass: 'bg-violet-500/15',
                    icon: (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3h6m-5 0v5l-5 9a2 2 0 001.74 3h10.52A2 2 0 0019 17l-5-9V3" />
                      </svg>
                    ),
                  },
                ].map((stat) => (
                  <div key={stat.label} className="glass-surface rounded-2xl p-4 text-center">
                    <div className={`w-8 h-8 mx-auto rounded-lg flex items-center justify-center mb-2 ${stat.badgeClass} ${stat.iconClass}`}>
                      {stat.icon}
                    </div>
                    <p className="font-syne font-extrabold text-2xl text-[var(--color-accent)]">{stat.count}</p>
                    <p className="text-xs text-[var(--color-text-muted)] mt-1">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 md:py-16 lg:py-24 bg-[var(--color-surface)]">
        <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-accent)] mb-3">
            Expertise
          </p>
          <h2 className="font-syne font-bold text-2xl md:text-3xl text-[var(--color-text-primary)] mb-3">
            Areas of Expertise
          </h2>
          <p className="text-sm text-[var(--color-text-muted)] mb-10 max-w-3xl">
            A practical blend of software engineering, cybersecurity, and systems operations used to solve real business and infrastructure challenges.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5 lg:gap-6">
            {skills.map((col) => (
              <div key={col.title} className="glass-surface lift-card rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  {col.icon}
                  <h3 className="font-syne font-bold text-lg text-[var(--color-text-primary)]">{col.title}</h3>
                </div>
                <p className="text-sm text-[var(--color-text-muted)] leading-relaxed mb-4">{col.blurb}</p>
                <ul className="space-y-2">
                  {col.items.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-[var(--color-text-body)]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] flex-shrink-0 mt-0.5" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10 md:py-16 lg:py-24">
        <div className="max-w-4xl mx-auto px-4 md:px-8 text-center glass-surface rounded-3xl p-8 md:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-accent)] mb-2">Next Step</p>
          <blockquote className="font-syne font-bold text-xl md:text-2xl italic text-[var(--color-accent)] leading-relaxed">
            "My goal is to build smart, secure systems that solve real problems — and share every lesson along the way."
          </blockquote>
          <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3">
            <Link
              to="/projects"
              className="bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white px-6 py-3 rounded-lg font-semibold text-sm"
            >
              Explore My Projects
            </Link>
            <Link
              to="/contact"
              className="border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] px-6 py-3 rounded-lg font-semibold text-sm"
            >
              Contact Me
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
