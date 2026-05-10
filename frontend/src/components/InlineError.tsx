import React from 'react';
import { Link } from 'react-router-dom';

interface InlineErrorProps {
  title?: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  backTo?: string;
  backLabel?: string;
  className?: string;
}

const InlineError: React.FC<InlineErrorProps> = ({
  title = 'Something went wrong',
  message,
  actionLabel,
  onAction,
  backTo,
  backLabel = 'Go back',
  className = '',
}) => {
  return (
    <div className={`text-center py-20 px-4 ${className}`.trim()}>
      <div className="mx-auto max-w-md rounded-2xl border border-red-200 dark:border-red-900 bg-red-50/80 dark:bg-red-900/15 p-6 shadow-sm">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-300">
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86l-7.42 12.89A2 2 0 004.59 20h14.82a2 2 0 001.72-3.25L13.71 3.86a2 2 0 00-3.42 0z" />
          </svg>
        </div>
        <h2 className="font-syne font-bold text-xl text-[var(--color-text-primary)]">{title}</h2>
        <p className="mt-3 text-sm text-[var(--color-text-body)] leading-relaxed">{message}</p>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          {actionLabel && onAction ? (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex items-center justify-center rounded-lg bg-[var(--color-accent)] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-accent-hover)] min-h-[44px]"
            >
              {actionLabel}
            </button>
          ) : null}

          {backTo ? (
            <Link
              to={backTo}
              className="inline-flex items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-sm font-medium text-[var(--color-text-body)] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] min-h-[44px]"
            >
              {backLabel}
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default InlineError;

