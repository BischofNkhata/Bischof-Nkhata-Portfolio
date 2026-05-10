import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import AdminModal from '../../components/AdminModal';
import AdminConfirmDialog from '../../components/AdminConfirmDialog';
import AdminStatCard from '../../components/AdminStatCard';
import AdminMediaManager from '../../components/AdminMediaManager';
import ProjectFormField from '../../components/ProjectFormField';
import { ContentImage, Project, ProjectMediaItem, ProjectMediaSection, ProjectSectionMedia } from '../../types';
import CategoryBadge from '../../components/CategoryBadge';
import { toast } from 'react-hot-toast';
import {
  validateTitle,
  validateOverview,
  validateGoals,
  validateDetailedSection,
  validateReflection,
  validateProjectForm,
  validateRequired,
  FieldHints,
} from '../../utils/projectFormValidation';
import { cleanupUploadedImages, createProject, deleteProject, fetchProjects, ProjectUpsertInput, updateProject, uploadAdminImage } from '../../utils/api';

type FormState = Omit<Project, 'id'> & { id?: string };

const createFormState = (project?: Project): FormState => ({
  id: project?.id,
  title: project?.title ?? '',
  category: project?.category ?? 'Development',
  problem: project?.problem ?? '',
  solution: project?.solution ?? '',
  lessons: project?.lessons ?? '',
  hero_outcome: project?.hero_outcome ?? '',
  quick_snapshot: project?.quick_snapshot ?? '',
  overview: project?.overview ?? '',
  goals: project?.goals ?? '',
  planning: project?.planning ?? '',
  solution_design: project?.solution_design ?? '',
  implementation: project?.implementation ?? '',
  challenges: project?.challenges ?? '',
  results: project?.results ?? '',
  reflection: project?.reflection ?? '',
  status: project?.status ?? 'live',
  duration: project?.duration ?? '',
  start_date: project?.start_date ?? '',
  end_date: project?.end_date ?? '',
  team_size: project?.team_size ?? '',
  my_role: project?.my_role ?? '',
  top_achievements: project?.top_achievements ?? '',
  github_url: project?.github_url ?? '',
  demo_url: project?.demo_url ?? '',
  image_url: project?.image_url ?? '',
  media: project?.media ?? [],
  technologies: project?.technologies ?? [],
  featured: project?.featured ?? false,
  sort_order: project?.sort_order ?? 0,
});

const emptyForm: FormState = {
  ...createFormState(),
};

const PROJECT_MEDIA_SECTIONS: Array<{ key: ProjectMediaSection; title: string; hint: string }> = [
  { key: 'hero', title: 'Hero Image', hint: 'Primary project cover image shown at the top of the case study.' },
  { key: 'planning', title: 'Planning & Research Images', hint: 'Requirement notes, process diagrams, or planning artifacts.' },
  { key: 'architecture', title: 'Architecture Images', hint: 'System design, flow diagrams, or service interaction visuals.' },
  { key: 'implementation', title: 'Implementation Images', hint: 'Build progress, key screens, and technical implementation highlights.' },
  { key: 'results', title: 'Results & Impact Images', hint: 'Dashboards, reports, and evidence of outcomes.' },
  { key: 'gallery', title: 'Additional Gallery Images', hint: 'Extra supporting visuals for deeper walkthroughs.' },
];

function createEmptySectionMedia(): ProjectSectionMedia {
  return {
    hero: [],
    planning: [],
    architecture: [],
    implementation: [],
    results: [],
    gallery: [],
  };
}

const flattenSectionMedia = (sectionMedia: ProjectSectionMedia): ProjectMediaItem[] => {
  return PROJECT_MEDIA_SECTIONS.flatMap((section) =>
    sectionMedia[section.key].map((item) => ({ ...item, section: section.key }))
  );
};

const projectToSectionMedia = (project: Project): ProjectSectionMedia => {
  const grouped = createEmptySectionMedia();
  const mediaItems = project.media ?? [];
  if (mediaItems.length === 0 && project.image_url) {
    grouped.hero.push({ src: project.image_url, section: 'hero' });
    return grouped;
  }

  mediaItems.forEach((item) => {
    const section = item.section ?? 'gallery';
    grouped[section].push({ ...item, section });
  });
  return grouped;
};

