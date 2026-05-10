import React from 'react';

interface FilterTabsProps {
  tabs: string[];
  active: string;
  onChange: (tab: string) => void;
}

const FilterTabs: React.FC<FilterTabsProps> = ({ tabs, active, onChange }) => {
  return (
    <div
      className="flex gap-2 overflow-x-auto pb-2 -webkit-overflow-scrolling-touch"
      style={{ WebkitOverflowScrolling: 'touch' }}
    >
      {tabs.map((tab) => (
        <button
          key={tab}
          onClick={() => onChange(tab)}
          className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-colors duration-150 min-h-[44px] min-w-[44px] ${
            active === tab
              ? 'bg-[var(--color-accent)] text-white'
              : 'border border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]'
          }`}
        >
          {tab}
        </button>
      ))}
    </div>
  );
};

export default FilterTabs;
