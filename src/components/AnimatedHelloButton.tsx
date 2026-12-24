import { useCallback, useEffect, useRef, useState } from 'react';

export interface HelloGreeting {
  text: string;
  lang: string;
  label: string;
  script?: boolean;
}

export const HELLO_GREETINGS: readonly HelloGreeting[] = [
  { text: 'hello', lang: 'en', label: 'English', script: true },
  { text: 'bonjour', lang: 'fr', label: 'French', script: true },
  { text: 'hallo', lang: 'de', label: 'German', script: true },
  { text: 'こんにちは', lang: 'ja', label: 'Japanese', script: false },
  { text: 'नमस्ते', lang: 'hi', label: 'Hindi', script: false },
];

type AnimPhase = 'idle' | 'erasing' | 'writing' | 'excited';

const ROTATE_INTERVAL_MS = 10_000;
const ERASE_DURATION_MS = 820;
const WRITE_DURATION_MS = 960;
const EXCITED_DURATION_MS = 1850;

function ChibiAnimeDoll({ phase, hovered }: { phase: AnimPhase; hovered: boolean }) {
  const isExcited = phase === 'excited';
  const isErasing = phase === 'erasing';
  const isWriting = phase === 'writing';
  const isWaving = phase === 'idle' && hovered;

  return (
    <svg
      viewBox="0 0 44 44"
      className="h-[40px] w-[40px] drop-shadow-[0_3px_6px_rgba(20,20,20,0.22)]"
      aria-hidden="true"
    >
      {/* Back hair buns with cute peach ribbons */}
      <circle cx="11" cy="12" r="5.5" fill="#3B2922" />
      <circle cx="33" cy="12" r="5.5" fill="#3B2922" />
      {/* Ribbons */}
      <path d="M9.5 16.5 L6.5 14 L9 12.5 Z" fill="#E98F73" />
      <path d="M34.5 16.5 L37.5 14 L35 12.5 Z" fill="#E98F73" />

      {/* Little pastel sweater torso */}
      <path
        d="M15 31 C15 26.5 29 26.5 29 31 L30 41 L14 41 Z"
        fill="#FAF2E8"
        stroke="#3B2922"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Peach bow tie collar */}
      <path d="M18.5 30 L22 32.5 L25.5 30" fill="none" stroke="#E08266" strokeWidth="1.5" strokeLinecap="round" />

      {/* Arms depending on animation phase */}
      {isExcited ? (
        <>
          {/* Raised cheering arms! */}
          <path d="M15.5 30 L9.5 22" stroke="#FDE5D2" strokeWidth="4" strokeLinecap="round" />
          <path d="M15.5 30 L9.5 22" stroke="#3B2922" strokeWidth="0.9" strokeLinecap="round" fill="none" opacity="0.35" />
          <path d="M28.5 30 L34.5 22" stroke="#FDE5D2" strokeWidth="4" strokeLinecap="round" />
          <path d="M28.5 30 L34.5 22" stroke="#3B2922" strokeWidth="0.9" strokeLinecap="round" fill="none" opacity="0.35" />
        </>
      ) : isErasing ? (
        <>
          {/* Right arm scrubbing with cute pink eraser */}
          <path d="M27.5 31 L33 34" stroke="#FDE5D2" strokeWidth="3.6" strokeLinecap="round" />
          <g transform="translate(30, 31) rotate(-18)">
            <rect x="0" y="0" width="8.5" height="5.5" rx="1.6" fill="#F4A6B8" stroke="#8C4155" strokeWidth="0.9" />
            <rect x="5" y="0" width="3.5" height="5.5" rx="1" fill="#FBE5EA" />
          </g>
        </>
      ) : isWriting ? (
        <>
          {/* Right arm gliding with golden calligraphy pen */}
          <path d="M27.5 31 L32 34" stroke="#FDE5D2" strokeWidth="3.6" strokeLinecap="round" />
          <g transform="translate(29, 26) rotate(32)">
            <rect x="0" y="0" width="3.2" height="10.5" rx="1" fill="#F2B862" stroke="#6E4A1D" strokeWidth="0.8" />
            <path d="M0 10.5 L1.6 14 L3.2 10.5 Z" fill="#FFF7E2" stroke="#6E4A1D" strokeWidth="0.7" />
          </g>
        </>
      ) : isWaving ? (
        <>
          {/* Left hand raised waving hello! */}
          <path d="M15.5 30.5 L9 24.5" stroke="#FDE5D2" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M15.5 30.5 L9 24.5" stroke="#3B2922" strokeWidth="0.85" strokeLinecap="round" fill="none" opacity="0.3" />
          <path d="M28 32 L31 36" stroke="#FDE5D2" strokeWidth="3.4" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M16 32 L13 36" stroke="#FDE5D2" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M28 32 L31 36" stroke="#FDE5D2" strokeWidth="3.4" strokeLinecap="round" />
        </>
      )}

      {/* Main head bob hair */}
      <circle cx="22" cy="20" r="11.5" fill="#3B2922" />
      {/* Warm face */}
      <circle cx="22" cy="21" r="9.4" fill="#FDE5D2" />
      {/* Soft rounded bangs */}
      <path
        d="M12.5 18.5 C13.5 11.5 30.5 11.5 31.5 18.5 C29.5 16.5 27.5 18 25.8 15.8 C24.2 17.8 20.5 17.5 18.5 15.6 C16.8 17.8 14.5 17 12.5 18.5 Z"
        fill="#3B2922"
      />
      {/* Tiny hair shine arc */}
      <path d="M17 13.5 Q22 11.5 27 13.5" fill="none" stroke="#6E5245" strokeWidth="1.2" strokeLinecap="round" />

      {/* Rosy blush cheeks (brighter when excited!) */}
      <ellipse
        cx="16.4"
        cy="23.4"
        rx={isExcited ? 2.6 : 2}
        ry={isExcited ? 1.5 : 1.15}
        fill={isExcited ? '#F28B8B' : '#F6B1B1'}
        opacity={isExcited ? 0.92 : 0.72}
      />
      <ellipse
        cx="27.6"
        cy="23.4"
        rx={isExcited ? 2.6 : 2}
        ry={isExcited ? 1.5 : 1.15}
        fill={isExcited ? '#F28B8B' : '#F6B1B1'}
        opacity={isExcited ? 0.92 : 0.72}
      />

      {/* Expressive Anime Eyes */}
      {isExcited ? (
        <>
          <path d="M16 20.5 Q18 17.8 20 20.5" fill="none" stroke="#2D1E18" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M24 20.5 Q26 17.8 28 20.5" fill="none" stroke="#2D1E18" strokeWidth="1.7" strokeLinecap="round" />
          {/* Happy open cheering smile */}
          <path d="M19.8 24.4 Q22 27.6 24.2 24.4 Z" fill="#E87A7A" />
        </>
      ) : isErasing ? (
        <>
          {/* Focused concentrated eyes */}
          <ellipse cx="18" cy="20.6" rx="1.6" ry="1.8" fill="#2D1E18" />
          <ellipse cx="26" cy="20.6" rx="1.6" ry="1.8" fill="#2D1E18" />
          <circle cx="17.5" cy="19.9" r="0.6" fill="#FFFFFF" />
          <circle cx="25.5" cy="19.9" r="0.6" fill="#FFFFFF" />
          <path d="M20.4 24.8 Q22 23.6 23.6 24.8" fill="none" stroke="#6E3B33" strokeWidth="1.2" strokeLinecap="round" />
        </>
      ) : (
        <>
          {/* Big sparkling anime eyes */}
          <ellipse cx="18" cy="20.6" rx="2.05" ry="2.35" fill="#2D1E18" />
          <ellipse cx="26" cy="20.6" rx="2.05" ry="2.35" fill="#2D1E18" />
          <circle cx="17.3" cy="19.6" r="0.85" fill="#FFFFFF" />
          <circle cx="25.3" cy="19.6" r="0.85" fill="#FFFFFF" />
          <circle cx="18.7" cy="21.5" r="0.45" fill="#FFE6C9" />
          <circle cx="26.7" cy="21.5" r="0.45" fill="#FFE6C9" />
          <path d="M20.2 24.4 Q22 26.2 23.8 24.4" fill="none" stroke="#6E3B33" strokeWidth="1.2" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

const BURST_PARTICLES = [
  { tx: '-34px', ty: '-4px', color: '#F2B862', shape: 'star', delay: '0ms' },
  { tx: '-46px', ty: '18px', color: '#F4A6B8', shape: 'heart', delay: '40ms' },
  { tx: '-24px', ty: '32px', color: '#E9A782', shape: 'dot', delay: '20ms' },
  { tx: '12px', ty: '34px', color: '#94B3D1', shape: 'star', delay: '60ms' },
  { tx: '28px', ty: '22px', color: '#F2B862', shape: 'heart', delay: '30ms' },
  { tx: '-10px', ty: '-12px', color: '#F4A6B8', shape: 'dot', delay: '50ms' },
  { tx: '36px', ty: '4px', color: '#E9A782', shape: 'star', delay: '70ms' },
] as const;

export function AnimatedHelloButton() {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<AnimPhase>('idle');
  const [celebrateKey, setCelebrateKey] = useState(0);
  const [hovered, setHovered] = useState(false);

  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const scheduleTransition = useCallback(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setIndex((prev) => (prev + 1) % HELLO_GREETINGS.length);
      return;
    }

    clearTimers();
    setPhase('erasing');

    const t1 = window.setTimeout(() => {
      setIndex((prev) => (prev + 1) % HELLO_GREETINGS.length);
      setPhase('writing');
    }, ERASE_DURATION_MS);

    const t2 = window.setTimeout(() => {
      setPhase('idle');
    }, ERASE_DURATION_MS + WRITE_DURATION_MS);

    timersRef.current.push(t1, t2);
  }, [clearTimers]);

  // Every 10 seconds, the cute anime doll rubs away the greeting and writes the next language
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      scheduleTransition();
    }, ROTATE_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
      clearTimers();
    };
  }, [scheduleTransition, clearTimers]);

  const handleClick = () => {
    clearTimers();
    setPhase('excited');
    setCelebrateKey((prev) => prev + 1);
    const t = window.setTimeout(() => {
      setPhase('idle');
    }, EXCITED_DURATION_MS);
    timersRef.current.push(t);
  };

  const current = HELLO_GREETINGS[index];

  return (
    <a
      href="#say-hello"
      onClick={handleClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-label={`hello (${current.label}: ${current.text}) — jump to contact section`}
      data-testid="animated-hello-button"
      className={`hello-pill relative inline-flex h-[42px] min-w-[122px] shrink-0 items-center justify-center overflow-visible whitespace-nowrap rounded-lg bg-[#141414] px-5 text-[15px] font-medium text-white shadow-[0_3px_10px_rgba(20,20,20,0.16)] transition-colors duration-200 hover:bg-[#24382B] ${
        phase === 'excited' ? 'hello-btn-pop' : ''
      }`}
    >
      {/* Excited sparkles / heart burst fanning cleanly left & down so nothing clips at viewport top */}
      {phase === 'excited' && (
        <span
          key={celebrateKey}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-visible"
        >
          {BURST_PARTICLES.map((p, idx) => (
            <span
              key={idx}
              className="hello-burst-particle pointer-events-none absolute left-[18%] top-[68%]"
              style={
                {
                  '--tx': p.tx,
                  '--ty': p.ty,
                  color: p.color,
                  animationDelay: p.delay,
                } as React.CSSProperties
              }
            >
              {p.shape === 'heart' ? (
                <svg viewBox="0 0 10 10" className="h-3 w-3 fill-current">
                  <path d="M5 8.8 L1.4 5.2 A2.1 2.1 0 0 1 4.4 2.2 L5 2.8 L5.6 2.2 A2.1 2.1 0 0 1 8.6 5.2 Z" />
                </svg>
              ) : p.shape === 'star' ? (
                <svg viewBox="0 0 10 10" className="h-3 w-3 fill-current">
                  <path d="M5 0.5 L6.2 3.8 L9.5 5 L6.2 6.2 L5 9.5 L3.8 6.2 L0.5 5 L3.8 3.8 Z" />
                </svg>
              ) : (
                <span className="block h-1.5 w-1.5 rounded-full bg-current" />
              )}
            </span>
          ))}
        </span>
      )}

      {/* Animated cute chibi anime doll living right beside/below the pill (never cropped at top edge) */}
      <span
        aria-hidden="true"
        data-testid="hello-anime-doll"
        data-phase={phase}
        className={`pointer-events-none absolute z-20 ${
          phase === 'excited'
            ? 'hello-doll-excited -left-[38px] top-[6px]'
            : phase === 'erasing'
              ? 'hello-doll-erase left-1/2 top-[16px]'
              : phase === 'writing'
                ? 'hello-doll-write left-1/2 top-[16px]'
                : hovered
                  ? 'hello-doll-hover -left-[38px] top-[2px]'
                  : 'hello-doll-idle -left-[38px] top-[2px]'
        }`}
      >
        <ChibiAnimeDoll phase={phase} hovered={hovered} />
      </span>

      {/* Soft chalk / dust puff when doll rubs out the old word */}
      {phase === 'erasing' && (
        <span
          aria-hidden="true"
          className="hello-chalk-puff pointer-events-none absolute inset-x-3 bottom-2 h-2.5 rounded-full bg-white/35 blur-[3px]"
        />
      )}

      {/* Apple-inspired multilingual hello text with erase & handwrite wipe */}
      <span
        data-testid="hello-greeting-text"
        lang={current.lang}
        className={`relative z-10 inline-block leading-none tracking-[0.005em] ${
          current.script ? 'font-serif text-[17.5px] font-normal italic' : 'font-sans text-[14.5px] font-medium'
        } ${
          phase === 'erasing'
            ? 'hello-text-erase'
            : phase === 'writing'
              ? 'hello-text-write'
              : phase === 'excited'
                ? 'hello-text-pop'
                : ''
        }`}
      >
        {current.text}
      </span>
    </a>
  );
}
