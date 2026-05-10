import React, { useEffect, useMemo, useState } from 'react';
import LabCard from '../components/LabCard';
import FilterTabs from '../components/FilterTabs';
import SearchBar from '../components/SearchBar';
import InlineError from '../components/InlineError';
import { Lab } from '../types';
import { fetchLabs } from '../utils/api';

const TABS = ['All', 'Cybersecurity', 'Sys Admin', 'Networking'];

const getLabCategory = (title: string, objective: string, tools: { name: string }[]): string => {
  const haystack = `${title} ${objective} ${tools.map((tool) => tool.name).join(' ')}`.toLowerCase();

  if (/(nmap|spiderfoot|owasp|zap|vulnerability|xss|sql injection|security|attack surface)/.test(haystack)) {
    return 'Cybersecurity';
  }
  if (/(windows server|active directory|group policy|ubuntu|linux|hardening|ssh|ufw|fail2ban|auditd|lynis)/.test(haystack)) {
    return 'Sys Admin';
  }
  if (/(network|dns|dhcp|wireshark|tcpdump|reconnaissance)/.test(haystack)) {
    return 'Networking';
  }

  return 'Cybersecurity';
};

const Labs: React.FC = () => {
  const [activeTab, setActiveTab] = useState('All');
  const [search, setSearch] = useState('');
  const [labs, setLabs] = useState<Lab[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (mounted) setLoading(true);
      try {
        const data = await fetchLabs();
        if (mounted) {
          setLabs(data);
          setError('');
        }
      } catch (err) {
        if (mounted) setError(err instanceof Error ? err.message : 'Failed to load labs.');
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
    let result = labs;

    if (activeTab !== 'All') {
      result = result.filter((lab) => getLabCategory(lab.title, lab.objective, lab.tools) === activeTab);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (lab) =>
          lab.title.toLowerCase().includes(q) ||
          lab.objective.toLowerCase().includes(q) ||
          lab.tools.some((tool) => tool.name.toLowerCase().includes(q))
      );
    }

    return result;
  }, [labs, activeTab, search]);

  return (
    <div className="bg-[var(--color-bg)] min-h-screen">
      <div className="bg-[var(--color-surface)] border-b border-[var(--color-border)] py-10 md:py-14">
        <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12">
          <h1 className="font-syne font-extrabold text-3xl md:text-4xl lg:text-5xl text-[var(--color-text-primary)] mb-2">
            Labs & Experiments
          </h1>
          <p className="text-[var(--color-text-muted)] text-sm md:text-base">
            Hands-on configurations, server setups, and security experiments.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12 py-10 md:py-16 space-y-6">
        <FilterTabs tabs={TABS} active={activeTab} onChange={setActiveTab} />
        <SearchBar value={search} onChange={setSearch} placeholder="Search labs..." />

        {loading ? (
          <div className="text-center py-20 text-[var(--color-text-muted)]">Loading labs...</div>
        ) : error ? (
          <InlineError
            title="Unable to load labs"
            message={error}
            actionLabel="Retry"
            onAction={() => {
              setError('');
              setReloadKey((value) => value + 1);
            }}
          />
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-[var(--color-text-muted)] text-lg mb-4">No labs found.</p>
            <button
              onClick={() => {
                setActiveTab('All');
                setSearch('');
              }}
              className="text-[var(--color-accent)] font-medium hover:underline"
            >
              View all labs
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5 lg:gap-6">
            {filtered.map((lab, i) => (
              <LabCard key={lab.id} lab={lab} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Labs;
