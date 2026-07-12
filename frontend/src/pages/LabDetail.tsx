import React, { useCallback, useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { Lab } from '../types';
import { fetchLabById } from '../utils/api';

const LabDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [lab, setLab] = useState<Lab | null>(null);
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
        if (mounted) { setError('Invalid lab id.'); setLoading(false); }
        return;
      }
      try {
        const data = await fetchLabById(id);
        if (mounted) { setLab(data); setError(''); setActiveIdx(0); }
      } catch (err) {
        if (mounted) setError(err instanceof Error ? err.message : 'Lab not found.');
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
        Loading lab...
      </div>
    );
  }

  if (!lab || error) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] flex items-center justify-center">
        <div className="text-center">
          <p className="text-[var(--color-text-muted)] text-lg">{error || 'Lab not found.'}</p>
          <Link to="/labs" className="text-[var(--color-accent)] mt-4 inline-block hover:underline">
            ← Back to Labs
          </Link>
        </div>
      </div>
    );
  }

  const labNumber = String(lab.sort_order ?? 1).padStart(2, '0');

  // Gather all images from media array
  const allImages: { src: string; caption?: string }[] = (lab.media ?? []).map(m => ({
    src: m.src,
    caption: m.caption,
  }));

  const openLightbox = (idx: number) => { setLightboxIdx(idx); setLightboxOpen(true); };

  return (
    <div className="bg-[var(--color-bg)] min-h-screen">
      <div className="max-w-5xl mx-auto px-4 md:px-8 py-8 md:py-12">

        {/* Back link */}
        <Link
          to="/labs"
          className="text-[var(--color-accent)] text-sm font-medium hover:underline flex items-center gap-1 mb-8"
        >
          ← Back to Labs
        </Link>

        {/* ── Gallery (only rendered if lab has images) ─────────────────── */}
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
                alt={allImages[activeIdx].caption ?? lab.title}
                className="w-full object-cover max-h-[480px] group-hover:scale-105 transition-transform duration-300"
              />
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

            {/* Thumbnail strip */}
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
                    aria-label={img.caption ?? `Image ${i + 1}`}
                  >
                    <img src={img.src} alt={img.caption ?? `Image ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Header ───────────────────────────────────────────────────── */}
        <div className="mb-6">
          <p className="font-mono text-sm text-[var(--color-accent)] font-medium mb-1">Lab #{labNumber}</p>
          <h1 className="font-syne font-extrabold text-3xl md:text-4xl text-[var(--color-text-primary)] leading-tight mb-3">
            {lab.title}
          </h1>
          <p className="text-[var(--color-text-muted)] text-base leading-relaxed max-w-2xl">
            {lab.objective}
          </p>
        </div>

        {/* ── PDF viewer / download ─────────────────────────────────────── */}
        {lab.pdf_url ? (
          <div className="space-y-3">
            {/* Action buttons */}
            <div className="flex items-center gap-3">
              <a
                href={lab.pdf_url}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="inline-flex items-center gap-2 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-semibold px-5 py-2.5 rounded-xl transition-colors text-sm min-h-[44px]"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download PDF
              </a>
              <a
                href={lab.pdf_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[var(--color-border)] hover:border-[var(--color-accent)] text-[var(--color-text-body)] hover:text-[var(--color-accent)] font-medium px-5 py-2.5 rounded-xl transition-colors text-sm min-h-[44px]"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
                Open in new tab
              </a>
            </div>

            {/* Embedded PDF viewer */}
            <div className="rounded-2xl overflow-hidden border border-[var(--color-border)] shadow-sm bg-[var(--color-surface)]">
              <iframe
                src={lab.pdf_url}
                title={`${lab.title} — Lab Report`}
                className="w-full"
                style={{ height: '80vh', minHeight: '500px' }}
              />
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] flex flex-col items-center justify-center py-20 gap-4 text-center">
            <svg className="w-12 h-12 text-[var(--color-text-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <div>
              <p className="font-syne font-semibold text-[var(--color-text-primary)]">PDF report not yet available</p>
              <p className="text-sm text-[var(--color-text-muted)] mt-1">Check back soon.</p>
            </div>
          </div>
        )}

        {/* Back link bottom */}
        <Link
          to="/labs"
          className="inline-flex items-center gap-2 border border-[var(--color-border)] px-5 py-2.5 rounded-lg text-sm font-medium text-[var(--color-text-body)] hover:text-[var(--color-accent)] hover:border-[var(--color-accent)] transition-colors min-h-[44px] mt-8"
        >
          ← Back to all labs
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
            alt={allImages[lightboxIdx].caption ?? `Image ${lightboxIdx + 1}`}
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

export default LabDetail;
