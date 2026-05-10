import React from 'react';

interface SkeletonCardProps {
  variant?: 'card' | 'detail';
}

const SkeletonCard: React.FC<SkeletonCardProps> = ({ variant = 'card' }) => {
  if (variant === 'detail') {
    return (
      <div className="animate-pulse space-y-4 p-6">
        <div className="h-6 rounded-full bg-[var(--color-border)] w-24" />
        <div className="h-10 rounded-lg bg-[var(--color-border)] w-3/4" />
        <div className="h-4 rounded bg-[var(--color-border)] w-full" />
        <div className="h-4 rounded bg-[var(--color-border)] w-5/6" />
        <div className="h-4 rounded bg-[var(--color-border)] w-4/6" />
        <div className="h-48 rounded-2xl bg-[var(--color-border)] w-full mt-6" />
        <div className="h-4 rounded bg-[var(--color-border)] w-full" />
        <div className="h-4 rounded bg-[var(--color-border)] w-5/6" />
        <div className="h-4 rounded bg-[var(--color-border)] w-2/3" />
      </div>
    );
  }

  return (
    <div className="animate-pulse rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 space-y-3">
      <div className="h-5 rounded-full bg-[var(--color-border)] w-24" />
      <div className="h-6 rounded bg-[var(--color-border)] w-3/4" />
      <div className="h-4 rounded bg-[var(--color-border)] w-full" />
      <div className="h-4 rounded bg-[var(--color-border)] w-5/6" />
      <div className="flex gap-2 mt-2">
        <div className="h-6 rounded-full bg-[var(--color-border)] w-16" />
        <div className="h-6 rounded-full bg-[var(--color-border)] w-20" />
        <div className="h-6 rounded-full bg-[var(--color-border)] w-14" />
      </div>
      <div className="h-px bg-[var(--color-border)] w-full mt-2" />
      <div className="h-4 rounded bg-[var(--color-border)] w-28" />
    </div>
  );
};

export default SkeletonCard;
