import React from 'react';

interface AdminModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
}

const AdminModal: React.FC<AdminModalProps> = ({ open, title, onClose, children, maxWidthClass = 'max-w-3xl' }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        className="absolute inset-0 bg-black/55"
        onClick={onClose}
        aria-label="Close modal backdrop"
      />
      <div className={`relative w-full ${maxWidthClass} max-h-[90vh] overflow-y-auto glass-surface rounded-3xl border border-[var(--color-border)] p-6 md:p-7 shadow-[var(--shadow-elevated)]`}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-syne font-bold text-xl text-[var(--color-text-primary)]">{title}</h2>
          <button
            onClick={onClose}
            className="h-10 w-10 rounded-xl border border-[var(--color-border)] text-[var(--color-text-muted)] hover:text-[var(--color-accent)] hover:border-[var(--color-accent)] transition-colors"
            aria-label="Close modal"
          >
            <svg className="w-5 h-5 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default AdminModal;

