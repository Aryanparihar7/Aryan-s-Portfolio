import { useEffect, useRef, useState } from 'react';
import { Columns2, Pause, Play, SlidersHorizontal } from 'lucide-react';

type ViewMode = 'motion' | 'compare' | 'pair';

interface LockScreenExperimentShowcaseProps {
  beforeSrc: string;
  afterSrc: string;
}

const CALLOUTS = {
  before: [
    {
      label: 'Overlay hides wallpaper',
      detail: 'Frosted sheet occupies the center focal area.',
      top: '38%',
    },
    {
      label: 'Stacked alerts',
      detail: 'Missed call and WhatsApp push controls upward.',
      top: '60%',
    },
  ],
  after: [
    {
      label: 'Wallpaper revealed',
      detail: 'Dismissing alerts restores the full artwork.',
      top: '48%',
    },
    {
      label: 'Thumb-zone media',
      detail: 'Player glides down above the fingerprint ring.',
      top: '76%',
    },
  ],
};

export function LockScreenExperimentShowcase({
  beforeSrc,
  afterSrc,
}: LockScreenExperimentShowcaseProps) {
  const [mode, setMode] = useState<ViewMode>('motion');
  const [isAfter, setIsAfter] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [splitPct, setSplitPct] = useState(50);
  const draggingRef = useRef(false);
  const compareRef = useRef<HTMLDivElement>(null);

  // Subtle breathing auto-loop for the motion showcase (pauses on user interaction or reduced motion)
  useEffect(() => {
    if (mode !== 'motion' || !isPlaying) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setIsAfter((prev) => !prev);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [mode, isPlaying]);

  const updateSplitFromClientX = (clientX: number) => {
    const el = compareRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.max(4, Math.min(96, pct)));
  };

  return (
    <div className="mt-8 rounded-2xl border border-neutral-200/90 bg-[#F7F7F5] p-5 sm:p-6">
      {/* Top toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200/80 pb-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-neutral-500">
            Interactive Prototype
          </p>
          <p className="mt-0.5 text-[13.5px] font-medium text-[#141414]">
            {mode === 'motion'
              ? isAfter
                ? '02 · Wallpaper-first state'
                : '01 · Notifications expanded'
              : mode === 'compare'
                ? 'Drag to peel before & after'
                : 'Before vs. after layout'}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Experiment preview mode"
          className="inline-flex items-center gap-1 rounded-lg border border-neutral-200/90 bg-white p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'motion'}
            onClick={() => setMode('motion')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors ${
              mode === 'motion'
                ? 'bg-[#141414] text-white'
                : 'text-neutral-600 hover:text-[#141414]'
            }`}
          >
            <Play className="h-3 w-3" />
            <span>Motion</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'compare'}
            onClick={() => setMode('compare')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors ${
              mode === 'compare'
                ? 'bg-[#141414] text-white'
                : 'text-neutral-600 hover:text-[#141414]'
            }`}
          >
            <SlidersHorizontal className="h-3 w-3" />
            <span>Wipe</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'pair'}
            onClick={() => setMode('pair')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors ${
              mode === 'pair'
                ? 'bg-[#141414] text-white'
                : 'text-neutral-600 hover:text-[#141414]'
            }`}
          >
            <Columns2 className="h-3 w-3" />
            <span>Pair</span>
          </button>
        </div>
      </div>

      {/* Motion Mode: Single interactive phone transitioning smoothly between both real screenshots */}
      {mode === 'motion' && (
        <div className="mt-6 grid grid-cols-1 items-center gap-6 sm:grid-cols-[248px_1fr]">
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setIsAfter((prev) => !prev);
            }}
            aria-label={
              isAfter
                ? 'Show expanded notifications state'
                : 'Dismiss notifications to reveal wallpaper state'
            }
            className="group relative mx-auto aspect-[9/19.5] w-[238px] overflow-hidden rounded-[34px] border-[7px] border-[#161616] bg-[#EDEDEB] shadow-[0_24px_50px_-18px_rgba(20,20,20,0.32)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.015] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#141414]"
          >
            {/* Before screen */}
            <img
              src={beforeSrc}
              alt="Android lock screen before collapsing notifications"
              className="absolute inset-0 h-full w-full object-cover object-top transition-all duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                opacity: isAfter ? 0 : 1,
                transform: isAfter ? 'scale(0.985) translateY(8px)' : 'scale(1) translateY(0px)',
              }}
            />

            {/* After screen */}
            <img
              src={afterSrc}
              alt="Android lock screen after collapsing notifications to reveal wallpaper and lower the media player"
              className="absolute inset-0 h-full w-full object-cover object-top transition-all duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                opacity: isAfter ? 1 : 0,
                transform: isAfter ? 'scale(1) translateY(0px)' : 'scale(1.02) translateY(-6px)',
              }}
            />

            {/* Subtle top-down scan sheen during transition */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white/35 via-white/10 to-transparent transition-transform duration-[950ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transform: isAfter ? 'translateY(420%)' : 'translateY(-100%)',
                opacity: 0.7,
              }}
            />

            {/* Pulsing Nothing-inspired tap indicator right near the dismiss 'X' icon */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#141414]/45 bg-white/40 backdrop-blur-[1px] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                left: isAfter ? '88%' : '87%',
                top: isAfter ? '63%' : '33.5%',
              }}
            >
              <span className="h-2 w-2 animate-ping rounded-full bg-[#141414]/60" />
            </span>

            {/* Minimal speaker notch */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2 left-1/2 h-1 w-12 -translate-x-1/2 rounded-full bg-black/15"
            />
          </button>

          {/* Synchronized motion timeline & callouts */}
          <div className="space-y-4">
            <div className="space-y-3">
              {(isAfter ? CALLOUTS.after : CALLOUTS.before).map((note, idx) => (
                <div
                  key={note.label}
                  className="rounded-xl border border-neutral-200/80 bg-white p-3.5 transition-all duration-500"
                >
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-neutral-400">
                    {isAfter ? 'After' : 'Before'} · 0{idx + 1}
                  </p>
                  <p className="mt-1 text-[14px] font-medium text-[#141414]">{note.label}</p>
                  <p className="mt-0.5 text-[13px] leading-[1.5] text-neutral-600">{note.detail}</p>
                </div>
              ))}
            </div>

            {/* Interactive state toggles */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setIsAfter(false);
                }}
                className={`rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors ${
                  !isAfter
                    ? 'border-[#141414] bg-[#141414] text-white'
                    : 'border-neutral-300 bg-white text-neutral-700 hover:border-[#141414]'
                }`}
              >
                Notifications open
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setIsAfter(true);
                }}
                className={`rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors ${
                  isAfter
                    ? 'border-[#141414] bg-[#141414] text-white'
                    : 'border-neutral-300 bg-white text-neutral-700 hover:border-[#141414]'
                }`}
              >
                Wallpaper revealed
              </button>
              <button
                type="button"
                onClick={() => setIsPlaying((prev) => !prev)}
                aria-label={isPlaying ? 'Pause transition loop' : 'Play transition loop'}
                className="ml-auto inline-flex h-8 w-8 items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-700 transition-colors hover:border-[#141414] hover:text-[#141414]"
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </button>
            </div>

            <p className="text-[12px] text-neutral-500">
              Tip: tap the phone screen to toggle the dismiss gesture directly.
            </p>
          </div>
        </div>
      )}

      {/* Wipe Compare Mode: Drag divider directly across the phone */}
      {mode === 'compare' && (
        <div className="mt-6 flex flex-col items-center gap-4">
          <div
            ref={compareRef}
            onPointerDown={(e) => {
              draggingRef.current = true;
              (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
              updateSplitFromClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (!draggingRef.current) return;
              updateSplitFromClientX(e.clientX);
            }}
            onPointerUp={() => {
              draggingRef.current = false;
            }}
            onPointerCancel={() => {
              draggingRef.current = false;
            }}
            className="relative aspect-[9/19.5] w-[258px] cursor-ew-resize select-none overflow-hidden rounded-[34px] border-[7px] border-[#161616] bg-[#EDEDEB] shadow-[0_24px_50px_-18px_rgba(20,20,20,0.32)] touch-none"
          >
            {/* Base: After */}
            <img
              src={afterSrc}
              alt="After lock screen state"
              draggable={false}
              className="absolute inset-0 h-full w-full object-cover object-top"
            />
            {/* Clipped: Before */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
            >
              <img
                src={beforeSrc}
                alt="Before lock screen state"
                draggable={false}
                className="h-full w-full object-cover object-top"
              />
            </div>

            {/* Divider line + tactile knob */}
            <div
              className="pointer-events-none absolute inset-y-0 w-[2px] -translate-x-1/2 bg-[#141414]/85 shadow-[0_0_8px_rgba(255,255,255,0.9)]"
              style={{ left: `${splitPct}%` }}
            >
              <div className="absolute top-1/2 left-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#141414]/20 bg-white shadow-md">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#141414]" />
              </div>
            </div>

            <span className="pointer-events-none absolute bottom-3 left-3 rounded bg-white/85 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#141414] backdrop-blur-sm">
              Before
            </span>
            <span className="pointer-events-none absolute right-3 bottom-3 rounded bg-[#141414]/85 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-white backdrop-blur-sm">
              After
            </span>
          </div>

          <input
            type="range"
            min={4}
            max={96}
            value={Math.round(splitPct)}
            onChange={(e) => setSplitPct(Number(e.target.value))}
            aria-label="Compare before and after lock screen"
            className="w-[240px] accent-[#141414]"
          />
        </div>
      )}

      {/* Side-by-Side Pair Mode */}
      {mode === 'pair' && (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <figure className="flex flex-col items-center gap-3">
            <div className="relative aspect-[9/19.5] w-full max-w-[218px] overflow-hidden rounded-[30px] border-[6px] border-[#161616] bg-[#EDEDEB] shadow-[0_18px_36px_-16px_rgba(20,20,20,0.28)]">
              <img
                src={beforeSrc}
                alt="Android lock screen with notifications open"
                className="h-full w-full object-cover object-top"
              />
            </div>
            <figcaption className="text-center">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-neutral-500">
                Before · Notifications Open
              </span>
            </figcaption>
          </figure>

          <figure className="flex flex-col items-center gap-3">
            <div className="relative aspect-[9/19.5] w-full max-w-[218px] overflow-hidden rounded-[30px] border-[6px] border-[#161616] bg-[#EDEDEB] shadow-[0_18px_36px_-16px_rgba(20,20,20,0.28)]">
              <img
                src={afterSrc}
                alt="Android lock screen after collapsing notifications to show wallpaper"
                className="h-full w-full object-cover object-top"
              />
            </div>
            <figcaption className="text-center">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-neutral-500">
                After · Wallpaper Revealed
              </span>
            </figcaption>
          </figure>
        </div>
      )}
    </div>
  );
}
