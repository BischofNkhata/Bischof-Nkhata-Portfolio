import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import AdminModal from '../../components/AdminModal';
import AdminConfirmDialog from '../../components/AdminConfirmDialog';
import AdminStatCard from '../../components/AdminStatCard';
import AdminMediaManager from '../../components/AdminMediaManager';
import { ContentImage, Project, ProjectMediaItem } from '../../types';
import CategoryBadge from '../../components/CategoryBadge';
import { toast } from 'react-hot-toast';
import { cleanupUploadedImages, createProject, deleteProject, fetchProjects, ProjectUpsertInput, updateProject, uploadAdminImage } from '../../utils/api';

// Minimal form shape — only the fields the public detail page actually shows
interface ProjectFormState {
  id?: string;
  title: string;
  category: Project['category'];
  problem: string;   // shown as "About this project" on the detail page
  demo_url: string;
  featured: boolean;
  sort_order: number;
}

const emptyForm = (): ProjectFormState => ({
  title: '',
  category: 'Development',
  problem: '',
  demo_url: '',
  featured: false,
  sort_order: 0,
});

const projectToForm = (p: Project): ProjectFormState => ({
  id: p.id,
  title: p.title,
  category: p.category,
  problem: p.problem,
  demo_url: p.demo_url ?? '',
  featured: p.featured ?? false,
  sort_order: p.sort_order ?? 0,
});

