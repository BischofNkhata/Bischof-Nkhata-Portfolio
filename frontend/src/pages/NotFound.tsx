import React from 'react';
import { Link } from 'react-router-dom';

const NotFound: React.FC = () => {
  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="font-syne font-extrabold text-7xl md:text-9xl text-[var(--color-accent)] opacity-30 select-none">
          404
        </h1>
        <h2 className="font-syne font-bold text-2xl md:text-3xl text-[var(--color-text-primary)] mt-4 mb-2">
          Page Not Found
        </h2>
        <p className="text-[var(--color-text-muted)] mb-8 text-sm md:text-base">
          The page you're looking for doesn't exist.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white px-6 py-3 rounded-lg font-medium transition-colors text-sm min-h-[44px]"
        >
          Go Back Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
