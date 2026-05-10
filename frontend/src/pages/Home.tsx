import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import ProjectCard from '../components/ProjectCard';
import LabCard from '../components/LabCard';
import { Lab, Project } from '../types';
import { fetchLabs, fetchProjects } from '../utils/api';

const Home: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [labs, setLabs] = useState<Lab[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const [projectData, labData] = await Promise.all([
          fetchProjects({ featured: true, limit: 3 }),
          fetchLabs(),
        ]);
        if (mounted) {
          setProjects(projectData);
          setLabs(labData);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const featuredProjects = useMemo(() => projects.slice(0, 3), [projects]);
  const previewLabs = useMemo(() => labs.slice(0, 2), [labs]);

  const pillars = [
    {
      title: 'System Development',
      icon: (
        <svg className="w-7 h-7 text-[var(--color-accent)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
        </svg>
      ),
      points: ['Full-stack web apps', 'REST APIs & clean architecture', 'AI-integrated tooling'],
      accent: 'border-t-blue-500',
    },
    {
      title: 'Cybersecurity',
      icon: (
        <svg className="w-7 h-7 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
      points: ['Vulnerability assessments', 'Network hardening', 'Ethical hacking fundamentals'],
      accent: 'border-t-green-500',
    },
    {
      title: 'System Administration',
      icon: (
        <svg className="w-7 h-7 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
        </svg>
      ),
      points: ['DNS & server management', 'Active Directory setup', 'Virtualization and labs'],
      accent: 'border-t-yellow-500',
    },
  ];

  return (
    <div className="bg-[var(--color-bg)] min-h-screen">
      <section className="relative overflow-hidden pt-12 pb-10 md:pt-16 md:pb-16 lg:pt-20 lg:pb-20 hero-glow">
        <div className="absolute inset-0 pointer-events-none bg-grid" />
        <div className="absolute top-24 left-[7%] w-20 h-20 rounded-full bg-[var(--color-accent)]/20 blur-3xl float-orb" />
        <div className="absolute bottom-16 right-[10%] w-24 h-24 rounded-full bg-emerald-300/20 blur-3xl float-orb-delayed" />

        <div className="relative max-w-7xl mx-auto px-4 md:px-8 lg:px-12 grid lg:grid-cols-2 gap-10 items-center hero-animate">
          <div>
            <div className="lg:hidden mb-6 reveal-on-scroll is-visible">
              <div className="relative overflow-hidden rounded-3xl border border-[var(--color-border)]/70">
                <img
                  src="/assets/profile.jpg"
                  alt="Bischof Nkhata"
                  className="w-full h-64 object-cover object-[center_20%]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
              </div>
            </div>

            <div className="inline-flex items-center gap-2 bg-[var(--color-accent-soft)] text-[var(--color-accent)] text-sm font-semibold px-4 py-2 rounded-full mb-6">
              <span className="w-2 h-2 rounded-full bg-[var(--color-accent)] animate-pulse" />
              Available for opportunities
            </div>
            <h1 className="font-syne font-bold text-4xl md:text-5xl lg:text-6xl text-[var(--color-text-primary)] mb-4 leading-tight">
              Designing digital systems that perform, scale, and stay secure.
            </h1>
            <p className="font-dm text-base md:text-lg text-[var(--color-text-body)] mb-2">
              Bischof Nkhata — System Developer · Cybersecurity Enthusiast · Systems Administrator
            </p>
            <p className="font-syne font-semibold text-lg md:text-xl text-[var(--color-accent)] mb-8">
              Designing, Securing & Managing IT Systems.
            </p>
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 mb-8">
              <Link
                to="/projects"
                className="w-full sm:w-auto bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white px-6 py-3.5 rounded-xl font-semibold transition-colors text-sm min-h-[44px] flex items-center justify-center"
              >
                View My Work
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-3 max-w-md">
              {[
                [String(projects.length), 'Projects'],
                [String(labs.length), 'Labs'],
                ['3+', 'Years'],
              ].map(([value, label]) => (
                <div key={label} className="glass-surface rounded-2xl py-3 px-3 text-center">
                  <p className="font-syne text-xl font-bold text-[var(--color-text-primary)]">{value}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative hidden lg:flex justify-center lg:justify-end reveal-on-scroll" style={{ transitionDelay: '120ms' }}>
            <div className="relative w-full max-w-[430px]">
              <div className="absolute -inset-5 rounded-[2.2rem] bg-[var(--color-accent)]/10 blur-2xl pointer-events-none" />
              <img
                src="/assets/profile.jpg"
                alt="Bischof Nkhata"
                className="relative w-full h-[430px] object-cover rounded-[2rem] border border-[var(--color-border)] shadow-[var(--shadow-elevated)]"
              />
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12 mt-10 md:mt-12 overflow-hidden">
          <div className="glass-surface rounded-2xl px-4 py-4">
            <div className="flex min-w-max gap-8 text-sm text-[var(--color-text-muted)] marquee-track">
              {[
                'React & TypeScript',
                'Node.js APIs',
                'Penetration Testing',
                'Infrastructure Automation',
                'Active Directory',
                'Network Security',
                'Linux & Server Hardening',
                'CI/CD Workflows',
              ].map((skill, index) => (
                <span key={`${skill}-${index}`} className="font-semibold whitespace-nowrap">
                  {skill}
                </span>
              ))}
              {[
                'React & TypeScript',
                'Node.js APIs',
                'Penetration Testing',
                'Infrastructure Automation',
                'Active Directory',
                'Network Security',
                'Linux & Server Hardening',
                'CI/CD Workflows',
              ].map((skill, index) => (
                <span key={`${skill}-clone-${index}`} className="font-semibold whitespace-nowrap">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 md:py-16 lg:py-24 bg-[var(--color-surface)]">
        <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12">
          <h2 className="font-syne font-bold text-2xl md:text-3xl text-[var(--color-text-primary)] text-center mb-10 section-reveal">
            What I Do
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5 lg:gap-6">
            {pillars.map((pillar) => (
              <div key={pillar.title} className={`glass-surface lift-card rounded-3xl p-6 border-t-4 ${pillar.accent}`}>
                <div className="w-12 h-12 rounded-2xl bg-[var(--color-bg)] border border-[var(--color-border)] flex items-center justify-center mb-4">
                  {pillar.icon}
                </div>
                <h3 className="font-syne font-bold text-lg text-[var(--color-text-primary)] mb-3">{pillar.title}</h3>
                <ul className="space-y-2">
                  {pillar.points.map((point) => (
                    <li key={point} className="flex items-start gap-2 text-sm text-[var(--color-text-muted)] leading-relaxed">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[var(--color-accent)] flex-shrink-0" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10 md:py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-syne font-bold text-2xl md:text-3xl text-[var(--color-text-primary)]">
              Featured Projects
            </h2>
            <Link to="/projects" className="text-[var(--color-accent)] text-sm font-medium hover:underline">
              View all projects →
            </Link>
          </div>
          {loading ? <p className="text-[var(--color-text-muted)]">Loading content...</p> : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 lg:gap-6">
              {featuredProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-10 md:py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-syne font-bold text-2xl md:text-3xl text-[var(--color-text-primary)]">
                Labs & Experiments
              </h2>
              <p className="text-sm text-[var(--color-text-muted)] mt-1">
                Hands-on configurations, server setups, and security experiments.
              </p>
            </div>
            <Link to="/labs" className="text-[var(--color-accent)] text-sm font-medium hover:underline">
              View all labs →
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5 lg:gap-6">
            {previewLabs.map((lab, i) => (
              <LabCard key={lab.id} lab={lab} index={i} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[var(--color-secondary)] py-10 md:py-12">
        <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left rounded-3xl p-6 md:p-8 bg-[var(--color-secondary)]/92 border border-white/10 shadow-[var(--shadow-elevated)] backdrop-blur-md">
            <div>
              <p className="text-emerald-200 text-xs font-semibold uppercase tracking-[0.22em] mb-2">
                Get In Touch
              </p>
              <p className="text-white text-lg md:text-xl font-syne font-bold leading-tight">
                Want to work together or just say hi?
              </p>
            </div>
            <Link
              to="/contact"
              className="bg-white text-[var(--color-secondary)] px-6 py-3 rounded-lg font-bold hover:bg-emerald-50 transition-colors text-sm min-h-[44px] flex items-center shadow-lg shadow-black/10"
            >
              Get In Touch
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
