import { useCallback, useEffect, useState } from 'react';
import { Check, Menu, X } from 'lucide-react';
import {
  CAREER_TIMELINE,
  DESIGNER_PROFILE,
  ESSAYS,
  PROJECTS,
  type CaseStudyItem,
} from './data/portfolioData';
import { getAdjacentProjectId } from './utils/portfolioLogic';
import { BlogAndAboutSection } from './components/BlogAndAboutSection';
import { CaseStudyModal } from './components/CaseStudyModal';
import { ContactNoteModal } from './components/ContactNoteModal';
import { CustomCursor } from './components/CustomCursor';
import { FloralMeadowCanvas } from './components/FloralMeadowCanvas';
import { createRandomMeadowPreset } from './utils/floralGenerator';
import { KineticWordLine, MagneticElement } from './components/MotionPrimitives';
import { ProjectShowcaseSection } from './components/ProjectShowcaseSection';
import { AnimatedHelloButton } from './components/AnimatedHelloButton';
import { InteractiveFooterNote } from './components/InteractiveFooterNote';

const STORAGE_KEY = 'aryan-parihar-flower-count';

function readInitialFlowerCount(): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return 0;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export default function App() {
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [canvasPulse, setCanvasPulse] = useState(false);
  const [flowerCount, setFlowerCount] = useState<number>(() =>
    typeof window !== 'undefined' ? readInitialFlowerCount() : 0
  );
  // Print fresh random botanical compositions and palettes on every page reload
  const [heroMeadowPreset] = useState(() => createRandomMeadowPreset());
  const [footerMeadowPreset] = useState(() => createRandomMeadowPreset());

  const selectedProject: CaseStudyItem | null =
    PROJECTS.find((item) => item.id === selectedProjectId) ?? null;

  const handlePlantFlower = useCallback(() => {
    setFlowerCount((prev) => {
      const next = prev + 1;
      try {
        window.localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors in private browsing
      }
      return next;
    });
  }, []);

  const handleNavigateProject = useCallback(
    (direction: 'prev' | 'next') => {
      if (!selectedProjectId) return;
      const nextId = getAdjacentProjectId(PROJECTS, selectedProjectId, direction);
      if (nextId) setSelectedProjectId(nextId);
    },
    [selectedProjectId]
  );

  const handleCopyEmail = useCallback(() => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(DESIGNER_PROFILE.email).catch(() => {
        // Ignore clipboard denials
      });
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  }, []);

  const handleFocusBrush = useCallback(() => {
    setCanvasPulse(false);
    requestAnimationFrame(() => {
      setCanvasPulse(true);
      window.setTimeout(() => setCanvasPulse(false), 760);
    });
    const el = document.querySelector<HTMLCanvasElement>('[data-testid="footer-floral-canvas"]');
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, []);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrollY(y);
        setScrolled(y > 24);
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const heroParallaxY = Math.min(scrollY * 0.12, 72);
  const flowerRotation = (scrollY * 0.12) % 360;

  return (
    <div className="min-h-screen bg-white text-[#141414]">
      <CustomCursor />

      {/* Clean Top Bar: right-aligned glass nav on desktop matching reference layout */}
      <header className="pointer-events-none sticky top-0 z-40 w-full px-3 pt-3 sm:px-6 lg:px-10">
        <div
          className={`pointer-events-auto mx-auto flex h-14 max-w-[1212px] items-center justify-between gap-6 rounded-2xl border px-5 backdrop-blur-2xl backdrop-saturate-[1.85] transition-all duration-300 sm:px-7 md:ml-auto md:mr-0 md:w-fit md:justify-end md:gap-8 lg:gap-10 ${
            scrolled
              ? 'border-white/80 bg-gradient-to-b from-white/75 via-white/55 to-white/45 shadow-[0_12px_36px_-12px_rgba(20,20,20,0.14),inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-1px_0_rgba(255,255,255,0.45)] ring-1 ring-black/[0.06]'
              : 'border-white/75 bg-gradient-to-b from-white/70 via-white/48 to-white/35 shadow-[0_8px_28px_-12px_rgba(20,20,20,0.09),inset_0_1px_0_rgba(255,255,255,0.92),inset_0_-1px_0_rgba(255,255,255,0.35)] ring-1 ring-black/[0.05]'
          }`}
        >
          {/* Mobile-only brand wordmark (desktop matches screenshot with top-right nav only) */}
          <MagneticElement strength={0.18} radius={72} className="md:hidden">
            <a
              href="#top"
              className="whitespace-nowrap shrink-0 font-display text-[15px] font-medium tracking-[-0.02em] text-[#141414]"
            >
              {DESIGNER_PROFILE.name}
            </a>
          </MagneticElement>

          {/* Concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-[14px] text-neutral-600 md:mr-6 md:flex lg:mr-8"
          >
            <MagneticElement strength={0.22} radius={64}>
              <a
                href="#work"
                className="link-wipe whitespace-nowrap shrink-0 transition-colors hover:text-[#141414]"
              >
                Work
              </a>
            </MagneticElement>
            <MagneticElement strength={0.22} radius={64}>
              <a
                href="#blog"
                className="link-wipe whitespace-nowrap shrink-0 transition-colors hover:text-[#141414]"
              >
                Blog
              </a>
            </MagneticElement>
            <MagneticElement strength={0.22} radius={64}>
              <a
                href="#about"
                className="link-wipe whitespace-nowrap shrink-0 transition-colors hover:text-[#141414]"
              >
                About
              </a>
            </MagneticElement>
          </nav>

          {/* Primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <MagneticElement strength={0.24} radius={76} className="hidden md:inline-flex">
              <AnimatedHelloButton />
            </MagneticElement>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="flex h-10 w-10 items-center justify-center rounded-md border border-neutral-200 text-[#141414] md:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile menu panel */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="pointer-events-auto mx-auto mt-2 max-w-[1212px] rounded-2xl border border-white/80 bg-gradient-to-b from-white/82 to-white/62 px-6 py-4 shadow-[0_16px_40px_-14px_rgba(20,20,20,0.16),inset_0_1px_0_rgba(255,255,255,0.95)] ring-1 ring-black/[0.06] backdrop-blur-2xl backdrop-saturate-[1.85] md:hidden"
          >
            <div className="flex flex-col gap-3 text-[15px] text-neutral-700">
              <a
                href="#work"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 font-medium text-[#141414]"
              >
                Work
              </a>
              <a
                href="#blog"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5"
              >
                Blog
              </a>
              <a
                href="#about"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5"
              >
                About
              </a>
            </div>
          </nav>
        )}
      </header>

      <main id="top">
        {/* Hero Section: Top-left headline + asymmetric lower band (left tagline, right edge-to-edge floral canvas) */}
        <section className="relative pt-8 pb-10 sm:pt-10 lg:pt-6 lg:pb-12">
          <div className="relative z-10 px-6 sm:px-10 lg:px-14">
            <h1 className="max-w-[980px] font-display text-[clamp(2.65rem,6vw,5.15rem)] font-light leading-[1.06] tracking-[-0.024em] text-[#141414]">
              <KineticWordLine text={DESIGNER_PROFILE.headlineLine1} seedOffset={0} />
              <br />
              <KineticWordLine text={DESIGNER_PROFILE.headlineLine2} seedOffset={5} />
            </h1>
          </div>

          <div className="relative mt-8 flex w-full flex-col gap-6 lg:mt-14 lg:flex-row lg:items-start lg:gap-0">
            {/* Left column: serene open space with intro copy */}
            <div className="relative z-10 shrink-0 px-6 sm:px-10 lg:w-[27%] lg:pt-10 lg:pr-8 lg:pl-14 xl:w-[25%]">
              <p className="max-w-[22ch] font-serif text-[20px] leading-[1.48] font-normal italic text-neutral-700 sm:text-[22px]">
                {DESIGNER_PROFILE.heroTagline}
              </p>
            </div>

            {/* Right column: Interactive Pixel-Art Floral Meadow Canvas bleeding to the right viewport edge */}
            <div
              className="relative h-[340px] w-full min-w-0 sm:h-[420px] lg:h-[500px] lg:flex-1"
              style={{
                transform: `translate3d(0, ${heroParallaxY.toFixed(1)}px, 0)`,
                willChange: 'transform',
              }}
            >
              <FloralMeadowCanvas
                variant="hero"
                seed={heroMeadowPreset.seed}
                paletteName={heroMeadowPreset.paletteName}
                fadePlanted
                onPlantFlower={handlePlantFlower}
                testId="hero-floral-canvas"
                ariaLabel="Interactive pixel-art floral meadow. Sweep to part the petals, or click and drag to paint fading blossoms."
              />
            </div>
          </div>
        </section>

        {/* Projects Showcase */}
        <ProjectShowcaseSection
          projects={PROJECTS}
          scrollRotation={flowerRotation}
          onSelectProject={(project) => setSelectedProjectId(project.id)}
          onAccentFlowerClick={handlePlantFlower}
        />

        {/* Blog Essays & About Timeline */}
        <BlogAndAboutSection essays={ESSAYS} career={CAREER_TIMELINE} />
      </main>

      {/* Iconic "Hey Folks!" Footer: Full 100%-width living garden canvas with the whole text block inside */}
      <footer id="say-hello" className="relative border-t border-neutral-200/80 bg-white pt-10">
        <div className="mx-auto max-w-[1260px] px-6 sm:px-10 lg:px-14">
          <div className="flex flex-col gap-3 border-b border-neutral-200/80 pb-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[14px] text-neutral-600">{DESIGNER_PROFILE.tagline}</p>
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="link-wipe-solid w-fit text-[13.5px] font-medium text-[#141414]"
            >
              Send a note
            </button>
          </div>
        </div>

        {/* 100%-width living garden canvas with the entire "Hey Folks!" block inside */}
        <div
          className={`relative mt-4 min-h-[540px] w-full overflow-hidden sm:min-h-[480px] lg:h-[470px] ${
            canvasPulse ? 'canvas-spotlight-pulse' : ''
          }`}
        >
          <div className="absolute inset-0">
            <FloralMeadowCanvas
              variant="footer"
              seed={footerMeadowPreset.seed}
              paletteName={footerMeadowPreset.paletteName}
              fadePlanted
              onPlantFlower={handlePlantFlower}
              testId="footer-floral-canvas"
              ariaLabel="Interactive pixel-art garden canvas with grass and flowers growing from the bottom. Sweep to part the meadow, or click and drag to paint fading blossoms."
            />
          </div>

          {/* "Hey Folks!" full div floating cleanly inside the garden canvas (links/buttons clickable, open space paints!) */}
          <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-[1260px] flex-col justify-start gap-8 px-6 pt-9 pb-52 sm:justify-between sm:gap-10 sm:px-10 sm:pt-12 sm:pb-16 lg:px-14 lg:pt-12 lg:pb-14">
            <div className="max-w-[440px]">
              <MagneticElement strength={0.14} radius={180} className="pointer-events-auto inline-flex">
                <button
                  type="button"
                  onClick={() => setContactOpen(true)}
                  className="whitespace-nowrap text-left font-display text-[clamp(3.15rem,6.6vw,5.4rem)] font-semibold leading-[0.98] tracking-[-0.04em] text-[#141414] transition-colors duration-300 hover:text-[#B4543F]"
                >
                  Hey Folks!
                </button>
              </MagneticElement>

              <InteractiveFooterNote
                onOpenNote={() => setContactOpen(true)}
                onFocusBrush={handleFocusBrush}
              />

              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[13.5px] text-neutral-700">
                <a
                  href={DESIGNER_PROFILE.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="link-wipe pointer-events-auto font-medium text-[#141414] hover:text-[#B4543F]"
                >
                  LinkedIn
                </a>
                <a
                  href="https://x.com"
                  target="_blank"
                  rel="noreferrer"
                  className="link-wipe pointer-events-auto font-medium text-[#141414] hover:text-[#B4543F]"
                >
                  X
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  data-cursor="copy"
                  className="pointer-events-auto inline-flex items-center gap-1.5 font-medium text-[#141414] transition-colors hover:text-[#B4543F]"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#3F6248]" />
                      <span>Copied email</span>
                    </>
                  ) : (
                    <span>{DESIGNER_PROFILE.email}</span>
                  )}
                </button>
              </div>
            </div>

            <div className="w-fit rounded-sm bg-white/80 px-1.5 py-0.5 text-[13px] font-medium text-[#2E3A30] shadow-[0_0_18px_10px_rgba(255,255,255,0.88)]">
              made with Thought
            </div>
          </div>
        </div>
      </footer>

      <CaseStudyModal
        project={selectedProject}
        onClose={() => setSelectedProjectId(null)}
        onNavigate={handleNavigateProject}
      />

      <ContactNoteModal open={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
