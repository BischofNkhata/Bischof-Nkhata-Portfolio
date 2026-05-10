import React from 'react';

type Category = 'Development' | 'Cybersecurity' | 'Sys Admin' | 'Tips';

interface CategoryBadgeProps {
  category: Category;
  size?: 'sm' | 'md';
}

const categoryStyles: Record<Category, string> = {
  Development: 'bg-[#DBEAFE] text-[#1D4ED8]',
  Cybersecurity: 'bg-[#DCFCE7] text-[#15803D]',
  'Sys Admin': 'bg-[#FEF3C7] text-[#B45309]',
  Tips: 'bg-[#F3E8FF] text-[#7C3AED]',
};

const CategoryBadge: React.FC<CategoryBadgeProps> = ({ category, size = 'md' }) => {
  const sizeClass = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-xs px-3 py-1';
  return (
    <span
      className={`inline-block rounded-full font-medium font-dm ${sizeClass} ${categoryStyles[category]}`}
    >
      {category}
    </span>
  );
};

export default CategoryBadge;
