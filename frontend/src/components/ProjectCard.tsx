import React from 'react';
import { Link } from 'react-router-dom';
import { Project } from '../types';

interface ProjectCardProps {
  project: Project;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const heroImage = project.image_url || project.media?.[0]?.src;

  return (
    <Link
      to={`/projects/${project.id}`}
      className="group glass-surface lift-card rounded-3xl overflow-hidden flex flex-col relative hover:shadow-lg transition-shadow"
    >
      <div className="absolute -top-10 -right-10 w-24 h-24 rounded-full bg-[var(--color-accent)]/10 blur-2xl pointer-events-none" />

      {/* Image / placeholder — always h-48 to match LabCard */}
      {heroImage ? (
        <div className="relative h-48 overflow-hidden">
          <img
            src={heroImage}
            alt={project.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/20" />
        </div>
      ) : (
        <div className="h-48 bg-[var(--color-accent)]/8 flex items-center justify-center">
          <svg className="w-10 h-10 text-[var(--color-accent)]/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
          </svg>
        </div>
      )}

      <div className="p-5 flex flex-col gap-2 flex-1">
        {/* Category badge — same style as Lab # badge */}
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[var(--color-bg)] border border-[var(--color-border)] text-[var(--color-accent)] text-xs font-semibold w-fit">
          {project.category}
        </div>

        <h3 className="font-syne font-bold text-lg text-[var(--color-text-primary)] leading-snug line-clamp-2">
          {project.title}
        </h3>

        {/* Summary — 2-line clamp, same as LabCard objective */}
        {project.problem && (
          <p className="text-[var(--color-text-muted)] text-sm line-clamp-2 leading-relaxed">
            {project.problem}
          </p>
        )}

        <span className="text-[var(--color-accent)] text-sm font-semibold mt-auto pt-2">
          View Details →
        </span>
      </div>
    </Link>
  );
};

export default ProjectCard;
