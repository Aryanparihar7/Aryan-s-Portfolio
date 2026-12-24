import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';

interface OpenPackExperimentShowcaseProps {
  videoSrc: string;
  posterSrc?: string;
}

interface VideoChapter {
  id: 'overview' | 'bay' | 'release' | 'wireless' | 'prototype';
  time: number;
  label: string;
  stamp: string;
  title: string;
  detail: string;
}

const CHAPTERS: VideoChapter[] = [
  {
    id: 'overview',
    time: 0,
    label: 'Overview',
    stamp: '00:00',
    title: 'Keep the battery. Change the device.',
    detail: 'Standardized OpenPack cartridge paired with a clean alloy laptop deck.',
  },
  {
    id: 'bay',
    time: 3.2,
    label: 'Flush bay',
    stamp: '00:03',
    title: 'Flush by design.',
    detail: '0.3 mm hairline seam and keyed asymmetric rails prevent reversed insertion.',
  },
  {
    id: 'release',
    time: 6.5,
    label: 'Fail-safe eject',
    stamp: '00:06',
    title: 'Impossible to remove by accident.',
    detail: 'After shutdown, press & slide the recessed latch to lift clear of shrouded contacts.',
  },
  {
    id: 'wireless',
    time: 10.0,
    label: 'OpenPack 5',
    stamp: '00:10',
    title: 'Snaps on. Charges wirelessly.',
    detail: 'Magnetic lid ring aligns OpenPack 5 for cable-free top-up while asleep.',
  },
  {
    id: 'prototype',
    time: 12.2,
    label: 'Prototype',
    stamp: '00:12',
    title: 'Try it yourself.',
    detail: 'Interactive orbit, shutdown interlock, latch slide, and magnetic snap-on demo.',
  },
];

function getActiveChapterIndex(time: number): number {
  let idx = 0;
  for (let i = 0; i < CHAPTERS.length; i++) {
    if (time >= CHAPTERS[i].time) idx = i;
  }
  return idx;
}

