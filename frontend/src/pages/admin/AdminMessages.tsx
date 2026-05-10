import React, { useEffect, useMemo, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import AdminModal from '../../components/AdminModal';
import AdminConfirmDialog from '../../components/AdminConfirmDialog';
import AdminStatCard from '../../components/AdminStatCard';
import FilterTabs from '../../components/FilterTabs';
import SearchBar from '../../components/SearchBar';
import { ContactMessage } from '../../types';
import { deleteContactMessage, fetchContactMessages, markContactMessageRead } from '../../utils/api';
import { toast } from 'react-hot-toast';

const TABS = ['All', 'Unread', 'Read'];

function formatDateTime(isoDate: string): string {
  return new Date(isoDate).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const AdminMessages: React.FC = () => {
  const [items, setItems] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [readFilter, setReadFilter] = useState<'all' | 'read' | 'unread'>('all');
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [markingId, setMarkingId] = useState<string | null>(null);

  const loadMessages = async () => {
    try {
      setLoading(true);
      const data = await fetchContactMessages();
      setItems(data);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load messages.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadMessages();
  }, []);

  const handleMarkRead = async (message: ContactMessage) => {
    if (message.is_read) return;
    try {
      setMarkingId(message.id);
      const updated = await markContactMessageRead(message.id);
      setItems((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      if (selected?.id === updated.id) {
        setSelected(updated);
      }
      toast.success('Message marked as read.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to mark message as read.');
    } finally {
      setMarkingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await deleteContactMessage(deleteTarget.id);
      setItems((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      if (selected?.id === deleteTarget.id) {
        setSelected(null);
      }
      toast.success('Message deleted.');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete message.');
    } finally {
      setDeleting(false);
    }
  };

  const unreadCount = useMemo(() => items.filter((item) => !item.is_read).length, [items]);
  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesRead =
        readFilter === 'all' ||
        (readFilter === 'read' && item.is_read) ||
        (readFilter === 'unread' && !item.is_read);
      if (!matchesRead) return false;
      if (!query) return true;

      const haystack = `${item.name} ${item.email} ${item.subject} ${item.message}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [items, readFilter, searchQuery]);

  const replyMailto = selected
    ? `mailto:${encodeURIComponent(selected.email)}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`
    : '#';

  return (
    <AdminLayout
      title="Contact Messages"
      subtitle="Review visitor submissions, mark them as read, and clean up old messages."
      actions={(
        <button
          onClick={() => void loadMessages()}
          className="inline-flex items-center gap-2 border border-[var(--color-border)] hover:border-[var(--color-accent)] text-[var(--color-text-body)] px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors min-h-[44px]"
        >
          Refresh
        </button>
      )}
    >
      {error ? <div className="text-red-500 text-sm">{error}</div> : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-4xl">
        <AdminStatCard
          label="Total Messages"
          value={items.length}
          iconBadgeClass="bg-blue-500/15 text-blue-600 dark:text-blue-300"
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8m-18 8h18a2 2 0 002-2V8a2 2 0 00-2-2H3a2 2 0 00-2 2v6a2 2 0 002 2z" /></svg>}
        />
        <AdminStatCard
          label="Unread"
          value={unreadCount}
          accentClass="text-red-500"
          iconBadgeClass="bg-red-500/15 text-red-600 dark:text-red-300"
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h6m-9 8h16a2 2 0 002-2V6a2 2 0 00-2-2H4a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
        />
      </div>

      <div className="space-y-4">
        <FilterTabs tabs={TABS} active={readFilter === 'all' ? 'All' : readFilter === 'unread' ? 'Unread' : 'Read'} onChange={(tab) => setReadFilter(tab.toLowerCase() as 'all' | 'read' | 'unread')} />
        <SearchBar value={searchQuery} onChange={setSearchQuery} placeholder="Search messages..." />
        <p className="text-xs text-[var(--color-text-muted)] mt-2">
          Showing {filteredItems.length} of {items.length} messages.
        </p>
      </div>

      <div className="glass-surface border border-[var(--color-border)] rounded-2xl overflow-x-auto">
        <table className="w-full text-[15px] min-w-[980px]">
          <thead>
            <tr className="border-b border-[var(--color-border)]">
              <th className="text-left px-4 py-3.5 text-[var(--color-text-muted)] text-sm font-semibold">Name</th>
              <th className="text-left px-4 py-3.5 text-[var(--color-text-muted)] text-sm font-semibold">Email</th>
              <th className="text-left px-4 py-3.5 text-[var(--color-text-muted)] text-sm font-semibold">Subject</th>
              <th className="text-left px-4 py-3.5 text-[var(--color-text-muted)] text-sm font-semibold">Received</th>
              <th className="text-left px-4 py-3.5 text-[var(--color-text-muted)] text-sm font-semibold">Status</th>
              <th className="text-left px-4 py-3.5 text-[var(--color-text-muted)] text-sm font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-[var(--color-text-muted)]">Loading messages...</td></tr>
            ) : filteredItems.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-[var(--color-text-muted)]">No messages match your current filters.</td></tr>
            ) : filteredItems.map((message) => (
              <tr key={message.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-bg)] transition-colors">
                <td className="px-4 py-4 text-[var(--color-text-primary)] font-medium">{message.name}</td>
                <td className="px-4 py-4 text-[var(--color-text-muted)]">{message.email}</td>
                <td className="px-4 py-4 text-[var(--color-text-muted)] max-w-sm truncate">{message.subject}</td>
                <td className="px-4 py-4 text-[var(--color-text-muted)]">{formatDateTime(message.received_at)}</td>
                <td className="px-4 py-4 text-[var(--color-text-muted)]">{message.is_read ? 'Read' : 'Unread'}</td>
                <td className="px-4 py-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSelected(message)}
                      className="text-[var(--color-accent)] border border-[var(--color-border)] hover:border-[var(--color-accent)] rounded-lg text-sm font-medium min-h-[40px] px-3"
                    >
                      View
                    </button>
                    {!message.is_read ? (
                      <button
                        onClick={() => void handleMarkRead(message)}
                        disabled={markingId === message.id}
                        className="text-emerald-600 border border-[var(--color-border)] hover:border-emerald-300 rounded-lg text-sm font-medium min-h-[40px] px-3 disabled:opacity-60"
                      >
                        {markingId === message.id ? 'Marking...' : 'Mark Read'}
                      </button>
                    ) : null}
                    <button
                      onClick={() => setDeleteTarget(message)}
                      className="text-red-500 border border-[var(--color-border)] hover:border-red-300 rounded-lg text-sm font-medium min-h-[40px] px-3"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdminModal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? selected.subject : 'Message'}
        maxWidthClass="max-w-2xl"
      >
        {selected ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-[var(--color-text-muted)]">From</p>
                <p className="text-[var(--color-text-primary)] font-medium">{selected.name}</p>
              </div>
              <div>
                <p className="text-[var(--color-text-muted)]">Email</p>
                <p className="text-[var(--color-text-primary)] font-medium">{selected.email}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-[var(--color-text-muted)]">Received</p>
                <p className="text-[var(--color-text-primary)] font-medium">{formatDateTime(selected.received_at)}</p>
              </div>
            </div>
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 text-sm text-[var(--color-text-body)] whitespace-pre-wrap">
              {selected.message}
            </div>
            <div className="flex gap-3">
              <a
                href={replyMailto}
                className="bg-[var(--color-accent)] text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-[var(--color-accent-hover)] transition-colors min-h-[44px] inline-flex items-center"
              >
                Reply via Email
              </a>
              {!selected.is_read ? (
                <button
                  onClick={() => void handleMarkRead(selected)}
                  disabled={markingId === selected.id}
                  className="bg-emerald-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors min-h-[44px] disabled:opacity-60"
                >
                  {markingId === selected.id ? 'Marking...' : 'Mark as Read'}
                </button>
              ) : null}
              <button
                onClick={() => setDeleteTarget(selected)}
                className="border border-red-300 text-red-600 px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors min-h-[44px]"
              >
                Delete Message
              </button>
            </div>
          </div>
        ) : null}
      </AdminModal>

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Message"
        message={deleteTarget ? `Delete message from ${deleteTarget.name} (${deleteTarget.email})? This action cannot be undone.` : ''}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
        isProcessing={deleting}
      />
    </AdminLayout>
  );
};

export default AdminMessages;

