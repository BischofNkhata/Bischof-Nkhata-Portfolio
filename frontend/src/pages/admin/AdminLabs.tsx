import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import AdminModal from '../../components/AdminModal';
import AdminConfirmDialog from '../../components/AdminConfirmDialog';
import AdminStatCard from '../../components/AdminStatCard';
import AdminMediaManager from '../../components/AdminMediaManager';
import { ContentImage, Lab } from '../../types';
import { toast } from 'react-hot-toast';
import {
  cleanupUploadedImages,
  createLab,
  deleteLab,
  fetchLabs,
  LabUpsertInput,
  updateLab,
  uploadAdminImage,
  uploadAdminPdf,
} from '../../utils/api';

// Minimal form shape — only the fields that appear in the public UI
interface LabFormState {
  id?: string;
  title: string;
  objective: string;    // shown as "summary" on the detail page
  pdf_url: string;
  sort_order: number;
}

const emptyForm = (): LabFormState => ({
  title: '',
  objective: '',
  pdf_url: '',
  sort_order: 0,
});

const labToForm = (lab: Lab): LabFormState => ({
  id: lab.id,
  title: lab.title,
  objective: lab.objective,
  pdf_url: lab.pdf_url ?? '',
  sort_order: lab.sort_order ?? 0,
});