export function OpenPackExperimentShowcase({
  videoSrc,
  posterSrc = '/assets/aistudio/openpack_v2_poster.jpg',
}: OpenPackExperimentShowcaseProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const timeLabelRef = useRef<HTMLSpanElement>(null);
  const rangeInputRef = useRef<HTMLInputElement>(null);
  const activeIdxRef = useRef(0);

  const [isPlaying, setIsPlaying] = useState(true);
  const [activeIdx, setActiveIdx] = useState(0);
  const [duration, setDuration] = useState(17.87);

  const activeChapter = CHAPTERS[activeIdx];

  // Drive progress bar via rAF + GPU transform directly so React never re-renders on every video frame.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      v.pause();
      setIsPlaying(false);
    }

    let rafId = 0;
    const syncFrame = () => {
      const t = v.currentTime || 0;
      const d = Number.isFinite(v.duration) && v.duration > 0 ? v.duration : 17.87;
      const ratio = Math.min(1, Math.max(0, t / d));

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio})`;
      }
      if (timeLabelRef.current) {
        const secs = Math.floor(t);
        timeLabelRef.current.textContent = `0:${secs.toString().padStart(2, '0')}`;
      }
      if (rangeInputRef.current && document.activeElement !== rangeInputRef.current) {
        rangeInputRef.current.value = String(Math.round(ratio * 100));
      }

      const nextIdx = getActiveChapterIndex(t);
      if (nextIdx !== activeIdxRef.current) {
        activeIdxRef.current = nextIdx;
        setActiveIdx(nextIdx);
      }

      if (!v.paused && !v.ended) {
        rafId = requestAnimationFrame(syncFrame);
      }
    };

    const onPlay = () => {
      setIsPlaying(true);
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(syncFrame);
    };
    const onPause = () => {
      setIsPlaying(false);
      cancelAnimationFrame(rafId);
      syncFrame();
    };
    const onSeeked = () => syncFrame();

    v.addEventListener('play', onPlay);
    v.addEventListener('pause', onPause);
    v.addEventListener('seeked', onSeeked);
    syncFrame();
    if (!v.paused) {
      rafId = requestAnimationFrame(syncFrame);
    }

    return () => {
      cancelAnimationFrame(rafId);
      v.removeEventListener('play', onPlay);
      v.removeEventListener('pause', onPause);
      v.removeEventListener('seeked', onSeeked);
    };
  }, []);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {
        setIsPlaying(false);
      });
    } else {
      v.pause();
    }
  };

  const jumpToChapter = (chapter: VideoChapter) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = chapter.time;
    const nextIdx = getActiveChapterIndex(chapter.time);
    activeIdxRef.current = nextIdx;
    setActiveIdx(nextIdx);
    void v.play();
  };

  const handleRestart = () => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = 0;
    activeIdxRef.current = 0;
    setActiveIdx(0);
    void v.play();
  };

  const handleScrub = (nextPct: number) => {
    const v = videoRef.current;
    if (!v) return;
    const d = Number.isFinite(v.duration) && v.duration > 0 ? v.duration : duration;
    v.currentTime = (nextPct / 100) * d;
  };

  const isRelease = activeChapter.id === 'release';
  const isBay = activeChapter.id === 'bay';
  const isWireless = activeChapter.id === 'wireless';
  const isPrototype = activeChapter.id === 'prototype';

  return (
    <div className="mt-8 rounded-2xl border border-neutral-200/90 bg-[#F5F4EF] p-4 sm:p-6">
      {/* Header strip */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-neutral-500">
            OpenPack · Motion Prototype
          </p>
          <p className="mt-0.5 text-[13.5px] font-medium text-[#141414]">
            {activeChapter.stamp} — {activeChapter.title}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause prototype video' : 'Play prototype video'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-neutral-300 bg-white text-[#141414] transition-colors hover:border-[#141414]"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={handleRestart}
            aria-label="Replay prototype video"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-700 transition-colors hover:border-[#141414] hover:text-[#141414]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Optimized 720p faststart MP4 video (~2 MB instead of 44 MB) */}
      <div className="relative overflow-hidden rounded-xl border border-black/10 bg-[#ECEAE4] shadow-[0_18px_40px_-20px_rgba(20,20,20,0.3)]">
        <video
          ref={videoRef}
          src={videoSrc}
          poster={posterSrc}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onClick={togglePlay}
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (Number.isFinite(d) && d > 0) setDuration(d);
          }}
          className="block aspect-video w-full cursor-pointer object-cover"
          style={{ willChange: 'transform', transform: 'translateZ(0)' }}
          aria-label="OpenPack interchangeable laptop battery prototype demo video"
        />

        {/* Minimal synced chapter label */}
        <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2 rounded-full bg-white/92 px-2.5 py-1 font-mono text-[10.5px] font-medium uppercase tracking-[0.08em] text-[#141414] shadow-sm">
          <span
            className={`h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
              isRelease
                ? 'bg-[#D95B26]'
                : isWireless
                  ? 'bg-[#2563EB]'
                  : isBay || isPrototype
                    ? 'bg-[#3F6248]'
                    : 'bg-[#141414]'
            }`}
          />
          <span>{activeChapter.label}</span>
        </div>

        {/* GPU-composited progress hairline */}
        <div className="absolute inset-x-0 bottom-0 h-1 overflow-hidden bg-black/10">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-[#141414]"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </div>

      {/* Scrubbable range bar */}
      <div className="mt-3 flex items-center gap-3">
        <span
          ref={timeLabelRef}
          className="w-9 font-mono text-[11px] tabular-nums text-neutral-500"
        >
          0:00
        </span>
        <input
          ref={rangeInputRef}
          type="range"
          min={0}
          max={100}
          defaultValue={0}
          onChange={(e) => handleScrub(Number(e.target.value))}
          aria-label="Scrub prototype video timeline"
          className="h-1 flex-1 cursor-pointer accent-[#141414]"
        />
        <span className="w-9 text-right font-mono text-[11px] tabular-nums text-neutral-500">
          {`0:${Math.round(duration).toString().padStart(2, '0')}`}
        </span>
      </div>

      {/* Interactive 5-Chapter Selector */}
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {CHAPTERS.map((chapter, idx) => {
          const active = idx === activeIdx;
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => jumpToChapter(chapter)}
              className={`rounded-xl border p-2.5 text-left transition-all duration-200 ${
                active
                  ? 'border-[#141414] bg-white shadow-[0_6px_16px_-12px_rgba(20,20,20,0.4)]'
                  : 'border-neutral-200/90 bg-white/60 hover:border-neutral-400 hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.06em] text-neutral-500">
                <span>{chapter.stamp}</span>
                <span>0{idx + 1}</span>
              </div>
              <p className="mt-1 text-[12.5px] font-medium leading-tight text-[#141414]">
                {chapter.label}
              </p>
            </button>
          );
        })}
      </div>

      {/* Active chapter detail + animated mechanical schematic */}
      <div className="mt-3.5 flex flex-col items-start justify-between gap-4 rounded-xl border border-neutral-200/80 bg-white px-4 py-3.5 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-neutral-400">
            {activeChapter.stamp} · {activeChapter.label}
          </p>
          <p className="mt-0.5 text-[13px] leading-[1.5] text-neutral-700">
            {activeChapter.detail}
          </p>
        </div>

        {/* Animated miniature cartridge bay SVG */}
        <div
          aria-hidden="true"
          className="relative flex h-[54px] w-[154px] shrink-0 items-end justify-center rounded-lg border border-neutral-200 bg-[#F7F6F2] px-3 pb-2"
        >
          {/* Gold shrouded contacts */}
          <div className="flex items-center gap-1.5 pb-[1px]">
            <span className="h-1.5 w-2 rounded-[1px] bg-[#C9A255]" />
            <span className="h-1.5 w-2 rounded-[1px] bg-[#C9A255]" />
            <span className="h-1.5 w-2 rounded-[1px] bg-[#C9A255]" />
            <span className="h-1.5 w-2 rounded-[1px] bg-[#C9A255]" />
          </div>

          {/* Recessed orange latch */}
          <span
            className="absolute bottom-2 left-2.5 h-2 w-4 rounded-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              backgroundColor: isRelease ? '#D95B26' : '#B9B5AB',
              transform: isRelease ? 'translateX(-3px) scaleX(0.9)' : 'translateX(0px)',
            }}
          />

          {/* Sliding / lifting / magnetic OpenPack cartridge */}
          <div
            className="absolute bottom-[13px] left-1/2 flex h-[22px] w-[92px] -translate-x-1/2 items-center justify-between rounded-[5px] border border-neutral-300 bg-gradient-to-b from-white to-[#ECEBE6] px-2 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              transform: isRelease
                ? 'translate(-50%, -15px) rotate(-2deg)'
                : isWireless
                  ? 'translate(-50%, -10px)'
                  : isBay
                    ? 'translate(-50%, -2px)'
                    : 'translate(-50%, 0px)',
              boxShadow: isWireless
                ? '0 0 0 2px rgba(37,99,235,0.22), 0 8px 16px -8px rgba(37,99,235,0.3)'
                : isRelease
                  ? '0 10px 16px -8px rgba(20,20,20,0.28)'
                  : '0 2px 4px rgba(20,20,20,0.08)',
            }}
          >
            <span className="font-mono text-[8px] font-semibold tracking-wider text-neutral-600">
              OP·5
            </span>
            <span
              className="h-1.5 w-1.5 rounded-full transition-colors duration-300"
              style={{
                backgroundColor: isRelease
                  ? '#D95B26'
                  : isWireless
                    ? '#2563EB'
                    : '#3F6248',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
