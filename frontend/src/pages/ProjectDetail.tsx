import React, { useCallback, useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { Project } from '../types';
import { fetchProjectById } from '../utils/api';

const ProjectDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Gallery state
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(0);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (!id) {
        if (mounted) { setError('Invalid project id.'); setLoading(false); }
        return;
      }
      try {
        const data = await fetchProjectById(id);
        if (mounted) { setProject(data); setError(''); setActiveIdx(0); }
      } catch (err) {
        if (mounted) setError(err instanceof Error ? err.message : 'Project not found.');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => { mounted = false; };
  }, [id]);

  // Keyboard nav for lightbox
  const handleKey = useCallback((e: KeyboardEvent) => {
    if (!lightboxOpen) return;
    if (e.key === 'Escape') setLightboxOpen(false);
    if (e.key === 'ArrowRight') setLightboxIdx(i => i < allImages.length - 1 ? i + 1 : 0);
    if (e.key === 'ArrowLeft')  setLightboxIdx(i => i > 0 ? i - 1 : allImages.length - 1);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightboxOpen]);

  useEffect(() => {
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [handleKey]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] flex items-center justify-center text-[var(--color-text-muted)]">
        Loading project...
      </div>
    );
  }

  if (!project || error) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] flex items-center justify-center">
        <div className="text-center">
          <p className="text-[var(--color-text-muted)] text-lg">{error || 'Project not found.'}</p>
          <Link to="/projects" className="text-[var(--color-accent)] mt-4 inline-block hover:underline">
            ← Back to Projects
          </Link>
        </div>
      </div>
    );
  }

  // Gather all images — hero image first, then media array (deduped)
  const allImages: { src: string; caption?: string }[] = [];
  if (project.image_url) allImages.push({ src: project.image_url });
  (project.media ?? []).forEach((m) => {
    if (!allImages.some((img) => img.src === m.src)) {
      allImages.push({ src: m.src, caption: m.caption });
    }
  });

  const openLightbox = (idx: number) => { setLightboxIdx(idx); setLightboxOpen(true); };

  return (
    <div className="bg-[var(--color-bg)] min-h-screen">
      <div className="max-w-4xl mx-auto px-4 md:px-8 py-8 md:py-12">

        {/* Back link */}
        <Link
          to="/projects"
          className="text-[var(--color-accent)] text-sm font-medium hover:underline flex items-center gap-1 mb-8"
        >
          ← Back to Projects
        </Link>

        {/* ── Gallery ──────────────────────────────────────────────────── */}
        {allImages.length > 0 && (
          <div className="mb-8">
            {/* Main image */}
            <button
              type="button"
              onClick={() => openLightbox(activeIdx)}
              className="group relative w-full rounded-2xl overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] mb-3"
              aria-label="Open fullscreen"
            >
              <img
                src={allImages[activeIdx].src}
                alt={allImages[activeIdx].caption ?? project.title}
                className="w-full object-cover max-h-[480px] group-hover:scale-105 transition-transform duration-300"
              />
              {/* Zoom hint overlay */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                <svg className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow"
                  fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
                </svg>
              </div>
              {allImages[activeIdx].caption && (
                <p className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs px-3 py-1.5 truncate text-left">
                  {allImages[activeIdx].caption}
                </p>
              )}
            </button>

            {/* Thumbnail strip — only shown when there are multiple images */}
            {allImages.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {allImages.map((img, i) => (
                  <button
                    key={`${img.src}-${i}`}
                    type="button"
                    onClick={() => setActiveIdx(i)}
                    className={`flex-shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 transition-all focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] ${
                      i === activeIdx
                        ? 'border-[var(--color-accent)] opacity-100'
                        : 'border-transparent opacity-60 hover:opacity-90'
                    }`}
                    aria-label={img.caption ?? `Screenshot ${i + 1}`}
                  >
                    <img src={img.src} alt={img.caption ?? `Screenshot ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Header ───────────────────────────────────────────────────── */}
        <div className="mb-6">
          <span className="inline-block text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)] mb-3">
            {project.category}
          </span>
          <h1 className="font-syne font-extrabold text-3xl md:text-4xl lg:text-5xl text-[var(--color-text-primary)] leading-tight">
            {project.title}
          </h1>
        </div>

        {/* ── Summary ──────────────────────────────────────────────────── */}
        <div className="glass-surface rounded-2xl border border-[var(--color-border)] p-6 mb-8">
          <h2 className="font-syne font-bold text-lg text-[var(--color-text-primary)] mb-3">About this project</h2>
          <p className="text-[var(--color-text-body)] leading-relaxed">{project.problem}</p>
        </div>

        {/* ── Live project link ─────────────────────────────────────────── */}
        {project.demo_url && (
          <div className="mb-8">
            <a
              href={project.demo_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-semibold px-6 py-3 rounded-xl transition-colors text-sm min-h-[44px]"
            >
              View Live Project
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>
        )}

        {/* Back link bottom */}
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 border border-[var(--color-border)] px-5 py-2.5 rounded-lg text-sm font-medium text-[var(--color-text-body)] hover:text-[var(--color-accent)] hover:border-[var(--color-accent)] transition-colors min-h-[44px]"
        >
          ← Back to all projects
        </Link>
      </div>

      {/* ── Lightbox ───────────────────────────────────────────────────── */}
      {lightboxOpen && allImages.length > 0 && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Image fullscreen view"
        >
          {/* Close */}
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 text-white/70 hover:text-white bg-black/40 rounded-full p-2 transition-colors z-10"
            aria-label="Close"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Prev arrow */}
          {allImages.length > 1 && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setLightboxIdx(i => i > 0 ? i - 1 : allImages.length - 1); }}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-white/70 hover:text-white bg-black/40 rounded-full p-3 transition-colors z-10"
              aria-label="Previous image"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}

          {/* Image */}
          <img
            src={allImages[lightboxIdx].src}
            alt={allImages[lightboxIdx].caption ?? `Screenshot ${lightboxIdx + 1}`}
            className="max-w-full max-h-[90vh] rounded-xl object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />

          {/* Next arrow */}
          {allImages.length > 1 && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setLightboxIdx(i => i < allImages.length - 1 ? i + 1 : 0); }}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/70 hover:text-white bg-black/40 rounded-full p-3 transition-colors z-10"
              aria-label="Next image"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          )}

          {/* Counter + caption */}
          {allImages.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/60 text-sm">
              {lightboxIdx + 1} / {allImages.length}
              {allImages[lightboxIdx].caption && (
                <span className="ml-3 text-white/80">{allImages[lightboxIdx].caption}</span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProjectDetail;
