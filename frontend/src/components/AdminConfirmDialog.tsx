import React from 'react';
import AdminModal from './AdminModal';

interface AdminConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isProcessing?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const AdminConfirmDialog: React.FC<AdminConfirmDialogProps> = ({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  isProcessing = false,
  onConfirm,
  onCancel,
}) => {
  return (
    <AdminModal open={open} onClose={onCancel} title={title} maxWidthClass="max-w-lg">
      <div className="space-y-5">
        <p className="text-sm text-[var(--color-text-body)]">{message}</p>
        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            disabled={isProcessing}
            className="border border-[var(--color-border)] px-4 py-2.5 rounded-lg text-sm font-medium text-[var(--color-text-body)] hover:border-[var(--color-accent)] transition-colors min-h-[44px] disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            disabled={isProcessing}
            className="bg-red-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-red-700 transition-colors min-h-[44px] disabled:opacity-60"
          >
            {isProcessing ? 'Deleting...' : confirmLabel}
          </button>
        </div>
      </div>
    </AdminModal>
  );
};

export default AdminConfirmDialog;

