import React from 'react';
import { Link } from 'react-router-dom';
import { Lab } from '../types';

interface LabCardProps {
  lab: Lab;
  index: number;
}

const LabCard: React.FC<LabCardProps> = ({ lab, index }) => {
  const labNumber = String(index + 1).padStart(2, '0');
  const labImage = lab.media?.[0]?.src;

  return (
    <Link
      to={`/labs/${lab.id}`}
      className="group glass-surface lift-card rounded-3xl overflow-hidden flex flex-col relative hover:shadow-lg transition-shadow"
    >
      <div className="absolute -top-10 -left-10 w-24 h-24 rounded-full bg-[var(--color-accent)]/10 blur-2xl pointer-events-none" />

      {labImage ? (
        <div className="relative h-48 overflow-hidden">
          <img
            src={labImage}
            alt={lab.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/20" />
        </div>
      ) : (
        /* Placeholder when no image — still shows a tinted area */
        <div className="h-48 bg-[var(--color-accent)]/8 flex items-center justify-center">
          <svg className="w-10 h-10 text-[var(--color-accent)]/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
      )}

      <div className="p-5 flex flex-col gap-2 flex-1">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[var(--color-bg)] border border-[var(--color-border)] text-[var(--color-accent)] text-xs font-semibold w-fit">
          Lab #{labNumber}
        </div>
        <h3 className="font-syne font-bold text-lg text-[var(--color-text-primary)] leading-snug">
          {lab.title}
        </h3>

        {/* Objective/summary — 2-line clamp */}
        {lab.objective && (
          <p className="text-[var(--color-text-muted)] text-sm line-clamp-2 leading-relaxed">
            {lab.objective}
          </p>
        )}

        <span className="text-[var(--color-accent)] text-sm font-semibold mt-auto pt-2">
          View Report →
        </span>
      </div>
    </Link>
  );
};

export default LabCard;
