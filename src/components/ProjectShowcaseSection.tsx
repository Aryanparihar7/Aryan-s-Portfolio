import { useMemo, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { CaseStudyItem } from '../data/portfolioData';
import { filterProjects, type ProjectDiscipline } from '../utils/portfolioLogic';
import { clamp } from '../utils/motionMath';
import { RevealOnScroll } from './MotionPrimitives';
import { PixelFlowerMark } from './PixelFlowerMark';
import { PixelMatteBackdrop, ProjectMockupRenderer } from './ProjectMockups';

const DISCIPLINES: ProjectDiscipline[] = ['All', 'Product', 'AI Tools', 'Systems', 'Brand'];
// Toggle to true once case studies are ready to be showcased again.
const SHOW_CASE_STUDIES = false;

interface ProjectShowcaseSectionProps {
  projects: CaseStudyItem[];
  scrollRotation: number;
  onSelectProject: (project: CaseStudyItem) => void;
  onAccentFlowerClick: () => void;
}

function ProjectCardRow({
  project,
  index,
  onSelect,
}: {
  project: CaseStudyItem;
  index: number;
  onSelect: (project: CaseStudyItem) => void;
}) {
  const frameRef = useRef<HTMLDivElement>(null);

  const handleTiltMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = clamp((e.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5);
    const ny = clamp((e.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5);
    el.style.transform = `perspective(1200px) rotateX(${(-ny * 3.2).toFixed(2)}deg) rotateY(${(nx * 3.6).toFixed(2)}deg) translate3d(0, -4px, 0)`;
  };

  const handleTiltLeave = () => {
    if (frameRef.current) {
      frameRef.current.style.transform =
        'perspective(1200px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)';
    }
  };

  return (
    <RevealOnScroll delayMs={index * 60}>
      <article className="grid grid-cols-1 items-start gap-8 border-t border-neutral-200/80 pt-10 lg:grid-cols-[minmax(0,300px)_1fr] lg:gap-14 lg:pt-12">
        <div className="flex flex-col items-start lg:sticky lg:top-28">
          <p className="text-[13px] text-neutral-500">
            <span>{project.company}</span>
            <span aria-hidden="true" className="mx-1.5 text-neutral-300">
              ·
            </span>
            <span>{project.discipline}</span>
            <span aria-hidden="true" className="mx-1.5 text-neutral-300">
              ·
            </span>
            <span className="tabular-nums">{project.year}</span>
          </p>

          <h3 className="mt-3 font-display text-[clamp(1.6rem,2.4vw,2.05rem)] font-normal leading-[1.18] tracking-[-0.025em] text-[#141414]">
            <button
              type="button"
              onClick={() => onSelect(project)}
              data-cursor="view"
              className="text-left transition-colors duration-200 hover:text-[#9E4935]"
            >
              {project.title}
            </button>
          </h3>

          <p className="mt-4 max-w-[34ch] text-[14.5px] leading-[1.6] text-neutral-600">
            {project.summary}
          </p>

          <div className="mt-6 flex items-center gap-6">
            <button
              type="button"
              onClick={() => onSelect(project)}
              data-cursor="view"
              className="link-wipe-solid group font-display text-[14px] font-medium text-[#141414]"
            >
              <span>View project</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
            <span className="font-mono text-[12px] tabular-nums text-neutral-500">
              {project.metrics[0].value} {project.metrics[0].label.toLowerCase()}
            </span>
          </div>
        </div>

        <div
          ref={frameRef}
          onPointerMove={handleTiltMove}
          onPointerLeave={handleTiltLeave}
          onClick={() => onSelect(project)}
          data-cursor="view"
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelect(project);
            }
          }}
          aria-label={`Open case study: ${project.title}`}
          className="group relative min-h-[300px] overflow-hidden rounded-[6px] p-5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] sm:min-h-[350px] sm:p-8 lg:min-h-[390px] lg:p-10"
          style={{ willChange: 'transform', backgroundColor: project.frameBg }}
        >
          <PixelMatteBackdrop
            paletteName={project.palette}
            seed={400 + index * 137}
            bgColor={project.frameBg}
          />
          <div className="relative z-10 flex h-full min-h-[290px] items-center justify-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.015] sm:min-h-[320px] lg:min-h-[355px]">
            <div className="h-[310px] w-full max-w-[690px] sm:h-[330px] lg:h-[355px]">
              <ProjectMockupRenderer type={project.mockupType} />
            </div>
          </div>
        </div>
      </article>
    </RevealOnScroll>
  );
}

export function ProjectShowcaseSection({
  projects,
  scrollRotation,
  onSelectProject,
  onAccentFlowerClick,
}: ProjectShowcaseSectionProps) {
  const [activeDiscipline, setActiveDiscipline] = useState<ProjectDiscipline>('All');

  const visibleProjects = useMemo(
    () => (SHOW_CASE_STUDIES ? filterProjects(projects, activeDiscipline) : []),
    [projects, activeDiscipline]
  );

  return (
    <section
      id="work"
      aria-labelledby="projects-heading"
      className="mx-auto max-w-[1260px] px-6 pt-16 pb-24 sm:px-10 lg:px-14 lg:pt-20 lg:pb-32"
    >
      <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-3 -ml-2 inline-flex items-center gap-2">
            <PixelFlowerMark
              size={22}
              variant="gold"
              scrollRotation={scrollRotation}
              onClick={onAccentFlowerClick}
              label="Plant a golden blossom"
            />
          </div>
          <h2
            id="projects-heading"
            className="font-display text-[clamp(1.75rem,3vw,2.45rem)] font-light tracking-[-0.025em] text-[#141414]"
          >
            A few things I’ve made:
          </h2>
        </div>

        {SHOW_CASE_STUDIES && (
          <div
            role="tablist"
            aria-label="Filter projects by discipline"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#F5F5F3] p-1"
          >
            {DISCIPLINES.map((discipline) => {
              const isActive = activeDiscipline === discipline;
              return (
                <button
                  key={discipline}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveDiscipline(discipline)}
                  className={`whitespace-nowrap shrink-0 rounded-md px-3.5 py-1.5 text-[12.5px] font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-white text-[#141414] shadow-[0_1px_4px_rgba(0,0,0,0.08)]'
                      : 'text-neutral-600 hover:text-[#141414]'
                  }`}
                >
                  {discipline}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {SHOW_CASE_STUDIES ? (
        <>
          <div className="space-y-16 lg:space-y-24">
            {visibleProjects.map((project, index) => (
              <ProjectCardRow
                key={project.id}
                project={project}
                index={index}
                onSelect={onSelectProject}
              />
            ))}
          </div>

          {visibleProjects.length === 0 && (
            <div className="border-t border-neutral-200 py-16 text-center text-sm text-neutral-500">
              No projects match that discipline yet.
            </div>
          )}
        </>
      ) : (
        <div className="border-t border-neutral-200/80 py-12">
          <p className="text-[15px] text-neutral-600">
            Case studies are currently in progress — new stories coming soon.
          </p>
        </div>
      )}
    </section>
  );
}