const AdminProjects: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [items, setItems] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState<FormState>(emptyForm);
    const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [sectionMedia, setSectionMedia] = useState<ProjectSectionMedia>(createEmptySectionMedia());
    const [formErrors, setFormErrors] = useState<string[]>([]);
    const [fieldValidations, setFieldValidations] = useState<Record<string, any>>({});
    const [techInput, setTechInput] = useState('');
    const sessionUploadedUrlsRef = useRef<Set<string>>(new Set());

  const cleanupUrls = async (urls: string[]) => {
    if (urls.length === 0) return;
    try {
      await cleanupUploadedImages(urls);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to cleanup unused uploads.');
    }
  };

  const clearSessionUploads = async () => {
    const urls = Array.from(sessionUploadedUrlsRef.current);
    sessionUploadedUrlsRef.current.clear();
    await cleanupUrls(urls);
  };

  const loadProjects = async () => {
    try {
      setLoading(true);
      const data = await fetchProjects();
      setItems(data);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load projects.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProjects();
  }, []);

     const openAdd = () => {
     setForm(createFormState());
     setSectionMedia(createEmptySectionMedia());
     setTechInput('');
     setEditingId(null);
     setFormErrors([]);
     setFieldValidations({});
     sessionUploadedUrlsRef.current.clear();
     setShowModal(true);
     };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('create') === '1') {
      openAdd();
      navigate('/admin/projects', { replace: true });
    }
  }, [location.search, navigate]);

    const openEdit = (project: Project) => {
    setForm(createFormState(project));
    setSectionMedia(projectToSectionMedia(project));
    setTechInput(project.technologies?.map(t => t.name).join(', ') || '');
    setEditingId(project.id);
    setFormErrors([]);
    sessionUploadedUrlsRef.current.clear();
    setShowModal(true);
    };

  const uploadProjectMedia = async (file: File, onProgress?: (percent: number) => void): Promise<ContentImage> => {
    const src = await uploadAdminImage(file, 'projects', (progress) => {
      onProgress?.(progress.percent);
    });
    sessionUploadedUrlsRef.current.add(src);
    return { src, caption: file.name };
  };

  const handleRemovedMedia = (removed: ContentImage[]) => {
    const orphanUrls = removed
      .map((item) => item.src)
      .filter((url) => sessionUploadedUrlsRef.current.has(url));
    orphanUrls.forEach((url) => sessionUploadedUrlsRef.current.delete(url));
    void cleanupUrls(orphanUrls);
  };

  const closeModal = () => {
    void clearSessionUploads();
    setShowModal(false);
  };

   const handleDelete = async () => {
     if (!deleteTarget) return;
     try {
       setDeleting(true);
       await deleteProject(deleteTarget.id);
       setItems((prev) => prev.filter((p) => p.id !== deleteTarget.id));
       toast.success('Project deleted.');
       setDeleteTarget(null);
     } catch (err) {
       toast.error(err instanceof Error ? err.message : 'Failed to delete project.');
     } finally {
       setDeleting(false);
     }
   };

   // Real-time field validation
   const updateFieldValidations = (updatedForm: FormState) => {
     setFieldValidations({
       title: validateTitle(updatedForm.title),
       problem: validateRequired(updatedForm.problem || '', 'Problem Statement'),
       solution: validateRequired(updatedForm.solution || '', 'Solution Statement'),
       lessons: validateRequired(updatedForm.lessons || '', 'Lessons Learned'),
       overview: validateOverview(updatedForm.overview || ''),
       goals: validateGoals(updatedForm.goals || ''),
       planning: validateDetailedSection(updatedForm.planning || '', 'Planning & Research'),
       solution_design: validateDetailedSection(updatedForm.solution_design || '', 'Solution Design'),
       implementation: validateDetailedSection(updatedForm.implementation || '', 'Implementation Process'),
       challenges: validateDetailedSection(updatedForm.challenges || '', 'Challenges & Solutions'),
       results: validateDetailedSection(updatedForm.results || '', 'Results & Impact'),
       reflection: validateReflection(updatedForm.reflection || ''),
       top_achievements: validateGoals(updatedForm.top_achievements || ''),
     });
   };

     const handleSave = async () => {
     // Validate all required fields
     const validationErrors = validateProjectForm(form);
     
     if (Object.keys(validationErrors).length > 0) {
       const errorMessages = Object.entries(validationErrors).map(([field, error]) => `${field}: ${error}`);
       setFormErrors(errorMessages);
       toast.error('Please fix the highlighted form issues.');
       return;
     }

     if (sectionMedia.hero.length === 0) {
       setFormErrors(['At least one hero image is required.']);
       toast.error('Please fix the highlighted form issues.');
       return;
     }

     setFormErrors([]);

     const technologies = techInput.split(',').map(t => t.trim()).filter(Boolean).map((name, index) => ({
       name,
       sort_order: index,
     }));

     const payload: ProjectUpsertInput = {
       title: form.title,
       category: form.category,
       problem: form.problem,
       solution: form.solution,
       lessons: form.lessons,
       hero_outcome: form.hero_outcome || undefined,
       quick_snapshot: form.quick_snapshot || undefined,
       overview: form.overview || undefined,
       goals: form.goals || undefined,
       planning: form.planning || undefined,
       solution_design: form.solution_design || undefined,
       implementation: form.implementation || undefined,
       challenges: form.challenges || undefined,
       results: form.results || undefined,
       reflection: form.reflection || undefined,
       status: form.status || undefined,
       duration: form.duration || undefined,
       start_date: form.start_date || undefined,
       end_date: form.end_date || undefined,
       team_size: form.team_size || undefined,
       my_role: form.my_role || undefined,
       top_achievements: form.top_achievements || undefined,
       github_url: form.github_url || '',
       demo_url: form.demo_url || '',
       featured: !!form.featured,
       sort_order: form.sort_order || 0,
       technologies,
       media: flattenSectionMedia(sectionMedia),
     };

     try {
       setSaving(true);
       if (editingId) {
         const updated = await updateProject(editingId, payload);
         setItems((prev) => prev.map((p) => (p.id === editingId ? updated : p)));
         toast.success('Project updated.');
       } else {
         const created = await createProject(payload);
         setItems((prev) => [created, ...prev]);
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

  const inputClass =
    'w-full border border-[var(--color-border)] rounded-lg px-3 py-2 bg-[var(--color-bg)] text-[var(--color-text-body)] placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] transition text-sm';

  const featuredCount = items.filter((project) => project.featured).length;

  return (
    <AdminLayout
      title="Manage Projects"
      subtitle="Review, add, and edit your project portfolio entries."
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
      {error ? (
        <div className="text-red-500 text-sm">{error}</div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-4xl">
        <AdminStatCard label="Total Projects" value={items.length} iconBadgeClass="bg-blue-500/15 text-blue-600 dark:text-blue-300" icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>} />
        <AdminStatCard label="Featured Projects" value={featuredCount} accentClass="text-[var(--color-accent)]" iconBadgeClass="bg-emerald-500/15 text-emerald-600 dark:text-emerald-300" icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>} />
      </div>

      <div className="glass-surface border border-[var(--color-border)] rounded-2xl overflow-x-auto">
        <table className="w-full text-[15px] min-w-[860px]">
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
            ) : items.map((project) => (
              <tr key={project.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-bg)] transition-colors">
                <td className="px-4 py-4">
                  <p className="font-medium text-[var(--color-text-primary)]">{project.title}</p>
                  <p className="text-sm text-[var(--color-text-muted)] line-clamp-1 mt-1">{project.problem}</p>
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

      <AdminModal open={showModal} onClose={closeModal} title={editingId ? 'Edit Project' : 'Add New Project'}>
        <div className="grid grid-cols-1 gap-4">
          {formErrors.length > 0 ? (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {formErrors.join(' ')}
            </div>
          ) : null}
           <details open className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
             <summary className="cursor-pointer font-syne font-semibold text-[var(--color-text-primary)]">Overview</summary>
             <div className="mt-4 grid grid-cols-1 gap-4">
               <ProjectFormField
                 label="Title"
                 hint={FieldHints.title}
                 type="text"
                 value={form.title}
                 onChange={(value) => {
                   setForm({ ...form, title: value });
                   updateFieldValidations({ ...form, title: value });
                 }}
                 placeholder="Project title (short sentence)"
                 validation={fieldValidations.title}
                 maxChars={100}
                 inputClass={inputClass}
               />
               <ProjectFormField
                 label="Problem Statement"
                 hint={FieldHints.problem}
                 value={form.problem}
                 onChange={(value) => {
                   setForm({ ...form, problem: value });
                   updateFieldValidations({ ...form, problem: value });
                 }}
                 placeholder="What was the core problem?"
                 validation={fieldValidations.problem}
                 rows={3}
                 inputClass={inputClass}
               />
               <ProjectFormField
                 label="Solution Statement"
                 hint={FieldHints.solution}
                 value={form.solution}
                 onChange={(value) => {
                   setForm({ ...form, solution: value });
                   updateFieldValidations({ ...form, solution: value });
                 }}
                 placeholder="How did you solve it?"
                 validation={fieldValidations.solution}
                 rows={3}
                 inputClass={inputClass}
               />
               <ProjectFormField
                 label="Lessons Learned"
                 hint={FieldHints.lessons}
                 value={form.lessons}
                 onChange={(value) => {
                   setForm({ ...form, lessons: value });
                   updateFieldValidations({ ...form, lessons: value });
                 }}
                 placeholder="What did you learn?"
                 validation={fieldValidations.lessons}
                 rows={3}
                 inputClass={inputClass}
               />
               <div className="space-y-1">
                 <label className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Technologies (comma-separated)</label>
                 <input className={inputClass} placeholder="e.g. React, Node.js, AWS" value={techInput} onChange={(e) => setTechInput(e.target.value)} />
               </div>
               <select className={inputClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Project['category'] })}>
                 <option>Development</option>
                 <option>Cybersecurity</option>
                 <option>Sys Admin</option>
               </select>
               <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-1">
                   <label className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Status</label>
                   <select className={inputClass} value={form.status || 'live'} onChange={(e) => setForm({ ...form, status: e.target.value as any })}>
                     <option value="live">Live</option>
                     <option value="archived">Archived</option>
                     <option value="development">Development</option>
                   </select>
                 </div>
                 <ProjectFormField
                   label="Duration"
                   hint={FieldHints.duration}
                   type="text"
                   value={form.duration || ''}
                   onChange={(value) => setForm({ ...form, duration: value })}
                   placeholder="e.g. 9 weeks"
                   inputClass={inputClass}
                 />
               </div>
               <div className="grid grid-cols-2 gap-4">
                 <ProjectFormField
                   label="Team Size"
                   hint={FieldHints.team_size}
                   type="text"
                   value={form.team_size || ''}
                   onChange={(value) => setForm({ ...form, team_size: value })}
                   placeholder="e.g. 5 people"
                   inputClass={inputClass}
                 />
                 <ProjectFormField
                   label="My Role"
                   hint={FieldHints.my_role}
                   type="text"
                   value={form.my_role || ''}
                   onChange={(value) => setForm({ ...form, my_role: value })}
                   placeholder="e.g. Lead Backend"
                   inputClass={inputClass}
                 />
               </div>
               <ProjectFormField
                 label="Top Achievements"
                 hint={FieldHints.top_achievements}
                 value={form.top_achievements || ''}
                 onChange={(value) => {
                   setForm({ ...form, top_achievements: value });
                   updateFieldValidations({ ...form, top_achievements: value });
                 }}
                 placeholder="* Won 3rd place&#10;* 40% trip reduction"
                 validation={fieldValidations.top_achievements}
                 rows={3}
                 inputClass={inputClass}
               />
               <ProjectFormField
                 label="Overview"
                 hint={FieldHints.overview}
                 value={form.overview || ''}
                 onChange={(value) => {
                   setForm({ ...form, overview: value });
                   updateFieldValidations({ ...form, overview: value });
                 }}
                 placeholder="Brief paragraph describing the project (2-4 sentences)"
                 validation={fieldValidations.overview}
                 rows={3}
                 maxChars={400}
                 inputClass={inputClass}
               />
               {PROJECT_MEDIA_SECTIONS.filter((section) => section.key === 'hero').map((section) => (
                 <AdminMediaManager
                   key={section.key}
                   title={section.title}
                   hint={section.hint}
                   items={sectionMedia[section.key]}
                   onChange={(items) => {
                     const typedItems = items.map((item) => ({ ...item, section: section.key })) as ProjectMediaItem[];
                     setSectionMedia((prev) => ({ ...prev, hero: typedItems.slice(0, 1) }));
                   }}
                   onUploadFile={uploadProjectMedia}
                   onItemsRemoved={handleRemovedMedia}
                   inputId={`project-media-upload-${section.key}`}
                   maxItems={1}
                 />
               ))}
               <ProjectFormField
                 label="Goals & Success Criteria"
                 hint={FieldHints.goals}
                 value={form.goals || ''}
                 onChange={(value) => {
                   setForm({ ...form, goals: value });
                   updateFieldValidations({ ...form, goals: value });
                 }}
                 placeholder="Use bullets: - Goal 1&#10;- Goal 2&#10;Or use: 1. Goal 1&#10;2. Goal 2"
                 validation={fieldValidations.goals}
                 rows={4}
                 inputClass={inputClass}
               />
             </div>
           </details>

           <details open className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
             <summary className="cursor-pointer font-syne font-semibold text-[var(--color-text-primary)]">Design</summary>
             <div className="mt-4 grid grid-cols-1 gap-4">
               <ProjectFormField
                 label="Planning & Research"
                 hint={FieldHints.planning}
                 value={form.planning || ''}
                 onChange={(value) => {
                   setForm({ ...form, planning: value });
                   updateFieldValidations({ ...form, planning: value });
                 }}
                 placeholder="Section Header&#10;Detailed paragraph describing your planning process..."
                 validation={fieldValidations.planning}
                 rows={6}
                 inputClass={inputClass}
               />
               {PROJECT_MEDIA_SECTIONS.filter((section) => section.key === 'planning').map((section) => (
                 <AdminMediaManager
                   key={section.key}
                   title={section.title}
                   hint={section.hint}
                   items={sectionMedia[section.key]}
                   onChange={(items) => {
                     const typedItems = items.map((item) => ({ ...item, section: section.key })) as ProjectMediaItem[];
                     setSectionMedia((prev) => ({ ...prev, [section.key]: typedItems }));
                   }}
                   onUploadFile={uploadProjectMedia}
                   onItemsRemoved={handleRemovedMedia}
                   inputId={`project-media-upload-${section.key}`}
                 />
               ))}
               <ProjectFormField
                 label="Solution Design"
                 hint={FieldHints.solutionDesign}
                 value={form.solution_design || ''}
                 onChange={(value) => {
                   setForm({ ...form, solution_design: value });
                   updateFieldValidations({ ...form, solution_design: value });
                 }}
                 placeholder="Design Section&#10;Detailed paragraph describing your solution design..."
                 validation={fieldValidations.solution_design}
                 rows={6}
                 inputClass={inputClass}
               />
               {PROJECT_MEDIA_SECTIONS.filter((section) => section.key === 'architecture').map((section) => (
                 <AdminMediaManager
                   key={section.key}
                   title={section.title}
                   hint={section.hint}
                   items={sectionMedia[section.key]}
                   onChange={(items) => {
                     const typedItems = items.map((item) => ({ ...item, section: section.key })) as ProjectMediaItem[];
                     setSectionMedia((prev) => ({ ...prev, [section.key]: typedItems }));
                   }}
                   onUploadFile={uploadProjectMedia}
                   onItemsRemoved={handleRemovedMedia}
                   inputId={`project-media-upload-${section.key}`}
                 />
               ))}
             </div>
           </details>

           <details open className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
             <summary className="cursor-pointer font-syne font-semibold text-[var(--color-text-primary)]">Build</summary>
             <div className="mt-4 grid grid-cols-1 gap-4">
               <ProjectFormField
                 label="Implementation Process"
                 hint={FieldHints.implementation}
                 value={form.implementation || ''}
                 onChange={(value) => {
                   setForm({ ...form, implementation: value });
                   updateFieldValidations({ ...form, implementation: value });
                 }}
                 placeholder="Implementation Header&#10;Detailed paragraph describing your implementation process..."
                 validation={fieldValidations.implementation}
                 rows={6}
                 inputClass={inputClass}
               />
               {PROJECT_MEDIA_SECTIONS.filter((section) => section.key === 'implementation').map((section) => (
                 <AdminMediaManager
                   key={section.key}
                   title={section.title}
                   hint={section.hint}
                   items={sectionMedia[section.key]}
                   onChange={(items) => {
                     const typedItems = items.map((item) => ({ ...item, section: section.key })) as ProjectMediaItem[];
                     setSectionMedia((prev) => ({ ...prev, [section.key]: typedItems }));
                   }}
                   onUploadFile={uploadProjectMedia}
                   onItemsRemoved={handleRemovedMedia}
                   inputId={`project-media-upload-${section.key}`}
                 />
               ))}
             </div>
           </details>

           <details open className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
             <summary className="cursor-pointer font-syne font-semibold text-[var(--color-text-primary)]">Impact</summary>
             <div className="mt-4 grid grid-cols-1 gap-4">
               <ProjectFormField
                 label="Challenges & Solutions"
                 hint={FieldHints.challenges}
                 value={form.challenges || ''}
                 onChange={(value) => {
                   setForm({ ...form, challenges: value });
                   updateFieldValidations({ ...form, challenges: value });
                 }}
                 placeholder="Challenge Section&#10;Detailed paragraph describing challenges faced and how you solved them..."
                 validation={fieldValidations.challenges}
                 rows={6}
                 inputClass={inputClass}
               />
               <ProjectFormField
                 label="Results & Impact"
                 hint={FieldHints.results}
                 value={form.results || ''}
                 onChange={(value) => {
                   setForm({ ...form, results: value });
                   updateFieldValidations({ ...form, results: value });
                 }}
                 placeholder="Results Section&#10;Detailed paragraph describing the results and impact of your project..."
                 validation={fieldValidations.results}
                 rows={6}
                 inputClass={inputClass}
               />
               {PROJECT_MEDIA_SECTIONS.filter((section) => section.key === 'results').map((section) => (
                 <AdminMediaManager
                   key={section.key}
                   title={section.title}
                   hint={section.hint}
                   items={sectionMedia[section.key]}
                   onChange={(items) => {
                     const typedItems = items.map((item) => ({ ...item, section: section.key })) as ProjectMediaItem[];
                     setSectionMedia((prev) => ({ ...prev, [section.key]: typedItems }));
                   }}
                   onUploadFile={uploadProjectMedia}
                   onItemsRemoved={handleRemovedMedia}
                   inputId={`project-media-upload-${section.key}`}
                 />
               ))}
               <ProjectFormField
                 label="Reflection"
                 hint={FieldHints.reflection}
                 value={form.reflection || ''}
                 onChange={(value) => {
                   setForm({ ...form, reflection: value });
                   updateFieldValidations({ ...form, reflection: value });
                 }}
                 placeholder="A brief personal reflection on your project experience"
                 validation={fieldValidations.reflection}
                 rows={3}
                 maxChars={500}
                 inputClass={inputClass}
               />
               {PROJECT_MEDIA_SECTIONS.filter((section) => section.key === 'gallery').map((section) => (
                 <AdminMediaManager
                   key={section.key}
                   title={section.title}
                   hint={section.hint}
                   items={sectionMedia[section.key]}
                   onChange={(items) => {
                     const typedItems = items.map((item) => ({ ...item, section: section.key })) as ProjectMediaItem[];
                     setSectionMedia((prev) => ({ ...prev, [section.key]: typedItems }));
                   }}
                   onUploadFile={uploadProjectMedia}
                   onItemsRemoved={handleRemovedMedia}
                   inputId={`project-media-upload-${section.key}`}
                 />
               ))}
             </div>
           </details>

          <details open className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
            <summary className="cursor-pointer font-syne font-semibold text-[var(--color-text-primary)]">Publishing</summary>
            <div className="mt-4 grid grid-cols-1 gap-4">
              <input className={inputClass} placeholder="GitHub URL (optional)" value={form.github_url || ''} onChange={(e) => setForm({ ...form, github_url: e.target.value })} />
              <input className={inputClass} placeholder="Demo URL (optional)" value={form.demo_url || ''} onChange={(e) => setForm({ ...form, demo_url: e.target.value })} />
              <label className="flex items-center gap-2 text-sm text-[var(--color-text-body)]">
                <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="rounded" />
                Featured project
              </label>
            </div>
          </details>
          <div className="flex gap-3 pt-2">
            <button onClick={() => void handleSave()} disabled={saving} className="bg-[var(--color-accent)] text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-[var(--color-accent-hover)] transition-colors min-h-[44px] disabled:opacity-60">{saving ? 'Saving...' : 'Save'}</button>
            <button onClick={closeModal} className="border border-[var(--color-border)] px-5 py-2.5 rounded-lg text-sm font-medium text-[var(--color-text-body)] hover:border-[var(--color-accent)] transition-colors min-h-[44px]">Cancel</button>
          </div>
        </div>
      </AdminModal>
      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Project"
        message={deleteTarget ? `Are you sure you want to delete \"${deleteTarget.title}\"? This action cannot be undone.` : ''}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
        isProcessing={deleting}
      />
    </AdminLayout>
  );
};

export default AdminProjects;