const AdminLabs: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [items, setItems] = useState<Lab[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<LabFormState>(emptyForm());
  const [deleteTarget, setDeleteTarget] = useState<Lab | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [coverImage, setCoverImage] = useState<ContentImage | null>(null);
  const [pdfUploading, setPdfUploading] = useState(false);
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const sessionImageUrlsRef = React.useRef<Set<string>>(new Set());

  // ── helpers ──────────────────────────────────────────────────────────────

  const cleanupUrls = async (urls: string[]) => {
    if (urls.length === 0) return;
    try { await cleanupUploadedImages(urls); } catch { /* silent */ }
  };

  const clearSessionUploads = async () => {
    const urls = Array.from(sessionImageUrlsRef.current);
    sessionImageUrlsRef.current.clear();
    await cleanupUrls(urls);
  };

  const uploadCoverImage = async (file: File, onProgress?: (pct: number) => void): Promise<ContentImage> => {
    const src = await uploadAdminImage(file, 'labs', (p) => onProgress?.(p.percent));
    sessionImageUrlsRef.current.add(src);
    return { src, caption: file.name };
  };

  const handleRemovedMedia = (removed: ContentImage[]) => {
    const orphans = removed.map(i => i.src).filter(u => sessionImageUrlsRef.current.has(u));
    orphans.forEach(u => sessionImageUrlsRef.current.delete(u));
    void cleanupUrls(orphans);
  };

  // ── load ─────────────────────────────────────────────────────────────────

  const loadLabs = async () => {
    try {
      setLoading(true);
      setItems(await fetchLabs());
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load labs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadLabs(); }, []);

  // ── open / close modal ───────────────────────────────────────────────────

  const openAdd = () => {
    setForm(emptyForm());
    setCoverImage(null);
    setEditingId(null);
    setFormErrors([]);
    sessionImageUrlsRef.current.clear();
    setShowModal(true);
  };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('create') === '1') { openAdd(); navigate('/admin/labs', { replace: true }); }
  }, [location.search, navigate]);

  const openEdit = (lab: Lab) => {
    setForm(labToForm(lab));
    setCoverImage(lab.media?.[0] ?? null);
    setEditingId(lab.id);
    setFormErrors([]);
    sessionImageUrlsRef.current.clear();
    setShowModal(true);
  };

  const closeModal = () => { void clearSessionUploads(); setShowModal(false); };

  // ── delete ───────────────────────────────────────────────────────────────

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await deleteLab(deleteTarget.id);
      setItems(prev => prev.filter(l => l.id !== deleteTarget.id));
      toast.success('Lab deleted.');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete lab.');
    } finally {
      setDeleting(false);
    }
  };

  // ── save ─────────────────────────────────────────────────────────────────

  const handleSave = async () => {
    const errors: string[] = [];
    if (!form.title.trim())     errors.push('Title is required.');
    if (!form.objective.trim()) errors.push('Objective / summary is required.');
    if (errors.length) { setFormErrors(errors); toast.error('Please fix the form errors.'); return; }
    setFormErrors([]);

    const payload: LabUpsertInput = {
      title: form.title.trim(),
      objective: form.objective.trim(),
      outcome: '',        // not collected — kept blank for API compat
      pdf_url: form.pdf_url || undefined,
      tools: [],
      steps: [],
      media: coverImage ? [coverImage] : [],
      stepMedia: [],
      sort_order: form.sort_order,
    };

    try {
      setSaving(true);
      if (editingId) {
        const updated = await updateLab(editingId, payload);
        setItems(prev => prev.map(l => l.id === editingId ? updated : l));
        toast.success('Lab updated.');
      } else {
        const created = await createLab(payload);
        setItems(prev => [created, ...prev]);
        toast.success('Lab created.');
      }
      sessionImageUrlsRef.current.clear();
      setShowModal(false);
      navigate('/admin/labs');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save lab.');
    } finally {
      setSaving(false);
    }
  };

  // ── styles ────────────────────────────────────────────────────────────────

  const inputClass = 'w-full border border-[var(--color-border)] rounded-lg px-3 py-2 bg-[var(--color-bg)] text-[var(--color-text-body)] placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] transition text-sm';

  // ── render ────────────────────────────────────────────────────────────────

  return (
    <AdminLayout
      title="Manage Labs"
      subtitle="Add, edit and remove lab reports."
      actions={(
        <button onClick={openAdd} className="inline-flex items-center gap-2 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors min-h-[44px] shadow-sm">
          <span className="h-5 w-5 rounded-full bg-white/20 inline-flex items-center justify-center">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </span>
          Add Lab
        </button>
      )}
    >
      {error ? <div className="text-red-500 text-sm">{error}</div> : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-4xl">
        <AdminStatCard
          label="Total Labs"
          value={items.length}
          iconBadgeClass="bg-violet-500/15 text-violet-600 dark:text-violet-300"
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>}
        />
        <AdminStatCard
          label="With PDF"
          value={items.filter(l => !!l.pdf_url).length}
          iconBadgeClass="bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
        />
      </div>

      <div className="glass-surface border border-[var(--color-border)] rounded-2xl overflow-x-auto">
        <table className="w-full text-[15px] min-w-[560px]">
          <thead>
            <tr className="border-b border-[var(--color-border)]">
              <th className="text-left px-4 py-3.5 text-[var(--color-text-muted)] text-sm font-semibold">Lab</th>
              <th className="text-left px-4 py-3.5 text-[var(--color-text-muted)] text-sm font-semibold">Objective</th>
              <th className="text-left px-4 py-3.5 text-[var(--color-text-muted)] text-sm font-semibold">PDF</th>
              <th className="text-left px-4 py-3.5 text-[var(--color-text-muted)] text-sm font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-[var(--color-text-muted)]">Loading labs…</td></tr>
            ) : items.map((lab, i) => (
              <tr key={lab.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-bg)] transition-colors">
                <td className="px-4 py-4 font-medium text-[var(--color-text-primary)]">
                  <span className="font-mono text-xs text-[var(--color-accent)] mr-2">#{String(i + 1).padStart(2, '0')}</span>
                  {lab.title}
                </td>
                <td className="px-4 py-4 text-[var(--color-text-muted)] max-w-xs truncate">{lab.objective}</td>
                <td className="px-4 py-4">
                  {lab.pdf_url
                    ? <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Uploaded</span>
                    : <span className="text-xs text-[var(--color-text-muted)]">—</span>}
                </td>
                <td className="px-4 py-4">
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(lab)} className="text-[var(--color-accent)] border border-[var(--color-border)] hover:border-[var(--color-accent)] rounded-lg text-sm font-medium min-h-[40px] px-3">Edit</button>
                    <button onClick={() => setDeleteTarget(lab)} className="text-red-500 border border-[var(--color-border)] hover:border-red-300 rounded-lg text-sm font-medium min-h-[40px] px-3">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ── Create / Edit modal ─────────────────────────────────────────── */}
      <AdminModal open={showModal} onClose={closeModal} title={editingId ? 'Edit Lab' : 'Add New Lab'} maxWidthClass="max-w-2xl">
        <div className="grid grid-cols-1 gap-5 max-h-[80vh] overflow-y-auto pr-1">

          {formErrors.length > 0 && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 space-y-0.5">
              {formErrors.map((e, i) => <div key={i}>{e}</div>)}
            </div>
          )}

          {/* Title */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[var(--color-text-muted)]">Title <span className="text-red-500">*</span></label>
            <input
              className={inputClass}
              placeholder="e.g. Network Reconnaissance with Nmap"
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
            />
          </div>

          {/* Objective / Summary */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[var(--color-text-muted)]">Objective / Summary <span className="text-red-500">*</span></label>
            <p className="text-xs text-[var(--color-text-muted)]">Shown as the one-line summary on the lab card and detail page.</p>
            <textarea
              className={inputClass}
              placeholder="What is this lab about and what does it demonstrate?"
              rows={3}
              value={form.objective}
              onChange={e => setForm({ ...form, objective: e.target.value })}
            />
          </div>

          {/* Cover Image */}
          <AdminMediaManager
            title="Cover Image"
            hint="Thumbnail shown on the lab card."
            items={coverImage ? [coverImage] : []}
            onChange={items => setCoverImage(items[0] ?? null)}
            onUploadFile={uploadCoverImage}
            onItemsRemoved={handleRemovedMedia}
            inputId="lab-cover-upload"
            maxItems={1}
          />

          {/* Lab Report PDF */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[var(--color-text-muted)]">Lab Report (PDF)</label>
            <p className="text-xs text-[var(--color-text-muted)]">Embedded in-browser and available for download on the detail page.</p>

            {form.pdf_url ? (
              <div className="flex items-center gap-3 p-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)]">
                <svg className="w-5 h-5 text-[var(--color-accent)] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <a
                  href={form.pdf_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-[var(--color-accent)] hover:underline truncate flex-1"
                >
                  View uploaded PDF
                </a>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, pdf_url: '' })}
                  className="text-red-500 hover:text-red-600 text-xs font-medium shrink-0"
                >
                  Remove
                </button>
              </div>
            ) : (
              <label className={`flex items-center gap-3 p-3 rounded-lg border border-dashed border-[var(--color-border)] cursor-pointer hover:border-[var(--color-accent)] transition-colors ${pdfUploading ? 'opacity-60 pointer-events-none' : ''}`}>
                <svg className="w-5 h-5 text-[var(--color-text-muted)] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                <span className="text-sm text-[var(--color-text-muted)]">
                  {pdfUploading ? 'Uploading…' : 'Click to upload PDF (max 20 MB)'}
                </span>
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  disabled={pdfUploading}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setPdfUploading(true);
                    try {
                      const url = await uploadAdminPdf(file);
                      setForm(prev => ({ ...prev, pdf_url: url }));
                      toast.success('PDF uploaded.');
                    } catch (err) {
                      toast.error(err instanceof Error ? err.message : 'PDF upload failed.');
                    } finally {
                      setPdfUploading(false);
                      e.target.value = '';
                    }
                  }}
                />
              </label>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              onClick={() => void handleSave()}
              disabled={saving}
              className="bg-[var(--color-accent)] text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-[var(--color-accent-hover)] transition-colors min-h-[44px] disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
            <button
              onClick={closeModal}
              className="border border-[var(--color-border)] px-5 py-2.5 rounded-lg text-sm font-medium text-[var(--color-text-body)] hover:border-[var(--color-accent)] transition-colors min-h-[44px]"
            >
              Cancel
            </button>
          </div>
        </div>
      </AdminModal>

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Lab"
        message={deleteTarget ? `Are you sure you want to delete "${deleteTarget.title}"? This cannot be undone.` : ''}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
        isProcessing={deleting}
      />
    </AdminLayout>
  );
};

export default AdminLabs;
