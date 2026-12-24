import { useEffect, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import type { CareerEntry, EssayItem } from '../data/portfolioData';
import { PixelFlowerMark } from './PixelFlowerMark';
import { RevealOnScroll } from './MotionPrimitives';
import { LockScreenExperimentShowcase } from './LockScreenExperimentShowcase';
import { OpenPackExperimentShowcase } from './OpenPackExperimentShowcase';

interface BlogAndAboutProps {
  essays: EssayItem[];
  career: CareerEntry[];
}

export function BlogAndAboutSection({ essays, career }: BlogAndAboutProps) {
  const [selectedEssay, setSelectedEssay] = useState<EssayItem | null>(null);
  const [hoveredEssayId, setHoveredEssayId] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedEssay) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedEssay(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [selectedEssay]);

  return (
    <>
      {/* Blog / Writing */}
      <section
        id="blog"
        aria-labelledby="blog-heading"
        className="mx-auto max-w-[1260px] px-6 py-24 sm:px-10 lg:px-14 lg:py-28"
      >
        <RevealOnScroll>
          <div className="mb-10 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <h2
              id="blog-heading"
              className="font-display text-[clamp(1.75rem,3vw,2.4rem)] font-light tracking-[-0.025em] text-[#141414]"
            >
              Experiments
            </h2>
            <p className="text-[14px] text-neutral-500">Hands-on explorations in interface &amp; interaction craft.</p>
          </div>
        </RevealOnScroll>

        <div className="divide-y divide-neutral-200/80 border-y border-neutral-200/80">
          {essays.map((essay, idx) => {
            const hovered = hoveredEssayId === essay.id;
            const flowerVariant = idx === 0 ? 'peach' : idx === 1 ? 'gold' : 'blue';
            return (
              <RevealOnScroll key={essay.id} delayMs={idx * 45}>
                <button
                  type="button"
                  onClick={() => setSelectedEssay(essay)}
                  onMouseEnter={() => setHoveredEssayId(essay.id)}
                  onMouseLeave={() => setHoveredEssayId(null)}
                  data-cursor="view"
                  className="group flex w-full flex-col gap-3 py-7 text-left transition-colors duration-200 hover:bg-[#FCFCFA] sm:flex-row sm:items-center sm:justify-between sm:px-3"
                >
                  <div className="flex items-center gap-4">
                    <span
                      className="hidden transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] sm:inline-flex"
                      style={{
                        opacity: hovered ? 1 : 0.25,
                        transform: hovered ? 'scale(1.1) rotate(18deg)' : 'scale(0.85) rotate(0deg)',
                      }}
                    >
                      <PixelFlowerMark size={18} variant={flowerVariant} />
                    </span>
                    <div>
                      <h3 className="font-display text-[clamp(1.15rem,1.8vw,1.45rem)] font-normal tracking-[-0.015em] text-[#141414] transition-transform duration-300 group-hover:translate-x-1">
                        {essay.title}
                      </h3>
                      <p className="mt-1 max-w-[58ch] text-[14px] text-neutral-500">
                        {essay.excerpt}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-4 text-[13px] text-neutral-500">
                    <span>
                      {essay.topic}
                      <span aria-hidden="true" className="mx-1.5 text-neutral-300">
                        ·
                      </span>
                      {essay.readTime}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-neutral-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#141414]" />
                  </div>
                </button>
              </RevealOnScroll>
            );
          })}
        </div>
      </section>

      {/* About */}
      <section
        id="about"
        aria-labelledby="about-heading"
        className="border-t border-neutral-200/80"
      >
        <div className="mx-auto max-w-[1260px] px-6 py-24 sm:px-10 lg:px-14 lg:py-28">
          <RevealOnScroll>
            <div className="max-w-[68ch]">
              <h2
                id="about-heading"
                className="font-display text-[clamp(1.75rem,3vw,2.4rem)] font-light tracking-[-0.025em] text-[#141414]"
              >
                About
              </h2>
              <p className="mt-5 font-serif text-[clamp(1.2rem,2vw,1.5rem)] leading-[1.48] font-normal italic text-neutral-800">
                “The first step to thinking clearly is to question what we think we know about the past.
                <br />
                That&apos;s where I start.”
              </p>
              <p className="mt-6 text-[15px] leading-[1.7] text-neutral-600">
                A product designer with a background in computer applications and a curiosity about how people experience technology. Who enjoy stepping back before opening Figma: understands the problem, the people involved, and the constraints behind it. From there, Who work towards clear user journeys, thoughtful interactions, and interfaces that feel simple and MINIMAL. Who particularly drawn to products that make complicated things feel effortless.
              </p>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* Essay Reading Drawer */}
      {selectedEssay && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#141414]/45"
          onClick={() => setSelectedEssay(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="essay-drawer-title"
        >
          <div
            className="modal-rise flex h-full w-full max-w-[720px] flex-col bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-neutral-200/80 px-6 py-4 sm:px-8">
              <div className="text-[12.5px] text-neutral-500">
                <span>{selectedEssay.topic}</span>
                <span aria-hidden="true" className="mx-1.5 text-neutral-300">
                  ·
                </span>
                <span>{selectedEssay.date}</span>
                <span aria-hidden="true" className="mx-1.5 text-neutral-300">
                  ·
                </span>
                <span>{selectedEssay.readTime}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEssay(null)}
                aria-label="Close experiment"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 text-neutral-700 transition-colors hover:border-neutral-400 hover:text-[#141414]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <article className="overflow-y-auto px-6 py-10 sm:px-10">
              <h2
                id="essay-drawer-title"
                className="font-display text-[clamp(1.7rem,3vw,2.2rem)] font-light leading-[1.18] tracking-[-0.025em] text-[#141414]"
              >
                {selectedEssay.title}
              </h2>

              {selectedEssay.showcaseImages && (
                <LockScreenExperimentShowcase
                  beforeSrc={selectedEssay.showcaseImages.before}
                  afterSrc={selectedEssay.showcaseImages.after}
                />
              )}

              {selectedEssay.showcaseVideo && (
                <OpenPackExperimentShowcase videoSrc={selectedEssay.showcaseVideo} />
              )}

              {selectedEssay.sections ? (
                <div className="mt-9 space-y-8 text-[15.5px] leading-[1.75] text-neutral-700">
                  {selectedEssay.sections.map((section) => (
                    <section key={section.heading}>
                      <h3 className="font-display text-[19px] font-medium tracking-[-0.015em] text-[#141414]">
                        {section.heading}
                      </h3>
                      <div className="mt-3 space-y-4">
                        {section.paragraphs.map((p) => (
                          <p key={p.slice(0, 28)}>{p}</p>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              ) : (
                <div className="mt-8 space-y-5 text-[16px] leading-[1.75] text-neutral-700">
                  {selectedEssay.paragraphs.map((p) => (
                    <p key={p.slice(0, 24)}>{p}</p>
                  ))}
                </div>
              )}
            </article>
          </div>
        </div>
      )}
    </>
  );
}