const AdminProjects: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [items, setItems] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProjectFormState>(emptyForm());
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [screenshots, setScreenshots] = useState<ContentImage[]>([]);
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const sessionUploadedUrlsRef = useRef<Set<string>>(new Set());

  // ── helpers ──────────────────────────────────────────────────────────────

  const cleanupUrls = async (urls: string[]) => {
    if (urls.length === 0) return;
    try { await cleanupUploadedImages(urls); } catch { /* silent */ }
  };

  const clearSessionUploads = async () => {
    const urls = Array.from(sessionUploadedUrlsRef.current);
    sessionUploadedUrlsRef.current.clear();
    await cleanupUrls(urls);
  };

  const uploadProjectImage = async (file: File, onProgress?: (pct: number) => void): Promise<ContentImage> => {
    const src = await uploadAdminImage(file, 'projects', (p) => onProgress?.(p.percent));
    sessionUploadedUrlsRef.current.add(src);
    return { src, caption: file.name };
  };

  const handleRemovedMedia = (removed: ContentImage[]) => {
    const orphans = removed.map(i => i.src).filter(u => sessionUploadedUrlsRef.current.has(u));
    orphans.forEach(u => sessionUploadedUrlsRef.current.delete(u));
    void cleanupUrls(orphans);
  };

  // ── load ─────────────────────────────────────────────────────────────────

  const loadProjects = async () => {
    try {
      setLoading(true);
      setItems(await fetchProjects());
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load projects.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadProjects(); }, []);

  // ── open / close modal ───────────────────────────────────────────────────

  const openAdd = () => {
    setForm(emptyForm());
    setScreenshots([]);
    setEditingId(null);
    setFormErrors([]);
    sessionUploadedUrlsRef.current.clear();
    setShowModal(true);
  };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('create') === '1') { openAdd(); navigate('/admin/projects', { replace: true }); }
  }, [location.search, navigate]);

  const openEdit = (project: Project) => {
    setForm(projectToForm(project));
    // Flatten all existing media into one screenshots list
    const imgs: ContentImage[] = (project.media ?? []).map(m => ({ src: m.src, caption: m.caption }));
    if (imgs.length === 0 && project.image_url) imgs.push({ src: project.image_url });
    setScreenshots(imgs);
    setEditingId(project.id);
    setFormErrors([]);
    sessionUploadedUrlsRef.current.clear();
    setShowModal(true);
  };

  const closeModal = () => { void clearSessionUploads(); setShowModal(false); };

  // ── delete ───────────────────────────────────────────────────────────────

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await deleteProject(deleteTarget.id);
      setItems(prev => prev.filter(p => p.id !== deleteTarget.id));
      toast.success('Project deleted.');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete project.');
    } finally {
      setDeleting(false);
    }
  };

  // ── save ─────────────────────────────────────────────────────────────────

  const handleSave = async () => {
    const errors: string[] = [];
    if (!form.title.trim())   errors.push('Title is required.');
    if (!form.problem.trim()) errors.push('Summary is required.');
    if (errors.length) { setFormErrors(errors); toast.error('Please fix the form errors.'); return; }
    setFormErrors([]);

    // Map screenshots → media array with section = 'gallery'
    const media: ProjectMediaItem[] = screenshots.map((img, i) => ({
      src: img.src,
      caption: img.caption,
      section: 'gallery',
      sort_order: i,
    }));

    const payload: ProjectUpsertInput = {
      title: form.title.trim(),
      category: form.category,
      problem: form.problem.trim(),
      solution: '',          // not collected, kept blank for API compat
      lessons: '',           // not collected, kept blank for API compat
      demo_url: form.demo_url.trim() || '',
      github_url: '',        // not collected, kept blank for API compat
      featured: form.featured,
      sort_order: form.sort_order,
      technologies: [],
      media,
    };

    try {
      setSaving(true);
      if (editingId) {
        const updated = await updateProject(editingId, payload);
        setItems(prev => prev.map(p => p.id === editingId ? updated : p));
        toast.success('Project updated.');
      } else {
        const created = await createProject(payload);
        setItems(prev => [created, ...prev]);
        toast.success('Project created.');
      }
      sessionUploadedUrlsRef.current.clear();
      setShowModal(false);
      navigate('/admin/projects');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  };

  // ── styles ────────────────────────────────────────────────────────────────

  const inputClass = 'w-full border border-[var(--color-border)] rounded-lg px-3 py-2 bg-[var(--color-bg)] text-[var(--color-text-body)] placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] transition text-sm';
  const featuredCount = items.filter(p => p.featured).length;

  // ── render ────────────────────────────────────────────────────────────────

  return (
    <AdminLayout
      title="Manage Projects"
      subtitle="Add, edit and remove portfolio projects."
      actions={(
        <button onClick={openAdd} className="inline-flex items-center gap-2 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors min-h-[44px] shadow-sm">
          <span className="h-5 w-5 rounded-full bg-white/20 inline-flex items-center justify-center">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </span>
          Add Project
        </button>
      )}
    >
      {error ? <div className="text-red-500 text-sm">{error}</div> : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-4xl">
        <AdminStatCard label="Total Projects" value={items.length} iconBadgeClass="bg-blue-500/15 text-blue-600 dark:text-blue-300" icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>} />
        <AdminStatCard label="Featured" value={featuredCount} iconBadgeClass="bg-emerald-500/15 text-emerald-600 dark:text-emerald-300" icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>} />
      </div>

      <div className="glass-surface border border-[var(--color-border)] rounded-2xl overflow-x-auto">
        <table className="w-full text-[15px] min-w-[640px]">
          <thead>
            <tr className="border-b border-[var(--color-border)]">
              <th className="text-left px-4 py-3.5 text-[var(--color-text-muted)] text-sm font-semibold">Title</th>
              <th className="text-left px-4 py-3.5 text-[var(--color-text-muted)] text-sm font-semibold">Category</th>
              <th className="text-left px-4 py-3.5 text-[var(--color-text-muted)] text-sm font-semibold">Featured</th>
              <th className="text-left px-4 py-3.5 text-[var(--color-text-muted)] text-sm font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-[var(--color-text-muted)]">Loading projects...</td></tr>
            ) : items.map(project => (
              <tr key={project.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-bg)] transition-colors">
                <td className="px-4 py-4">
                  <p className="font-medium text-[var(--color-text-primary)]">{project.title}</p>
                  <p className="text-sm text-[var(--color-text-muted)] line-clamp-1 mt-0.5">{project.problem}</p>
                </td>
                <td className="px-4 py-4"><CategoryBadge category={project.category} size="sm" /></td>
                <td className="px-4 py-4 text-[var(--color-text-muted)]">{project.featured ? 'Yes' : 'No'}</td>
                <td className="px-4 py-4">
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(project)} className="text-[var(--color-accent)] border border-[var(--color-border)] hover:border-[var(--color-accent)] rounded-lg text-sm font-medium min-h-[40px] px-3">Edit</button>
                    <button onClick={() => setDeleteTarget(project)} className="text-red-500 border border-[var(--color-border)] hover:border-red-300 rounded-lg text-sm font-medium min-h-[40px] px-3">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ── Create / Edit modal ─────────────────────────────────────────── */}
      <AdminModal open={showModal} onClose={closeModal} title={editingId ? 'Edit Project' : 'Add New Project'}>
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
              placeholder="e.g. Active Directory Home Lab"
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
            />
          </div>

          {/* Summary */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[var(--color-text-muted)]">Summary <span className="text-red-500">*</span></label>
            <p className="text-xs text-[var(--color-text-muted)]">Shown as "About this project" on the detail page.</p>
            <textarea
              className={inputClass}
              placeholder="Brief description of what the project is and why you built it."
              rows={4}
              value={form.problem}
              onChange={e => setForm({ ...form, problem: e.target.value })}
            />
          </div>

          {/* Category */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[var(--color-text-muted)]">Category</label>
            <select
              className={inputClass}
              value={form.category}
              onChange={e => setForm({ ...form, category: e.target.value as Project['category'] })}
            >
              <option value="Development">Development</option>
              <option value="Cybersecurity">Cybersecurity</option>
            </select>
          </div>

          {/* Screenshots */}
          <AdminMediaManager
            title="Screenshots"
            hint="All project screenshots shown in the gallery on the detail page."
            items={screenshots}
            onChange={setScreenshots}
            onUploadFile={uploadProjectImage}
            onItemsRemoved={handleRemovedMedia}
            inputId="project-screenshots-upload"
          />

          {/* Live Project URL */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[var(--color-text-muted)]">Live Project URL</label>
            <input
              className={inputClass}
              placeholder="https://..."
              value={form.demo_url}
              onChange={e => setForm({ ...form, demo_url: e.target.value })}
            />
          </div>

          {/* Featured */}
          <label className="flex items-center gap-2 text-sm text-[var(--color-text-body)] cursor-pointer">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={e => setForm({ ...form, featured: e.target.checked })}
              className="rounded"
            />
            Show as a featured project on the home page
          </label>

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
        title="Delete Project"
        message={deleteTarget ? `Are you sure you want to delete "${deleteTarget.title}"? This cannot be undone.` : ''}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
        isProcessing={deleting}
      />
    </AdminLayout>
  );
};

export default AdminProjects;
