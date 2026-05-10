import React, { useEffect, useMemo, useState } from 'react';
import ProjectCard from '../components/ProjectCard';
import FilterTabs from '../components/FilterTabs';
import SearchBar from '../components/SearchBar';
import InlineError from '../components/InlineError';
import { Project } from '../types';
import { fetchProjects } from '../utils/api';

const TABS = ['All', 'Development', 'Cybersecurity', 'Sys Admin'];

const Projects: React.FC = () => {
  const [activeTab, setActiveTab] = useState('All');
  const [search, setSearch] = useState('');
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (mounted) setLoading(true);
      try {
        const data = await fetchProjects();
        if (mounted) {
          setProjects(data);
          setError('');
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Failed to load projects.');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [reloadKey]);

  const filtered = useMemo(() => {
    let result = projects;
    if (activeTab !== 'All') {
      result = result.filter((p) => p.category === activeTab);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          (p.technologies?.some((t) => t.name.toLowerCase().includes(q)) ?? false)
      );
    }
    return result;
  }, [projects, activeTab, search]);

  return (
    <div className="bg-[var(--color-bg)] min-h-screen">
      {/* Header */}
      <div className="bg-[var(--color-surface)] border-b border-[var(--color-border)] py-10 md:py-14">
        <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12">
          <h1 className="font-syne font-extrabold text-3xl md:text-4xl lg:text-5xl text-[var(--color-text-primary)] mb-2">
            Projects
          </h1>
          <p className="text-[var(--color-text-muted)] text-sm md:text-base">
            A showcase of systems I've built, secured, and managed.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12 py-10 md:py-16 space-y-6">
        <FilterTabs tabs={TABS} active={activeTab} onChange={setActiveTab} />
        <SearchBar value={search} onChange={setSearch} placeholder="Search projects..." />

        {loading ? (
          <div className="text-center py-20 text-[var(--color-text-muted)]">Loading projects...</div>
        ) : error ? (
          <InlineError
            title="Unable to load projects"
            message={error}
            actionLabel="Retry"
            onAction={() => {
              setError('');
              setReloadKey((value) => value + 1);
            }}
          />
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-[var(--color-text-muted)] text-lg mb-4">No projects found in this category.</p>
            <button
              onClick={() => { setActiveTab('All'); setSearch(''); }}
              className="text-[var(--color-accent)] font-medium hover:underline"
            >
              View all projects
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 lg:gap-6">
            {filtered.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Projects;
