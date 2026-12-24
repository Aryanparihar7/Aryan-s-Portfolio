import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import type { CaseStudyItem } from '../data/portfolioData';
import { PixelMatteBackdrop, ProjectMockupRenderer } from './ProjectMockups';

interface CaseStudyModalProps {
  project: CaseStudyItem | null;
  onClose: () => void;
  onNavigate: (direction: 'prev' | 'next') => void;
}

export function CaseStudyModal({ project, onClose, onNavigate }: CaseStudyModalProps) {
  const [sliderPercent, setSliderPercent] = useState(50);

  useEffect(() => {
    setSliderPercent(50);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNavigate('next');
      if (e.key === 'ArrowLeft') onNavigate('prev');
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose, onNavigate]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141414]/45 p-3 backdrop-blur-[3px] sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
    >
      <div
        className="modal-rise relative flex max-h-[92vh] w-full max-w-[1040px] flex-col overflow-hidden rounded-xl bg-white shadow-[0_32px_90px_-24px_rgba(0,0,0,0.35)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar inside modal */}
        <div className="flex items-center justify-between border-b border-neutral-200/80 px-5 py-4 sm:px-8">
          <div className="truncate text-[13px] text-neutral-500">
            <span className="font-medium text-neutral-900">{project.company}</span>
            <span aria-hidden="true" className="mx-1.5 text-neutral-300">
              ·
            </span>
            <span>{project.discipline}</span>
            <span aria-hidden="true" className="mx-1.5 text-neutral-300">
              ·
            </span>
            <span className="tabular-nums">{project.year}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-neutral-200 text-neutral-700 transition-colors hover:border-neutral-400 hover:text-neutral-950"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable editorial content */}
        <div className="overflow-y-auto px-5 py-8 sm:px-10 sm:py-10">
          <div className="max-w-3xl">
            <h2
              id="case-study-title"
              className="font-display text-[clamp(1.85rem,3.4vw,2.75rem)] font-light leading-[1.12] tracking-[-0.03em] text-[#141414]"
            >
              {project.title}
            </h2>
            <p className="mt-4 text-[16px] leading-[1.6] text-neutral-600">{project.summary}</p>
          </div>

          {/* Unboxed tabular impact & meta strip */}
          <div className="mt-8 grid grid-cols-2 gap-6 border-y border-neutral-200/80 py-5 sm:grid-cols-5">
            <div>
              <div className="text-[12px] text-neutral-400">Role</div>
              <div className="mt-1 text-[13.5px] font-medium text-neutral-900">{project.role}</div>
            </div>
            <div>
              <div className="text-[12px] text-neutral-400">Timeline</div>
              <div className="mt-1 text-[13.5px] font-medium text-neutral-900 tabular-nums">
                {project.timeline}
              </div>
            </div>
            {project.metrics.map((metric) => (
              <div key={metric.label}>
                <div className="text-[12px] text-neutral-400">{metric.label}</div>
                <div className="mt-1 font-display text-[20px] font-medium tabular-nums text-[#141414]">
                  {metric.value}
                </div>
              </div>
            ))}
          </div>

          {/* Interactive preview framed with pixel matte */}
          <div
            className="relative mt-8 overflow-hidden rounded-lg p-5 sm:p-8"
            style={{ backgroundColor: project.frameBg }}
          >
            <PixelMatteBackdrop
              paletteName={project.palette}
              seed={900 + project.title.length * 13}
              bgColor={project.frameBg}
            />
            <div className="relative z-10 mx-auto h-[290px] w-full max-w-[740px] sm:h-[330px]">
              <ProjectMockupRenderer type={project.mockupType} />
            </div>
          </div>

          {/* Editorial Narrative */}
          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-neutral-900">
                01. The friction
              </h3>
              <p className="mt-2 text-[14px] leading-[1.65] text-neutral-600">{project.problem}</p>
            </div>
            <div>
              <h3 className="font-display text-[15px] font-semibold text-neutral-900">
                02. Design direction
              </h3>
              <p className="mt-2 text-[14px] leading-[1.65] text-neutral-600">{project.approach}</p>
            </div>
            <div>
              <h3 className="font-display text-[15px] font-semibold text-neutral-900">
                03. Measurable outcome
              </h3>
              <p className="mt-2 text-[14px] leading-[1.65] text-neutral-600">{project.outcome}</p>
            </div>
          </div>

          {/* Interactive Before / After Comparison Slider */}
          <div className="mt-12 border-t border-neutral-200/80 pt-8">
            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h3 className="font-display text-[18px] font-medium text-neutral-900">
                  Before &amp; after shift
                </h3>
                <p className="text-[13px] text-neutral-500">
                  Drag the slider to compare the earlier workflow against the shipped experience.
                </p>
              </div>
              <label className="flex items-center gap-3 text-[12px] text-neutral-500">
                <span>Compare</span>
                <input
                  type="range"
                  min={15}
                  max={85}
                  value={sliderPercent}
                  onChange={(e) => setSliderPercent(Number(e.target.value))}
                  data-cursor="drag"
                  aria-label="Compare before and after workflow"
                  className="h-1.5 w-36 accent-[#141414]"
                />
              </label>
            </div>

            <div className="relative overflow-hidden rounded-lg border border-neutral-200/90 bg-[#FAFAF8]">
              <div className="grid grid-cols-1 sm:grid-cols-2">
                <div
                  className="p-6 transition-opacity duration-200"
                  style={{ opacity: sliderPercent < 30 ? 0.55 : 1 }}
                >
                  <div className="text-[12px] font-medium text-neutral-400">
                    Before · {project.beforeLabel}
                  </div>
                  <ul className="mt-3 space-y-2.5 text-[13.5px] leading-snug text-neutral-600">
                    {project.beforePoints.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5">
                        <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-neutral-300" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div
                  className="border-t border-neutral-200/80 p-6 transition-colors duration-200 sm:border-t-0 sm:border-l"
                  style={{
                    backgroundColor: sliderPercent > 50 ? '#FFFFFF' : '#F4F3EF',
                  }}
                >
                  <div className="text-[12px] font-medium text-[#3F6248]">
                    After · {project.afterLabel}
                  </div>
                  <ul className="mt-3 space-y-2.5 text-[13.5px] leading-snug text-neutral-800">
                    {project.afterPoints.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5">
                        <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3F6248]" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              {/* Visual slider balance indicator bar */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 hidden w-px bg-[#141414]/40 sm:block"
                style={{ left: `${sliderPercent}%` }}
              />
            </div>
          </div>

          {/* Craft details */}
          <div className="mt-8 grid grid-cols-1 gap-4 border-t border-neutral-200/80 pt-7 sm:grid-cols-3">
            {project.highlights.map((item) => (
              <p key={item} className="text-[13px] leading-relaxed text-neutral-600">
                {item}
              </p>
            ))}
          </div>
        </div>

        {/* Footer nav */}
        <div className="flex items-center justify-between border-t border-neutral-200/80 bg-[#FAFAF9] px-5 py-4 sm:px-8">
          <button
            type="button"
            onClick={() => onNavigate('prev')}
            className="inline-flex items-center gap-2 text-[13.5px] font-medium text-neutral-700 transition-colors hover:text-[#141414]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Previous project</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('next')}
            className="inline-flex items-center gap-2 text-[13.5px] font-medium text-neutral-900 transition-colors hover:text-[#B4543F]"
          >
            <span>Next project</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
