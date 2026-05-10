import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import AdminModal from '../../components/AdminModal';
import AdminConfirmDialog from '../../components/AdminConfirmDialog';
import AdminStatCard from '../../components/AdminStatCard';
import { ContentImage, Lab } from '../../types';
import { toast } from 'react-hot-toast';
import { validateRequiredText } from '../../utils/adminFormValidation';
import { cleanupUploadedImages, createLab, deleteLab, fetchLabs, LabUpsertInput, updateLab, uploadAdminImage } from '../../utils/api';
import AdminMediaManager from '../../components/AdminMediaManager';

interface FormStep {
  description: string;
  command_used?: string;
  explanation?: string;
  image?: ContentImage | null;
}

type FormState = Omit<Lab, 'id' | 'steps'> & {
  id?: string;
  steps: FormStep[];
};

const emptyForm: FormState = {
  title: '',
  objective: '',
  tools: [],
  steps: [],
  results: '',
  discussion: '',
  conclusion: '',
  outcome: '',
  sort_order: 0,
};

const AdminLabs: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
      const [items, setItems] = useState<Lab[]>([]);
      const [loading, setLoading] = useState(true);
      const [error, setError] = useState('');
      const [showModal, setShowModal] = useState(false);
      const [saving, setSaving] = useState(false);
      const [editingId, setEditingId] = useState<string | null>(null);
      const [form, setForm] = useState<FormState>(emptyForm);
      const [deleteTarget, setDeleteTarget] = useState<Lab | null>(null);
      const [deleting, setDeleting] = useState(false);
      const [toolsInput, setToolsInput] = useState('');
      const [formErrors, setFormErrors] = useState<string[]>([]);
      const [heroImage, setHeroImage] = useState<ContentImage | null>(null);
      const sessionHeroUploadsRef = React.useRef<Set<string>>(new Set());
      const sessionStepUploadsRef = React.useRef<Set<string>>(new Set());

  const cleanupUrls = async (urls: string[]) => {
    if (urls.length === 0) return;
    try {
      await cleanupUploadedImages(urls);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to cleanup unused uploads.');
    }
  };

  const clearSessionUploads = async () => {
    const heroUrls = heroImage && sessionHeroUploadsRef.current.has(heroImage.src) ? [heroImage.src] : [];
    const stepUrls = Array.from(sessionStepUploadsRef.current);
    sessionHeroUploadsRef.current.clear();
    sessionStepUploadsRef.current.clear();
    await cleanupUrls([...heroUrls, ...stepUrls]);
  };

  const loadLabs = async () => {
    try {
      setLoading(true);
      const data = await fetchLabs();
      setItems(data);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load labs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadLabs();
  }, []);

       const openAdd = () => {
     setForm(emptyForm);
     setToolsInput('');
     setHeroImage(null);
     setEditingId(null);
     setFormErrors([]);
     sessionHeroUploadsRef.current.clear();
     sessionStepUploadsRef.current.clear();
     setShowModal(true);
      };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('create') === '1') {
      openAdd();
      navigate('/admin/labs', { replace: true });
    }
  }, [location.search, navigate]);

       const openEdit = (lab: Lab) => {
     const formSteps: FormStep[] = lab.steps.map((step, i) => ({
       description: step.description,
       command_used: step.command_used,
       explanation: step.explanation,
       image: lab.stepMedia?.[i] || null,
     }));
     setForm({
       ...lab,
       steps: formSteps,
     });
     setToolsInput(lab.tools.map((tool) => tool.name).join(', '));
     setHeroImage(lab.media?.[0] || null);
     setEditingId(lab.id);
     setFormErrors([]);
     sessionHeroUploadsRef.current.clear();
     sessionStepUploadsRef.current.clear();
     setShowModal(true);
      };

  const closeModal = () => {
    void clearSessionUploads();
    setShowModal(false);
  };

  const uploadLabHeroImage = async (file: File, onProgress?: (percent: number) => void): Promise<ContentImage> => {
    const src = await uploadAdminImage(file, 'labs', (progress) => {
      onProgress?.(progress.percent);
    });
    sessionHeroUploadsRef.current.add(src);
    return { src, caption: file.name };
  };

  const uploadLabStepImage = async (file: File, onProgress?: (percent: number) => void): Promise<ContentImage> => {
    const src = await uploadAdminImage(file, 'lab-steps', (progress) => {
      onProgress?.(progress.percent);
    });
    sessionStepUploadsRef.current.add(src);
    return { src, caption: file.name };
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await deleteLab(deleteTarget.id);
      setItems((prev) => prev.filter((l) => l.id !== deleteTarget.id));
      toast.success('Lab deleted.');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete lab.');
    } finally {
      setDeleting(false);
    }
  };

   const handleSave = async () => {
     const tools = toolsInput.split(',').map((t) => t.trim()).filter(Boolean);
     const validationErrors = [
       validateRequiredText('Title', form.title),
       validateRequiredText('Objective', form.objective),
       validateRequiredText('Results', form.results || ''),
       validateRequiredText('Discussion', form.discussion || ''),
       validateRequiredText('Conclusion', form.conclusion || ''),
     ].filter((msg): msg is string => Boolean(msg));

     if (tools.length === 0) {
       validationErrors.push('At least one tool is required.');
     }

     if (form.steps.length === 0) {
       validationErrors.push('At least one step is required.');
     }

     form.steps.forEach((step, i) => {
       if (!step.description.trim()) {
         validationErrors.push(`Step ${i + 1} description is required.`);
       }
     });

     if (validationErrors.length > 0) {
       setFormErrors(validationErrors);
       toast.error('Please fix the highlighted form issues.');
       return;
     }

     setFormErrors([]);

     const payload: LabUpsertInput = {
       title: form.title,
       objective: form.objective,
       results: form.results || '',
       discussion: form.discussion || '',
       conclusion: form.conclusion || '',
       outcome: form.outcome || '',
       sort_order: form.sort_order,
       tools,
       steps: form.steps,
       media: heroImage ? [heroImage] : [],
       stepMedia: form.steps.map(step => step.image).filter(Boolean) as ContentImage[],
     };

     try {
       setSaving(true);
       if (editingId) {
         const updated = await updateLab(editingId, payload);
         setItems((prev) => prev.map((l) => (l.id === editingId ? updated : l)));
         toast.success('Lab updated.');
       } else {
         const created = await createLab(payload);
        setItems((prev) => [created, ...prev]);
         toast.success('Lab created.');
       }
       sessionHeroUploadsRef.current.clear();
       sessionStepUploadsRef.current.clear();
       setShowModal(false);
       navigate('/admin/labs');
     } catch (err) {
       toast.error(err instanceof Error ? err.message : 'Failed to save lab.');
     } finally {
       setSaving(false);
     }
   };

  const inputClass = 'w-full border border-[var(--color-border)] rounded-lg px-3 py-2 bg-[var(--color-bg)] text-[var(--color-text-body)] placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] transition text-sm';
  const totalSteps = items.reduce((sum, lab) => sum + lab.steps.length, 0);
  const totalTools = items.reduce((sum, lab) => sum + lab.tools.length, 0);

  return (
    <AdminLayout
      title="Manage Labs"
      subtitle="Maintain hands-on lab entries, tools, and command references."
      actions={(
        <button onClick={openAdd} className="inline-flex items-center gap-2 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors min-h-[44px] shadow-sm">
          <span className="h-5 w-5 rounded-full bg-white/20 inline-flex items-center justify-center">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          </span>
          Add Lab
        </button>
      )}
    >
      {error ? <div className="text-red-500 text-sm">{error}</div> : null}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl">
        <AdminStatCard label="Total Labs" value={items.length} iconBadgeClass="bg-violet-500/15 text-violet-600 dark:text-violet-300" icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>} />
        <AdminStatCard label="Total Steps" value={totalSteps} iconBadgeClass="bg-blue-500/15 text-blue-600 dark:text-blue-300" icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h2m8-14h2a2 2 0 012 2v10a2 2 0 01-2 2h-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-4 0v14" /></svg>} />
        <AdminStatCard label="Tool Entries" value={totalTools} iconBadgeClass="bg-emerald-500/15 text-emerald-600 dark:text-emerald-300" icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6l4 2m6-2a10 10 0 11-20 0 10 10 0 0120 0z" /></svg>} />
      </div>

      <div className="glass-surface border border-[var(--color-border)] rounded-2xl overflow-x-auto">
        <table className="w-full text-[15px] min-w-[900px]">
          <thead>
            <tr className="border-b border-[var(--color-border)]">
              <th className="text-left px-4 py-3.5 text-[var(--color-text-muted)] text-sm font-semibold">Lab</th>
              <th className="text-left px-4 py-3.5 text-[var(--color-text-muted)] text-sm font-semibold">Objective</th>
              <th className="text-left px-4 py-3.5 text-[var(--color-text-muted)] text-sm font-semibold">Steps</th>
              <th className="text-left px-4 py-3.5 text-[var(--color-text-muted)] text-sm font-semibold">Tools</th>
              <th className="text-left px-4 py-3.5 text-[var(--color-text-muted)] text-sm font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-[var(--color-text-muted)]">Loading labs...</td></tr>
            ) : items.map((lab, i) => (
              <tr key={lab.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-bg)] transition-colors">
                <td className="px-4 py-4 font-medium text-[var(--color-text-primary)]"><span className="font-mono text-sm text-[var(--color-accent)] mr-2">#{String(i + 1).padStart(2, '0')}</span>{lab.title}</td>
                <td className="px-4 py-4 text-[var(--color-text-muted)] max-w-xs truncate">{lab.objective}</td>
                <td className="px-4 py-4 text-[var(--color-text-muted)]">{lab.steps.length}</td>
                <td className="px-4 py-4 text-[var(--color-text-muted)]">{lab.tools.length}</td>
                <td className="px-4 py-4"><div className="flex gap-2"><button onClick={() => openEdit(lab)} className="text-[var(--color-accent)] border border-[var(--color-border)] hover:border-[var(--color-accent)] rounded-lg text-sm font-medium min-h-[40px] px-3">Edit</button><button onClick={() => setDeleteTarget(lab)} className="text-red-500 border border-[var(--color-border)] hover:border-red-300 rounded-lg text-sm font-medium min-h-[40px] px-3">Delete</button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

       <AdminModal open={showModal} onClose={closeModal} title={editingId ? 'Edit Lab' : 'Add New Lab'} maxWidthClass="max-w-4xl">
         <div className="grid grid-cols-1 gap-6 max-h-[80vh] overflow-y-auto pr-2">
           {formErrors.length > 0 ? (
             <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
               {formErrors.map((err, i) => <div key={i}>{err}</div>)}
             </div>
           ) : null}

           {/* Title */}
           <div>
             <label className="block text-xs text-[var(--color-text-muted)] mb-1 font-semibold">Title</label>
             <input className={inputClass} placeholder="Lab title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
           </div>

           {/* Objectives */}
           <div>
             <label className="block text-xs text-[var(--color-text-muted)] mb-1 font-semibold">Objectives</label>
             <textarea className={inputClass} placeholder="What are the objectives of this lab?" rows={2} value={form.objective} onChange={(e) => setForm({ ...form, objective: e.target.value })} />
           </div>

           {/* Outcome */}
           <div>
             <label className="block text-xs text-[var(--color-text-muted)] mb-1 font-semibold">Outcome</label>
             <textarea className={inputClass} placeholder="What is the expected outcome?" rows={2} value={form.outcome} onChange={(e) => setForm({ ...form, outcome: e.target.value })} />
           </div>

           {/* Materials / Tools */}
           <div>
             <label className="block text-xs text-[var(--color-text-muted)] mb-1 font-semibold">Materials / Tools (comma-separated)</label>
             <input className={inputClass} placeholder="e.g. Kali Linux, Nmap, Wireshark" value={toolsInput} onChange={(e) => setToolsInput(e.target.value)} />
           </div>

           {/* Hero Image */}
           <AdminMediaManager
             title="Hero Image"
             hint="Primary lab cover image"
             items={heroImage ? [heroImage] : []}
             onChange={(items) => setHeroImage(items[0] || null)}
             onUploadFile={uploadLabHeroImage}
             onItemsRemoved={(removed) => {
               const urls = removed.map((item) => item.src).filter((url) => sessionHeroUploadsRef.current.has(url));
               urls.forEach((url) => sessionHeroUploadsRef.current.delete(url));
               void cleanupUrls(urls);
             }}
             inputId="hero-upload"
             maxItems={1}
           />

           {/* Procedure / Steps */}
           <div>
             <label className="block text-xs text-[var(--color-text-muted)] mb-2 font-semibold">Procedure / Steps</label>
             <div className="space-y-3 mb-3">
               {form.steps.map((step, idx) => (
                 <div key={idx} className="border border-[var(--color-border)] rounded-lg p-3 bg-[var(--color-surface)]">
                   <div className="flex justify-between items-center mb-2">
                     <p className="font-mono text-sm font-semibold text-[var(--color-accent)]">Step {idx + 1}</p>
                     <button
                       type="button"
                       onClick={() => setForm({ ...form, steps: form.steps.filter((_, i) => i !== idx) })}
                       className="text-red-500 hover:text-red-600 text-sm"
                     >
                       Remove
                     </button>
                   </div>
                   <div className="space-y-2">
                     <div>
                       <label className="text-xs text-[var(--color-text-muted)] block mb-1">Description</label>
                       <textarea
                         className={`${inputClass} text-sm`}
                         rows={2}
                         placeholder="What is being done in this step?"
                         value={step.description}
                         onChange={(e) => {
                           const newSteps = [...form.steps];
                           newSteps[idx].description = e.target.value;
                           setForm({ ...form, steps: newSteps });
                         }}
                       />
                     </div>
                     <div>
                       <label className="text-xs text-[var(--color-text-muted)] block mb-1">Command Used (optional)</label>
                       <textarea
                         className={`${inputClass} text-sm font-mono`}
                         rows={2}
                         placeholder="e.g. nmap -p 1-65535 192.168.1.1"
                         value={step.command_used || ''}
                         onChange={(e) => {
                           const newSteps = [...form.steps];
                           newSteps[idx].command_used = e.target.value;
                           setForm({ ...form, steps: newSteps });
                         }}
                       />
                     </div>
                     <div>
                       <label className="text-xs text-[var(--color-text-muted)] block mb-1">Explanation</label>
                       <textarea
                         className={`${inputClass} text-sm`}
                         rows={2}
                         placeholder="Brief explanation of what this step achieves"
                         value={step.explanation || ''}
                         onChange={(e) => {
                           const newSteps = [...form.steps];
                           newSteps[idx].explanation = e.target.value;
                           setForm({ ...form, steps: newSteps });
                         }}
                       />
                     </div>

                     {/* Step Image Upload */}
                     <AdminMediaManager
                       title="Step Image"
                       hint="Image for this step"
                       items={step.image ? [step.image] : []}
                       onChange={(items) => {
                         const newSteps = [...form.steps];
                         newSteps[idx].image = items[0] || null;
                         setForm({ ...form, steps: newSteps });
                       }}
                       onUploadFile={uploadLabStepImage}
                       onItemsRemoved={(removed) => {
                         const urls = removed.map((item) => item.src).filter((url) => sessionStepUploadsRef.current.has(url));
                         urls.forEach((url) => sessionStepUploadsRef.current.delete(url));
                         void cleanupUrls(urls);
                       }}
                       inputId={`step-upload-${idx}`}
                       maxItems={1}
                     />
                   </div>
                 </div>
               ))}
             </div>
             <button
               type="button"
               onClick={() => setForm({ ...form, steps: [...form.steps, { description: '', command_used: '', explanation: '' }] })}
               className="inline-flex items-center gap-2 border border-[var(--color-border)] hover:border-[var(--color-accent)] text-[var(--color-text-body)] hover:text-[var(--color-accent)] px-3 py-2 rounded-lg text-sm font-medium transition-colors"
             >
               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
               Add Step
             </button>
           </div>


           {/* Results */}
           <div>
             <label className="block text-xs text-[var(--color-text-muted)] mb-1 font-semibold">Results</label>
             <textarea className={inputClass} placeholder="Summarize outcomes in bullet points" rows={3} value={form.results || ''} onChange={(e) => setForm({ ...form, results: e.target.value })} />
           </div>

           {/* Discussion */}
           <div>
             <label className="block text-xs text-[var(--color-text-muted)] mb-1 font-semibold">Discussion</label>
             <textarea className={inputClass} placeholder="Explain what was learned and the importance of the process" rows={3} value={form.discussion || ''} onChange={(e) => setForm({ ...form, discussion: e.target.value })} />
           </div>

           {/* Conclusion */}
           <div>
             <label className="block text-xs text-[var(--color-text-muted)] mb-1 font-semibold">Conclusion</label>
             <textarea className={inputClass} placeholder="Short summary of success and skills gained" rows={3} value={form.conclusion || ''} onChange={(e) => setForm({ ...form, conclusion: e.target.value })} />
           </div>

           {/* Buttons */}
           <div className="flex gap-3 pt-2">
             <button onClick={() => void handleSave()} disabled={saving} className="bg-[var(--color-accent)] text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-[var(--color-accent-hover)] transition-colors min-h-[44px] disabled:opacity-60">{saving ? 'Saving...' : 'Save'}</button>
             <button onClick={closeModal} className="border border-[var(--color-border)] px-5 py-2.5 rounded-lg text-sm font-medium text-[var(--color-text-body)] hover:border-[var(--color-accent)] transition-colors min-h-[44px]">Cancel</button>
           </div>
         </div>
       </AdminModal>
      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Lab"
        message={deleteTarget ? `Are you sure you want to delete \"${deleteTarget.title}\"? This action cannot be undone.` : ''}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
        isProcessing={deleting}
      />
    </AdminLayout>
  );
};

export default AdminLabs;
