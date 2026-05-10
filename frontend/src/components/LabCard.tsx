import React from 'react';
import { Link } from 'react-router-dom';
import { Lab } from '../types';
import type { IconType } from 'react-icons';
import { MdAccountTree, MdDns } from 'react-icons/md';
import { IoLogoWindows } from 'react-icons/io5';
import { SiFastapi, SiPowers, SiPython } from 'react-icons/si';

interface LabCardProps {
  lab: Lab;
  index: number;
}

const toolMeta = (tool: string): { icon: IconType; iconClass: string; bgClass: string } => {
  const normalized = tool.toLowerCase();

  if (normalized.includes('windows server')) return { icon: IoLogoWindows, iconClass: 'text-[#0078D4]', bgClass: 'bg-[#0078D4]/12' };
  if (normalized.includes('powershell')) return { icon: SiPowers, iconClass: 'text-[#5391FE]', bgClass: 'bg-[#5391FE]/12' };
  if (normalized.includes('active directory')) return { icon: MdAccountTree, iconClass: 'text-[#0078D4]', bgClass: 'bg-[#0078D4]/12' };
  if (normalized.includes('dns')) return { icon: MdDns, iconClass: 'text-[#F97316]', bgClass: 'bg-[#F97316]/12' };
  if (normalized.includes('fastapi')) return { icon: SiFastapi, iconClass: 'text-[#009688]', bgClass: 'bg-[#009688]/12' };
  if (normalized.includes('python')) return { icon: SiPython, iconClass: 'text-[#3776AB]', bgClass: 'bg-[#3776AB]/12' };

  return { icon: MdAccountTree, iconClass: 'text-[var(--color-accent)]', bgClass: 'bg-[var(--color-accent)]/12' };
};

const LabCard: React.FC<LabCardProps> = ({ lab, index }) => {
  const labNumber = String(index + 1).padStart(2, '0');
  const labImage = lab.media?.[0]?.src;

  return (
    <Link
      to={`/labs/${lab.id}`}
      className="group glass-surface lift-card rounded-3xl overflow-hidden flex flex-col relative hover:shadow-lg transition-shadow"
    >
      <div className="absolute -top-10 -left-10 w-24 h-24 rounded-full bg-[var(--color-accent)]/10 blur-2xl pointer-events-none" />

      {labImage && (
        <div className="relative h-40 overflow-hidden">
          <img
            src={labImage}
            alt={lab.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/20" />
        </div>
      )}

      <div className="p-6 flex flex-col gap-4 flex-1">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[var(--color-bg)] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-accent)] shrink-0">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3l1.5 4.5L15 9l-4.5 1.5L9 15l-1.5-4.5L3 9l4.5-1.5L9 3zM17 12l.8 2.4L20 15l-2.2.6L17 18l-.8-2.4L14 15l2.2-.6L17 12z" />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[var(--color-bg)] border border-[var(--color-border)] text-[var(--color-accent)] text-xs font-semibold mb-2">
              Lab #{labNumber}
            </div>
            <h3 className="font-syne font-bold text-xl text-[var(--color-text-primary)] leading-snug">
              {lab.title}
            </h3>
          </div>
        </div>

        <p className="text-[var(--color-text-muted)] text-sm line-clamp-1 leading-relaxed">
          {lab.objective}
        </p>

        <div className="flex flex-wrap gap-2">
          {lab.tools.slice(0, 4).map((tool) => {
            const meta = toolMeta(tool.name);
            return (
              <span
                key={tool.id}
                className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-[var(--color-bg)] border border-[var(--color-border)] text-[var(--color-text-body)]"
              >
                <span className={`flex h-5 w-5 items-center justify-center rounded-full ${meta.bgClass}`}>
                  <meta.icon className={`w-3.5 h-3.5 ${meta.iconClass}`} />
                </span>
                {tool.name}
              </span>
            );
          })}
          {lab.tools.length > 4 && (
            <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-[var(--color-bg)] border border-[var(--color-border)] text-[var(--color-text-muted)]">
              +{lab.tools.length - 4}
            </span>
          )}
        </div>

        <p className="text-xs text-[var(--color-text-muted)] inline-flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h2m8-14h2a2 2 0 012 2v10a2 2 0 01-2 2h-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-4 0v14" />
          </svg>
          {lab.steps.length} steps
        </p>

        <span className="text-[var(--color-accent)] text-sm font-semibold mt-auto">
          View Lab Details →
        </span>
      </div>
    </Link>
  );
};

export default LabCard;
