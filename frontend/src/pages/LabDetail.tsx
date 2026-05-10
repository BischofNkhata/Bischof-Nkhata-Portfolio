import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { ContentImage, Lab } from '../types';
import { fetchLabById } from '../utils/api';

function paragraphs(text: string): string[] {
  return text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

const LabDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [lab, setLab] = useState<Lab | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (!id) {
        if (mounted) {
          setError('Invalid lab id.');
          setLoading(false);
        }
        return;
      }
      try {
        const data = await fetchLabById(id);
        if (mounted) {
          setLab(data);
          setError('');
        }
      } catch (err) {
        if (mounted) setError(err instanceof Error ? err.message : 'Lab not found.');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [id]);

  if (loading) {
    return <div className="min-h-screen bg-[var(--color-bg)] flex items-center justify-center text-[var(--color-text-muted)]">Loading lab...</div>;
  }

  if (!lab || error) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] flex items-center justify-center">
        <div className="text-center">
          <p className="text-[var(--color-text-muted)] text-lg">{error || 'Lab not found.'}</p>
          <Link to="/labs" className="text-[var(--color-accent)] mt-4 inline-block hover:underline">← Back to Labs</Link>
        </div>
      </div>
    );
  }

  const labNumber = String(lab.sort_order ?? 1).padStart(2, '0');
  const galleryMedia: ContentImage[] = lab.media ?? [];
  const stepMedia: ContentImage[] = lab.stepMedia ?? [];
  const heroImage = galleryMedia[0]?.src ?? stepMedia[0]?.src;
  const heroCaption = galleryMedia[0]?.caption ?? stepMedia[0]?.caption;
  const outcomeParagraphs = paragraphs(lab.outcome);
  const commandBlocks = lab.commands
    ? lab.commands
        .split(/\n\s*\n+/)
        .map((block) => block.trim())
        .filter(Boolean)
    : [];
  const resultsItems = outcomeParagraphs.length > 0 ? outcomeParagraphs : ['Lab completed successfully.'];
  const discussionText = outcomeParagraphs.length > 2
    ? outcomeParagraphs.slice(1, -1).join(' ')
    : outcomeParagraphs[0] ?? 'This process reinforced practical implementation and troubleshooting skills.';
  const conclusionText = outcomeParagraphs[outcomeParagraphs.length - 1]
    ?? 'The lab objectives were achieved and the intended technical skills were strengthened.';

  return (
    <div className="bg-[var(--color-bg)] min-h-screen">
      <div className="max-w-4xl mx-auto px-4 md:px-8 py-8 md:py-12">
        <Link to="/labs" className="text-[var(--color-accent)] text-sm font-medium hover:underline flex items-center gap-1 mb-6">
          ← Back to Labs
        </Link>

        <div className="glass-surface rounded-3xl p-4 md:p-6 border border-[var(--color-border)] mb-8">
          <p className="font-mono text-sm text-[var(--color-accent)] font-medium mb-2">Lab #{labNumber}</p>
          <h1 className="font-syne font-extrabold text-3xl md:text-4xl text-[var(--color-text-primary)] leading-tight">
            {lab.title}
          </h1>
          {heroImage ? (
            <div className="mt-6 space-y-2">
              <img
                src={heroImage}
                alt={`${lab.title} hero image`}
                className="w-full rounded-2xl border border-[var(--color-border)] object-cover max-h-[500px] shadow-lg"
              />
              {heroCaption ? <p className="text-sm text-[var(--color-text-muted)] italic">{heroCaption}</p> : null}
            </div>
          ) : null}
        </div>

        <section className="space-y-8">
          <div>
            <h2 className="font-syne font-bold text-2xl text-[var(--color-text-primary)] mb-2">Title</h2>
            <p className="text-[var(--color-text-body)] leading-relaxed">{lab.title}</p>
          </div>

          <div>
            <h2 className="font-syne font-bold text-2xl text-[var(--color-text-primary)] mb-2">Objectives</h2>
            <p className="text-[var(--color-text-body)] leading-relaxed">{lab.objective}</p>
          </div>

          <div>
            <h2 className="font-syne font-bold text-2xl text-[var(--color-text-primary)] mb-3">Materials / Tools</h2>
            <div className="flex flex-wrap gap-2">
              {lab.tools.map((tool) => (
                <span key={tool.id} className="font-mono text-sm px-3 py-1.5 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-body)]">
                  {tool.name}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-syne font-bold text-2xl text-[var(--color-text-primary)] mb-4">Procedure/Steps</h2>
            <div className="space-y-6">
              {lab.steps.map((step, i) => {
                return (
                  <article key={step.id} className="glass-surface rounded-2xl border border-[var(--color-border)] p-4 md:p-5">
                    <h3 className="font-syne font-bold text-xl text-[var(--color-text-primary)] mb-3">Step {step.step_number}</h3>
                    <p className="text-sm font-semibold text-[var(--color-text-primary)] mb-1">Description</p>
                    <p className="text-[var(--color-text-body)] leading-relaxed mb-4">{step.description}</p>
                    {commandBlocks[i] ? (
                      <div className="mb-4">
                        <p className="text-sm font-semibold text-[var(--color-text-primary)] mb-2">Command Used</p>
                        <pre className="bg-[#1E293B] text-[#E2E8F0] font-mono text-sm rounded-xl p-3 overflow-x-auto border border-[var(--color-border)]">
                          <code>{commandBlocks[i]}</code>
                        </pre>
                      </div>
                    ) : null}
                    <p className="text-sm font-semibold text-[var(--color-text-primary)] mb-2">Screenshot</p>
                    {stepMedia[i] ? (
                      <div className="mb-4">
                        <img
                          src={stepMedia[i].src}
                          alt={`${lab.title} step ${i + 1}`}
                          className="rounded-xl border border-[var(--color-border)] object-cover w-full max-h-[300px]"
                        />
                        {stepMedia[i].caption ? <p className="text-xs text-[var(--color-text-muted)] mt-1">{stepMedia[i].caption}</p> : null}
                      </div>
                    ) : <p className="text-[var(--color-text-muted)] mb-4">[ Insert screenshot here ]</p>}
                    <p className="text-sm font-semibold text-[var(--color-text-primary)] mb-1">Explanation</p>
                    <p className="text-[var(--color-text-body)] leading-relaxed">
                      This step completes the required action for this stage of the lab procedure and supports the overall objective.
                    </p>
                  </article>
                );
              })}
            </div>
          </div>

          <div>
            <h2 className="font-syne font-bold text-2xl text-[var(--color-text-primary)] mb-2">Results</h2>
            <ul className="list-disc pl-6 space-y-2 text-[var(--color-text-body)]">
              {resultsItems.map((line, index) => (
                <li key={`${line}-${index}`}>{line}</li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-syne font-bold text-2xl text-[var(--color-text-primary)] mb-2">Discussion</h2>
            <p className="text-[var(--color-text-body)] leading-relaxed">{discussionText}</p>
          </div>

          <div>
            <h2 className="font-syne font-bold text-2xl text-[var(--color-text-primary)] mb-2">Conclusion</h2>
            <p className="text-[var(--color-text-body)] leading-relaxed">{conclusionText}</p>
          </div>
        </section>

        <Link to="/labs" className="inline-flex items-center gap-2 border border-[var(--color-border)] px-5 py-2.5 rounded-lg text-sm font-medium text-[var(--color-text-body)] hover:text-[var(--color-accent)] hover:border-[var(--color-accent)] transition-colors min-h-[44px] mt-10">
          ← Back to all labs
        </Link>
      </div>
    </div>
  );
};

export default LabDetail;
