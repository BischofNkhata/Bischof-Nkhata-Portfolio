import React from 'react';
import { Link } from 'react-router-dom';

interface AdminStatCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  accentClass?: string;
  iconBadgeClass?: string;
  to?: string;
}

const AdminStatCard: React.FC<AdminStatCardProps> = ({
  label,
  value,
  icon,
  accentClass = 'text-[var(--color-text-primary)]',
  iconBadgeClass = 'bg-[var(--color-accent)]/12 text-[var(--color-accent)]',
  to,
}) => {
  const baseClass = 'glass-surface rounded-xl p-3 sm:p-4 border border-[var(--color-border)] w-full min-w-0';

  const content = (
    <>
      {icon ? (
        <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl flex items-center justify-center ${iconBadgeClass}`}>
          {icon}
        </div>
      ) : null}
      <p className={`font-syne font-extrabold text-2xl sm:text-3xl mt-2 sm:mt-3 ${accentClass}`}>{value}</p>
      <p className="text-xs sm:text-sm text-[var(--color-text-muted)] mt-0.5 sm:mt-1 truncate">{label}</p>
    </>
  );

  if (to) {
    return (
      <Link to={to} className={`${baseClass} lift-card`}>
        {content}
      </Link>
    );
  }

  return <div className={baseClass}>{content}</div>;
};

export default AdminStatCard;

