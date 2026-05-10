import React, { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import InlineError from '../components/InlineError';
import type { ContentImage, ProjectSectionMedia, Project, ProjectMediaItem, Technology } from '../types';
import { fetchProjectById } from '../utils/api';

interface ParsedSection {
  header?: string;
  content: string;
  subheaders?: Array<{ label: string; text: string }>;
}

function paragraphs(text: string): ParsedSection[] {
  // Parse markdown format with ## headers
  const sections: ParsedSection[] = [];
  const lines = text.split('\n');
  let currentHeader: string | undefined;
  let currentContent: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();

    // If it's a markdown header (## Section Name)
    if (trimmed.startsWith('##')) {
      // Save previous section if it exists
      if (currentHeader || currentContent.length > 0) {
        sections.push(parseContentWithSubheaders(currentHeader, currentContent.join('\n')));
      }
      // Start new section
      currentHeader = trimmed.replace(/^#+\s*/, '');
      currentContent = [];
    } else if (trimmed) {
      // Add non-empty lines to current content
      currentContent.push(trimmed);
    }
  }

  // Add last section
  if (currentHeader || currentContent.length > 0) {
    sections.push(parseContentWithSubheaders(currentHeader, currentContent.join('\n')));
  }

  // Return non-empty sections
  if (sections.length > 0) {
    return sections;
  }

  // Fallback: return as single section if no headers found
  return text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((content) => ({ content }));
}

function parseContentWithSubheaders(header: string | undefined, content: string): ParsedSection {
  // Check if content contains subheaders like "Challenge:" or "Solution:"
  const subheaderPattern = /^(Challenge:|Solution:|Result:)\s+(.*)/gm;
  const matches = Array.from(content.matchAll(subheaderPattern));

  if (matches.length > 0) {
    const subheaders: Array<{ label: string; text: string }> = [];
    let lastIndex = 0;
    let isFirstChallenge = true;

    for (const match of matches) {
      const label = match[1];
      const beforeText = content.substring(lastIndex, match.index).trim();
      const text = match[2];
      lastIndex = match.index! + match[0].length;

      if (subheaders.length === 0 && beforeText) {
        subheaders.push({
          label: '',
          text: beforeText,
        });
      }

      // Skip "Challenge:" label if it's the first subheader (header already says "## Challenge Name")
      if (label === 'Challenge:' && isFirstChallenge) {
        subheaders.push({
          label: '', // Empty label, so no bold prefix
          text,
        });
        isFirstChallenge = false;
      } else {
        subheaders.push({
          label,
          text,
        });
      }
    }

    // Add remaining text
    const remainingText = content.substring(lastIndex).trim();
    if (remainingText) {
      subheaders.push({
        label: '',
        text: remainingText,
      });
    }

    return {
      header,
      content: '',
      subheaders,
    };
  }

  return {
    header,
    content: content.trim(),
  };
}

function bulletsFromText(text: string, limit = 4): string[] {
  const lines = text
    .split(/\n+/)
    .map((line) => line.replace(/^[-*•]\s*/, '').trim())
    .filter(Boolean);

  if (lines.length > 1) {
    return lines.slice(0, limit);
  }

  const commaParts = text
    .split(/\s*,\s*/)
    .map((chunk) => chunk.trim())
    .filter((chunk) => chunk.length > 2);
  if (commaParts.length > 1) {
    return commaParts.slice(0, limit);
  }

  return text
    .split(/[.;!?]\s+/)
    .map((chunk) => chunk.trim())
    .filter((chunk) => chunk.length > 10)
    .slice(0, limit);
}

const toolUseHints: Record<string, string> = {
  react: 'Build the interactive user interface',
  'node.js': 'Power the API services and integrations',
  mongodb: 'Store and query project data',
  nmap: 'Run network scans and enumerate services',
  spiderfoot: 'Correlate OSINT findings',
  'chart.js': 'Visualize trends and metrics',
  'windows server 2022': 'Host core directory services',
  powershell: 'Automate setup and configuration tasks',
  'active directory': 'Centralize identity and access management',
  dns: 'Handle name resolution and service discovery',
  dhcp: 'Manage network addressing',
  'group policy': 'Enforce security policies at scale',
  typescript: 'Ensure type-safe frontend code',
  python: 'Implement backend logic and automation',
  fastapi: 'Serve the AI and data APIs',
  'openai api': 'Power AI-based task insights',
  postgresql: 'Persist task and analytics data',
};

function getToolUse(name: string): string {
  const key = name.toLowerCase();
  return toolUseHints[key] ?? 'Core tool used in this project.';
}

const ProjectDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [activeSection, setActiveSection] = useState('overview');
  const [zoomedImage, setZoomedImage] = useState<ContentImage | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (mounted) setLoading(true);
      if (!id) {
        if (mounted) {
          setError('Invalid project id.');
          setLoading(false);
        }
        return;
      }
      try {
        const data = await fetchProjectById(id);
        if (mounted) {
          setProject(data);
          setError('');
        }
      } catch (err) {
        if (mounted) setError(err instanceof Error ? err.message : 'Project not found.');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [id, reloadKey]);

  // Handle both ProjectMediaItem[] and ContentImage[] for compatibility with testProjectsData
  const galleryMedia = project?.media?.map(item => {
    if ('section' in item) {
      return item as ProjectMediaItem;
    }
    const mediaItem = item as ProjectMediaItem;
    return { ...mediaItem, section: 'gallery' } as ProjectMediaItem;
  }) ?? [];

  const groupedMedia: ProjectSectionMedia = {
    hero: [],
    planning: [],
    architecture: [],
    implementation: [],
    results: [],
    gallery: [],
  };

  galleryMedia.forEach(item => {
    groupedMedia[item.section].push(item);
  });

  const sectionMedia: ProjectSectionMedia = {
    hero: groupedMedia.hero.length > 0 ? groupedMedia.hero : (project?.image_url ? [{ src: project.image_url, section: 'hero' }] : []),
    planning: groupedMedia.planning,
    architecture: groupedMedia.architecture,
    implementation: groupedMedia.implementation,
    results: groupedMedia.results,
    gallery: groupedMedia.gallery,
  };

  const heroMedia = sectionMedia.hero[0] ?? sectionMedia.gallery[0];
  const overviewText = project?.overview?.trim() || project?.problem || '';
  const goalsText = project?.goals?.trim() || project?.problem || '';
  const planningText = project?.planning?.trim() || project?.problem || '';
  const solutionDesignText = project?.solution_design?.trim() || project?.solution || '';
  const implementationText = project?.implementation?.trim() || project?.solution || '';
  const challengesText = project?.challenges?.trim() || '';
  const resultsText = project?.results?.trim() || '';
  const reflectionText = project?.reflection?.trim() || '';
  const achievementsText = project?.top_achievements?.trim() || '';
  
  // Handle both Technology[] and string[] for compatibility with testProjectsData
  const technologies = (project?.technologies ?? [])
    .slice()
    .sort((a, b) => {
      const aOrder = typeof a === 'object' && a && 'sort_order' in a ? (a.sort_order ?? 0) : 0;
      const bOrder = typeof b === 'object' && b && 'sort_order' in b ? (b.sort_order ?? 0) : 0;
      return aOrder - bOrder;
    })
    .map(tech => {
      if (typeof tech === 'string') {
        return { id: tech, name: tech, sort_order: 0 } as Technology;
      }
      return tech as Technology;
    });

  const goals = bulletsFromText(goalsText, 4);
  const achievements = bulletsFromText(achievementsText, 3);
  const planningParagraphs = paragraphs(planningText);
  const solutionDesignParagraphs = paragraphs(solutionDesignText);
  const implementationParagraphs = paragraphs(implementationText); // implementation as sections/paragraphs
  const challengesParagraphs = paragraphs(challengesText); // treat challenges as paragraphs/sections
  const resultsParagraphs = paragraphs(resultsText);
  const reflectionParagraphs = paragraphs(reflectionText);

  const sectionItems = useMemo(
    () => [
      { id: 'overview', label: 'Overview', visible: true },
      { id: 'achievements', label: 'Key Impact', visible: achievements.length > 0 },
      { id: 'goals', label: 'Goals', visible: goals.length > 0 },
      { id: 'tools', label: 'Tools & Technologies', visible: technologies.length > 0 },
      { id: 'planning', label: 'Planning', visible: sectionMedia.planning.length > 0 || planningParagraphs.length > 0 },
      { id: 'architecture', label: 'Solution Design', visible: sectionMedia.architecture.length > 0 || solutionDesignParagraphs.length > 0 },
      { id: 'implementation', label: 'Implementation', visible: sectionMedia.implementation.length > 0 || implementationParagraphs.length > 0 },
      { id: 'challenges', label: 'Challenges & Solutions', visible: challengesParagraphs.length > 0 },
      { id: 'results', label: 'Results', visible: sectionMedia.results.length > 0 || resultsParagraphs.length > 0 },
      { id: 'gallery', label: 'Gallery', visible: sectionMedia.gallery.length > 0 },
      { id: 'reflection', label: 'Reflection', visible: reflectionParagraphs.length > 0 },
    ].filter((item) => item.visible),
    [
      goals.length,
      achievements.length,
      challengesParagraphs.length,
      implementationParagraphs.length,
      planningParagraphs.length,
      solutionDesignParagraphs.length,
      resultsParagraphs.length,
      reflectionParagraphs.length,
      technologies.length,
      sectionMedia.planning.length,
      sectionMedia.architecture.length,
      sectionMedia.implementation.length,
      sectionMedia.results.length,
      sectionMedia.gallery.length,
    ]
  );

  useEffect(() => {
    const sectionIds = sectionItems.map((item) => item.id);
    if (sectionIds.length === 0) return;

    const updateActiveSection = () => {
      const offset = 160;
      let current = sectionIds[0];
      sectionIds.forEach((sectionId) => {
        const element = document.getElementById(sectionId);
        if (!element) return;
        if (element.getBoundingClientRect().top - offset <= 0) {
          current = sectionId;
        }
      });
      setActiveSection(current);
    };

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('resize', updateActiveSection);
    return () => {
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('resize', updateActiveSection);
    };
  }, [sectionItems]);

  const renderMediaGrid = (items: ContentImage[], title: string) => {
    if (items.length === 0) return null;
    return (
      <div className="space-y-3">
        <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">{title}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {items.map((item, index) => (
            <div key={`${title}-${item.src}-${index}`} className="space-y-1">
              <button
                type="button"
                onClick={() => setZoomedImage(item)}
                className="w-full text-left rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                aria-label={`Open ${title.toLowerCase()} image ${index + 1} in full view`}
              >
                <img
                  src={item.src}
                  alt={`${project?.title ?? 'Project'} ${title.toLowerCase()} ${index + 1}`}
                  className="w-full max-h-[300px] rounded-xl object-contain border border-[var(--color-border)] cursor-zoom-in"
                />
              </button>
              {item.caption ? <p className="text-xs text-[var(--color-text-muted)]">{item.caption}</p> : null}
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (loading) {
    return <div className="min-h-screen bg-[var(--color-bg)] flex items-center justify-center text-[var(--color-text-muted)]">Loading project...</div>;
  }

  if (error || !project) {
    const hasFetchError = Boolean(error);
    return (
      <InlineError
        title="Unable to load project"
        message={error || 'Project not found.'}
        actionLabel={hasFetchError ? 'Retry' : undefined}
        onAction={hasFetchError ? () => {
          setError('');
          setReloadKey((value) => value + 1);
        } : undefined}
        backTo="/projects"
        backLabel="Back to Projects"
      />
    );
  }

  return (
    <div className="bg-[var(--color-bg)] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12 py-8 md:py-12">
        <Link to="/projects" className="text-[var(--color-accent)] text-sm font-medium hover:underline flex items-center gap-1 mb-6">
          ← Back to Projects
        </Link>

        <div className="lg:hidden sticky top-0 z-30 mb-6 bg-[var(--color-bg)]/95 backdrop-blur py-3 border-y border-[var(--color-border)] -mx-4 px-4 md:-mx-8 md:px-8">
          <nav className="flex gap-2 overflow-x-auto">
            {sectionItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={() => setActiveSection(item.id)}
                  className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-[var(--color-accent)] text-white'
                      : 'bg-[var(--color-surface)] text-[var(--color-text-muted)] border border-[var(--color-border)]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
           <div className="flex-1 space-y-8">
             <section id="overview" className="space-y-5 scroll-mt-28">
               <h1 className="font-syne font-extrabold text-3xl md:text-4xl text-[var(--color-text-primary)] leading-tight">
                 {project.title}
               </h1>

               {heroMedia ? (
                 <div className="space-y-2">
                   <button
                     type="button"
                     onClick={() => setZoomedImage(heroMedia)}
                     className="w-full text-left rounded-2xl focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                     aria-label="Open hero image in full view"
                   >
                      <img
                        src={heroMedia.src}
                        alt={`${project.title} hero`}
                        className="w-full aspect-video rounded-2xl object-contain border border-[var(--color-border)] cursor-zoom-in"
                      />
                   </button>
                   {heroMedia.caption ? <p className="text-sm text-[var(--color-text-muted)]">{heroMedia.caption}</p> : null}
                 </div>
               ) : null}

               {overviewText ? (
                 <div className="space-y-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                  <h2 className="font-syne font-bold text-xl text-[var(--color-text-primary)]">Project Overview</h2>
                  <p className="text-[var(--color-text-body)] leading-relaxed text-base">{overviewText}</p>
                </div>
               ) : null}

              {achievements.length > 0 && (
                <section id="achievements" className="scroll-mt-28">
                  <h2 className="font-syne font-bold text-xl text-[var(--color-text-primary)] mb-3">Key Impact & Outcomes</h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {achievements.map((achievement, index) => (
                      <div key={`achievement-${index}`} className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 flex flex-col justify-center text-center shadow-sm">
                        <p className="text-[var(--color-text-body)] font-medium">{achievement}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

             </section>

              {goals.length > 0 && (
                <section id="goals" className="scroll-mt-28">
                  <h2 className="font-syne font-bold text-xl text-[var(--color-text-primary)] mb-3">Goals & Objectives</h2>
                  <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                    <ul className="space-y-2 text-[var(--color-text-body)]">
                      {goals.map((goal, index) => (
                        <li key={`${goal}-${index}`} className="flex items-start gap-2">
                          <span className="text-[var(--color-accent)] mt-1">•</span>
                          <span>{goal}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>
              )}

             {technologies.length > 0 && (
               <section id="tools" className="scroll-mt-28">
                 <h2 className="font-syne font-bold text-xl text-[var(--color-text-primary)] mb-3">Tools & Technologies</h2>
                 <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                   <ul className="space-y-3 text-[var(--color-text-body)]">
                     {technologies.map((tech) => (
                       <li key={tech.id} className="flex items-start gap-3">
                         <span className="text-[var(--color-accent)] mt-1">•</span>
                         <div>
                           <p className="font-semibold text-[var(--color-text-primary)]">{tech.name}</p>
                           <p className="text-sm text-[var(--color-text-muted)]">{getToolUse(tech.name)}</p>
                         </div>
                       </li>
                     ))}
                   </ul>
                 </div>
               </section>
             )}

              {(planningParagraphs.length > 0 || sectionMedia.planning.length > 0) && (
                <section id="planning" className="scroll-mt-28">
                  <h2 className="font-syne font-bold text-xl text-[var(--color-text-primary)] mb-3">Planning & Research</h2>
                  <div className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                    {planningParagraphs.map((section, index) => (
                      <div key={`${section.header}-${index}`}>
                        {section.header && (
                          <h3 className="font-semibold text-[var(--color-text-primary)] mb-2">{section.header}</h3>
                        )}
                        {section.subheaders && section.subheaders.length > 0 ? (
                          <div className="space-y-3">
                            {section.subheaders.map((sub, subIndex) => (
                              <div key={`${sub.label}-${subIndex}`}>
                                {sub.label && (
                                  <p className="font-semibold text-[var(--color-text-primary)]">{sub.label}</p>
                                )}
                                <p className="text-[var(--color-text-body)] leading-relaxed">
                                  {sub.text}
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[var(--color-text-body)] leading-relaxed">
                            {section.content}
                          </p>
                        )}
                      </div>
                    ))}
                    {renderMediaGrid(sectionMedia.planning, 'Planning')}
                  </div>
                </section>
              )}

              {(solutionDesignParagraphs.length > 0 || sectionMedia.architecture.length > 0) && (
                <section id="architecture" className="scroll-mt-28">
                  <h2 className="font-syne font-bold text-xl text-[var(--color-text-primary)] mb-3">Solution Design</h2>
                  <div className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                    {solutionDesignParagraphs.map((section, index) => (
                      <div key={`${section.header}-${index}`}>
                        {section.header && (
                          <h3 className="font-semibold text-[var(--color-text-primary)] mb-2">{section.header}</h3>
                        )}
                        {section.subheaders && section.subheaders.length > 0 ? (
                          <div className="space-y-3">
                            {section.subheaders.map((sub, subIndex) => (
                              <div key={`${sub.label}-${subIndex}`}>
                                {sub.label && (
                                  <p className="font-semibold text-[var(--color-text-primary)]">{sub.label}</p>
                                )}
                                <p className="text-[var(--color-text-body)] leading-relaxed">
                                  {sub.text}
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[var(--color-text-body)] leading-relaxed">
                            {section.content}
                          </p>
                        )}
                      </div>
                    ))}
                    {renderMediaGrid(sectionMedia.architecture, 'Architecture')}
                  </div>
                </section>
              )}

               {(implementationParagraphs.length > 0 || sectionMedia.implementation.length > 0) && (
                <section id="implementation" className="scroll-mt-28">
                  <h2 className="font-syne font-bold text-xl text-[var(--color-text-primary)] mb-3">Implementation</h2>
                  <div className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                     {implementationParagraphs.map((section, index) => (
                       <div key={`${section.header}-${index}`}>
                         {section.header && (
                           <h3 className="font-semibold text-[var(--color-text-primary)] mb-2">{section.header}</h3>
                         )}
                         {section.subheaders && section.subheaders.length > 0 ? (
                           <div className="space-y-3">
                             {section.subheaders.map((sub, subIndex) => (
                               <div key={`${sub.label}-${subIndex}`}>
                                 {sub.label && (
                                   <p className="font-semibold text-[var(--color-text-primary)]">{sub.label}</p>
                                 )}
                                 <p className="text-[var(--color-text-body)] leading-relaxed">{sub.text}</p>
                               </div>
                             ))}
                           </div>
                         ) : (
                           <p className="text-[var(--color-text-body)] leading-relaxed">{section.content}</p>
                         )}
                       </div>
                     ))}
                    {renderMediaGrid(sectionMedia.implementation, 'Implementation')}
                  </div>
                </section>
              )}

               {challengesParagraphs.length > 0 && (
                 <section id="challenges" className="scroll-mt-28">
                   <h2 className="font-syne font-bold text-xl text-[var(--color-text-primary)] mb-3">Challenges & Solutions</h2>
                   <div className="space-y-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                     {challengesParagraphs.map((section, index) => (
                       <div key={`${section.header}-${index}`}>
                         {section.header && (
                           <h3 className="font-semibold text-[var(--color-text-primary)] mb-3">{section.header}</h3>
                         )}
                         {section.subheaders && section.subheaders.length > 0 ? (
                           <div className="border-l-4 border-[var(--color-accent)] pl-4 space-y-3">
                             {section.subheaders.map((sub, subIndex) => (
                               <div key={`${sub.label}-${subIndex}`}>
                                 {sub.label && (
                                   <p className="font-semibold text-[var(--color-text-primary)]">{sub.label}</p>
                                 )}
                                 <p className="text-[var(--color-text-body)] leading-relaxed">{sub.text}</p>
                               </div>
                             ))}
                           </div>
                         ) : (
                           <p className="text-[var(--color-text-body)] leading-relaxed">{section.content}</p>
                         )}
                       </div>
                     ))}
                   </div>
                 </section>
               )}

              {(resultsParagraphs.length > 0 || sectionMedia.results.length > 0) && (
                <section id="results" className="scroll-mt-28">
                  <h2 className="font-syne font-bold text-xl text-[var(--color-text-primary)] mb-3">Results & Impact</h2>
                  <div className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                    {resultsParagraphs.map((section, index) => (
                      <div key={`${section.header}-${index}`}>
                        {section.header && (
                          <h3 className="font-semibold text-[var(--color-text-primary)] mb-2">{section.header}</h3>
                        )}
                        {section.subheaders && section.subheaders.length > 0 ? (
                          <div className="space-y-3">
                            {section.subheaders.map((sub, subIndex) => (
                              <div key={`${sub.label}-${subIndex}`}>
                                {sub.label && (
                                  <p className="font-semibold text-[var(--color-text-primary)]">{sub.label}</p>
                                )}
                                <p className="text-[var(--color-text-body)] leading-relaxed">
                                  {sub.text}
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[var(--color-text-body)] leading-relaxed">
                            {section.content}
                          </p>
                        )}
                      </div>
                    ))}
                    {renderMediaGrid(sectionMedia.results, 'Results')}
                  </div>
                </section>
              )}

             {sectionMedia.gallery.length > 0 && (
               <section id="gallery" className="scroll-mt-28">
                 <h2 className="font-syne font-bold text-xl text-[var(--color-text-primary)] mb-3">Gallery / Walkthrough</h2>
                 <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                   {renderMediaGrid(sectionMedia.gallery, 'Gallery')}
                 </div>
               </section>
             )}

              {reflectionParagraphs.length > 0 && (
                <section id="reflection" className="scroll-mt-28">
                  <h2 className="font-syne font-bold text-xl text-[var(--color-text-primary)] mb-3">Reflection</h2>
                  <div className="space-y-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                    {reflectionParagraphs.map((section, index) => (
                      <div key={`${section.header}-${index}`}>
                        {section.header && (
                          <h3 className="font-semibold text-[var(--color-text-primary)] mb-2">{section.header}</h3>
                        )}
                        {section.subheaders && section.subheaders.length > 0 ? (
                          <div className="space-y-3">
                            {section.subheaders.map((sub, subIndex) => (
                              <div key={`${sub.label}-${subIndex}`}>
                                {sub.label && (
                                  <p className="font-semibold text-[var(--color-text-primary)]">{sub.label}</p>
                                )}
                                <p className="text-[var(--color-text-body)] leading-relaxed">{sub.text}</p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[var(--color-text-body)] leading-relaxed">
                            {section.content}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

           </div>

          <aside className="hidden lg:block lg:w-72 space-y-4 lg:sticky lg:top-24 lg:self-start">
            <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-5 shadow-sm">
              <h3 className="font-syne font-bold text-base text-[var(--color-text-primary)] mb-3">On this page</h3>
              <nav className="space-y-1.5">
                {sectionItems.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      onClick={() => setActiveSection(item.id)}
                      className={`block rounded-lg px-3 py-2 text-sm transition-colors ${
                        isActive
                          ? 'bg-[var(--color-accent)]/10 text-[var(--color-accent)] font-semibold'
                          : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-body)] hover:bg-[var(--color-bg)]'
                      }`}
                    >
                      {item.label}
                    </a>
                  );
                })}
              </nav>
            </div>

            <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-5 shadow-sm">
              <h3 className="font-syne font-bold text-base text-[var(--color-text-primary)] mb-3">Project Details</h3>
              <dl className="space-y-3">
                {project.category && (
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Category</dt>
                    <dd className="text-sm text-[var(--color-text-body)] mt-0.5">{project.category}</dd>
                  </div>
                )}
                {project.status && (
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Status</dt>
                    <dd className="text-sm text-[var(--color-text-body)] mt-0.5 capitalize">{project.status}</dd>
                  </div>
                )}
                {project.duration && (
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Duration</dt>
                    <dd className="text-sm text-[var(--color-text-body)] mt-0.5">{project.duration}</dd>
                  </div>
                )}
                {project.team_size && (
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Team</dt>
                    <dd className="text-sm text-[var(--color-text-body)] mt-0.5">{project.team_size}</dd>
                  </div>
                )}
                {project.my_role && (
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">My Role</dt>
                    <dd className="text-sm text-[var(--color-text-body)] mt-0.5">{project.my_role}</dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-5 shadow-sm">
              {project.github_url ? (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 w-full bg-[var(--color-accent)] text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-[var(--color-accent-hover)] transition-colors mb-2 min-h-[44px] justify-center"
                >
                  View on GitHub
                </a>
              ) : null}
              {project.demo_url ? (
                <a
                  href={project.demo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 w-full border border-[var(--color-accent)] text-[var(--color-accent)] px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-[#EFF6FF] dark:hover:bg-[#1e3a6e] transition-colors min-h-[44px] justify-center"
                >
                  Live Demo
                </a>
              ) : null}
              {!project.github_url && !project.demo_url && (
                <p className="text-sm text-[var(--color-text-muted)]">No links available yet.</p>
              )}
            </div>

          </aside>
        </div>
      </div>

      {zoomedImage ? (
        <div
          className="fixed inset-0 z-50 bg-black/80 p-4 md:p-8"
          role="dialog"
          aria-modal="true"
          onClick={() => setZoomedImage(null)}
        >
          <button
            type="button"
            onClick={() => setZoomedImage(null)}
            className="absolute right-4 top-4 rounded-full bg-black/60 px-3 py-1 text-sm font-medium text-white"
          >
            Close
          </button>
          <div className="h-full w-full flex items-center justify-center">
            <img
              src={zoomedImage.src}
              alt={zoomedImage.caption || `${project.title} expanded view`}
              className="max-h-full max-w-full rounded-xl object-contain"
              onClick={(event) => event.stopPropagation()}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default ProjectDetail;
