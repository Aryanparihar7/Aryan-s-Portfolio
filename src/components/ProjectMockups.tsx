import { useEffect, useRef, useState } from 'react';
import { Check, MessageSquare, Play, Sparkles, Volume2 } from 'lucide-react';
import type { CaseStudyItem } from '../data/portfolioData';
import {
  createSeededRng,
  FLOWER_PALETTES,
  type FlowerPaletteName,
} from '../utils/floralGenerator';
import { clamp } from '../utils/motionMath';

/**
 * Generates the soft dappled pixel-floral border mosaic behind each project mockup card.
 */
export function PixelMatteBackdrop({
  paletteName,
  seed,
  bgColor,
}: {
  paletteName: FlowerPaletteName;
  seed: number;
  bgColor: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, rect.width, rect.height);

      const rng = createSeededRng(seed);
      const pal = FLOWER_PALETTES[paletteName];
      const allColors = [...pal.petalsPrimary, ...pal.petalsSecondary, ...pal.petalsAccent, ...pal.leaves];
      const cell = 11;
      const cols = Math.ceil(rect.width / cell);
      const rows = Math.ceil(rect.height / cell);

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const edgeX = Math.min(x, cols - 1 - x) / (cols * 0.24);
          const edgeY = Math.min(y, rows - 1 - y) / (rows * 0.28);
          const edgeDist = Math.min(edgeX, edgeY);
          const probability = edgeDist < 1 ? (1 - edgeDist) * 0.58 + 0.08 : 0.04;
          if (rng() > probability) continue;
          ctx.fillStyle = allColors[Math.floor(rng() * allColors.length)];
          ctx.globalAlpha = edgeDist < 0.7 ? 0.28 + rng() * 0.36 : 0.14 + rng() * 0.16;
          const size = cell * (0.52 + rng() * 0.42);
          ctx.fillRect(
            x * cell + (cell - size) / 2,
            y * cell + (cell - size) / 2,
            size,
            size
          );
        }
      }
      ctx.globalAlpha = 1;
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [paletteName, seed, bgColor]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

function PresentationMockup() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState(1);

  const slides = [
    {
      label: 'Photosynthesis Basics',
      tag: 'Based on slide 1',
      question: 'What is Photosynthesis?',
      choices: [
        'Process where plants convert glucose into energy',
        'Process where plants convert sunlight into energy',
        'Process where plants absorb water through roots',
        'Process where plants release oxygen at night',
      ],
    },
    {
      label: 'Balanced Equation',
      tag: 'Based on slide 2',
      question: 'What is the photosynthesis equation?',
      choices: [
        'C6H12O6 + 6O2 → 6CO2 + 6H2O + Energy',
        '6CO2 + 6H2O + Light → C6H12O6 + 6O2',
        '6CO2 + 6O2 → C6H12O6 + 6H2O',
        '6H2O + 6O2 + Light → C6H12O6 + 6CO2',
      ],
    },
    {
      label: 'Leaf Anatomy',
      tag: 'Based on slide 3',
      question: 'Which organelle captures light energy?',
      choices: ['Mitochondria', 'Chloroplast', 'Nucleus', 'Ribosome'],
    },
  ];

  const current = slides[activeSlide];

  return (
    <div
      className="flex h-full w-full flex-col overflow-hidden rounded-lg bg-white shadow-[0_18px_45px_-20px_rgba(20,20,20,0.22)] ring-1 ring-black/6"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between border-b border-neutral-100 px-4 py-2.5">
        <div className="flex items-center gap-2 text-[11px] font-medium text-neutral-700">
          <span className="truncate">{current.label}</span>
        </div>
        <span className="rounded bg-[#8A3B6A] px-2.5 py-1 text-[10px] font-medium text-white whitespace-nowrap shrink-0">
          Start Editing
        </span>
      </div>

      <div className="grid flex-1 grid-cols-[88px_1fr] gap-0 overflow-hidden sm:grid-cols-[118px_1fr]">
        <div className="flex flex-col gap-2 border-r border-neutral-100 bg-neutral-50/80 p-2.5">
          {slides.map((s, idx) => (
            <button
              key={s.label}
              type="button"
              onClick={() => {
                setActiveSlide(idx);
                setSelectedChoice(1);
              }}
              className={`group rounded-md border p-1.5 text-left transition-all duration-200 ${
                activeSlide === idx
                  ? 'border-[#3F6248] bg-[#EEF4EE] shadow-xs'
                  : 'border-neutral-200/80 bg-white hover:border-neutral-300'
              }`}
              aria-label={`Select slide ${idx + 1}: ${s.label}`}
            >
              <div className="mb-1 h-7 w-full rounded-[3px] bg-gradient-to-br from-[#DCE8D8] to-[#9EB591] p-1">
                <div className="h-1 w-2/3 rounded-full bg-white/85" />
                <div className="mt-1 h-1 w-1/2 rounded-full bg-white/60" />
              </div>
              <div className="truncate text-[9px] font-medium text-neutral-600">{idx + 1}. {s.label.split(' ')[0]}</div>
            </button>
          ))}
        </div>

        <div className="flex flex-col justify-center p-4 sm:p-5">
          <div className="mb-2 flex items-center gap-1.5 text-[11px] font-medium text-[#3F6248]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>15 questions added to your resource</span>
          </div>
          <div className="rounded-md border border-neutral-200/90 bg-white p-3.5">
            <div className="mb-1 text-[10px] text-neutral-400">Multiple choice · {current.tag}</div>
            <div className="mb-3 font-display text-[13px] font-semibold text-neutral-900">
              {current.question}
            </div>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {current.choices.map((choice, idx) => {
                const isSelected = selectedChoice === idx;
                return (
                  <button
                    key={choice}
                    type="button"
                    onClick={() => setSelectedChoice(idx)}
                    className={`flex items-start gap-2 rounded border px-2 py-1.5 text-left text-[10px] leading-snug transition-all duration-150 ${
                      isSelected
                        ? 'border-[#3F6248]/60 bg-[#F1F7F2] text-neutral-900'
                        : 'border-neutral-150 bg-neutral-50/50 text-neutral-600 hover:border-neutral-300'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-3 w-3 shrink-0 items-center justify-center rounded-full border ${
                        isSelected ? 'border-[#3F6248] bg-[#3F6248] text-white' : 'border-neutral-300'
                      }`}
                    >
                      {isSelected && <Check className="h-2 w-2" />}
                    </span>
                    <span className="line-clamp-2">{choice}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function RelayMockup() {
  const [activeSignal, setActiveSignal] = useState(0);
  const signals = [
    {
      source: 'Slack · #product-core',
      title: 'Onboarding checklist drop-off narrowed to step 2',
      reply:
        'Three design notes and two support tickets point to the workspace invite screen. Suggested fix: pre-fill domain defaults.',
    },
    {
      source: 'Linear · Cycle 18',
      title: 'Mobile nav latency reduced to 14ms after memo pass',
      reply:
        'Ready to close the performance review thread. Two related QA items remain unblocked for Friday launch.',
    },
    {
      source: 'Research · 4 interviews',
      title: 'Teams prefer inline citations over separate summaries',
      reply:
        'Participants immediately trusted recommendations when the original message preview appeared beside the draft.',
    },
  ];

  const active = signals[activeSignal];

  return (
    <div
      className="flex h-full w-full flex-col overflow-hidden rounded-lg bg-white shadow-[0_18px_45px_-20px_rgba(20,20,20,0.22)] ring-1 ring-black/6"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between border-b border-neutral-100 px-4 py-2.5 text-[11px] text-neutral-500">
        <span className="font-display font-semibold text-neutral-900">Relay</span>
        <span>Morning briefing · 3 signals</span>
      </div>

      <div className="grid flex-1 grid-cols-1 sm:grid-cols-[1fr_1.15fr]">
        <div className="flex flex-col justify-center border-b border-neutral-100 p-3 sm:border-r sm:border-b-0">
          <div className="space-y-1.5">
            {signals.map((item, idx) => (
              <button
                key={item.title}
                type="button"
                onClick={() => setActiveSignal(idx)}
                className={`w-full rounded-md border px-2.5 py-2 text-left transition-all duration-200 ${
                  activeSignal === idx
                    ? 'border-[#3F6248]/45 bg-[#F2F6F3]'
                    : 'border-neutral-100 bg-white hover:border-neutral-200'
                }`}
              >
                <div className="text-[10px] text-neutral-400">{item.source}</div>
                <div className="mt-0.5 line-clamp-2 text-[11px] font-medium leading-snug text-neutral-800">
                  {item.title}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between bg-[#FAFCFA] p-3.5 sm:p-4">
          <div className="space-y-2">
            <div>
              <div className="text-[10px] font-medium text-neutral-400">Relay assistant</div>
              <p className="mt-0.5 text-[11px] text-neutral-700">
                Hello! Here is the context connected to this signal.
              </p>
            </div>
            <div>
              <div className="text-[10px] font-medium text-neutral-400">You</div>
              <p className="mt-0.5 text-[11px] font-medium text-neutral-900">
                What changed and what should we prioritize next?
              </p>
            </div>
            <div className="rounded-md border border-[#DCE8DE] bg-white p-2.5">
              <div className="text-[10px] text-[#3F6248]">Grounded synthesis</div>
              <p className="mt-1 line-clamp-3 text-[11px] leading-relaxed text-neutral-700">{active.reply}</p>
            </div>
          </div>
          <div className="mt-2.5 flex items-center justify-between border-t border-neutral-100 pt-2 text-[10px] text-neutral-400">
            <span className="truncate pr-2">Linked: {active.source}</span>
            <span className="shrink-0 font-medium text-[#3F6248]">Open thread</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function MathOnboardingMockup() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [gaze, setGaze] = useState({ x: 0, y: 0 });
  const [selected, setSelected] = useState('Numbers');

  const domains = [
    { name: 'Numbers', meta: '2 units', color: '#3B9E82', accent: '#E8F7F2' },
    { name: 'Algebra', meta: '4 units', color: '#6E74D8', accent: '#EFEFFB' },
    { name: 'Statistics', meta: '3 units', color: '#B45CA8', accent: '#F8EEF6' },
    { name: 'Geometry', meta: 'New', color: '#4576B8', accent: '#ECF2FA' },
  ];

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy = (e.clientY - (rect.top + rect.height * 0.25)) / (rect.height / 2);
    setGaze({ x: clamp(dx * 3, -3, 3), y: clamp(dy * 2.4, -2.4, 2.4) });
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handleMove}
      onPointerLeave={() => setGaze({ x: 0, y: 0 })}
      onClick={(e) => e.stopPropagation()}
      className="flex h-full w-full flex-col justify-center overflow-hidden rounded-lg bg-white p-5 shadow-[0_18px_45px_-20px_rgba(20,20,20,0.22)] ring-1 ring-black/6"
    >
      <div className="mb-4 flex items-center justify-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#9B8AD8] shadow-xs">
          <svg width="26" height="22" viewBox="0 0 26 22" aria-hidden="true">
            <rect x="2" y="2" width="22" height="18" rx="6" fill="#9B8AD8" />
            <circle cx={9 + gaze.x * 0.45} cy={10 + gaze.y * 0.45} r="2.8" fill="white" />
            <circle cx={17 + gaze.x * 0.45} cy={10 + gaze.y * 0.45} r="2.8" fill="white" />
            <circle cx={9 + gaze.x * 0.85} cy={10 + gaze.y * 0.85} r="1.2" fill="#231D3D" />
            <circle cx={17 + gaze.x * 0.85} cy={10 + gaze.y * 0.85} r="1.2" fill="#231D3D" />
            <path d="M10 15.2 Q13 17.4 16 15.2" fill="none" stroke="white" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        </div>
        <div className="font-display text-[13px] font-semibold text-neutral-900">
          What domain are you teaching?
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {domains.map((domain) => {
          const active = selected === domain.name;
          return (
            <button
              key={domain.name}
              type="button"
              onClick={() => setSelected(domain.name)}
              className={`group flex flex-col items-center rounded-lg border p-3 text-center transition-all duration-200 hover:-translate-y-0.5 ${
                active
                  ? 'border-[#6E74D8] bg-[#FAF9FE] shadow-sm'
                  : 'border-neutral-200/80 bg-white hover:border-neutral-300'
              }`}
            >
              <div
                className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg transition-transform duration-200 group-hover:scale-105"
                style={{ backgroundColor: domain.accent }}
              >
                <span
                  className="h-4 w-4 rounded-sm"
                  style={{
                    backgroundColor: domain.color,
                    borderRadius: domain.name === 'Numbers' ? '999px' : domain.name === 'Geometry' ? '2px' : '4px',
                    transform: domain.name === 'Algebra' ? 'rotate(45deg) scale(0.82)' : 'none',
                  }}
                />
              </div>
              <div className="text-[11px] font-semibold text-neutral-900">{domain.name}</div>
              <div className="mt-0.5 text-[10px] text-neutral-400">{domain.meta}</div>
            </button>
          );
        })}
      </div>

      <p className="mt-3 text-center text-[10px] text-neutral-400">
        Pick one to get started. Selected: {selected} · you can always explore more later.
      </p>
    </div>
  );
}

function CadenceMockup() {
  const [playhead, setPlayhead] = useState(38);
  const bars = [
    22, 34, 48, 30, 62, 74, 52, 38, 28, 60, 82, 66, 44, 30, 56, 70, 54, 42, 64, 78, 52, 36, 46,
    60, 40, 26, 52, 68, 44, 32,
  ];
  const notes = [
    { pos: 18, author: 'Arjun', text: 'Spacing between title and date reads much calmer now.' },
    { pos: 46, author: 'Aryan', text: 'Try softening the hover curve here so it settles like paper.' },
    { pos: 78, author: 'Lina', text: 'Love how the secondary action recedes without disappearing.' },
  ];

  const activeNote = notes.reduce((best, note) =>
    Math.abs(note.pos - playhead) < Math.abs(best.pos - playhead) ? note : best
  );

  return (
    <div
      className="flex h-full w-full flex-col justify-between overflow-hidden rounded-lg bg-white p-5 shadow-[0_18px_45px_-20px_rgba(20,20,20,0.22)] ring-1 ring-black/6"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between text-[11px]">
        <div className="flex items-center gap-2 font-display font-semibold text-neutral-900">
          <Volume2 className="h-3.5 w-3.5 text-[#B4543F]" />
          <span>Checkout flow · Critique #12</span>
        </div>
        <span className="font-mono text-[10px] tabular-nums text-neutral-400">
          0:{String(Math.round((playhead / 100) * 58)).padStart(2, '0')} / 0:58
        </span>
      </div>

      <div
        className="relative my-3 flex h-20 cursor-ew-resize items-center gap-1 rounded-md bg-[#FAF6F1] px-3"
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setPlayhead(clamp(((e.clientX - rect.left) / rect.width) * 100, 4, 96));
        }}
      >
        {bars.map((height, idx) => {
          const barPos = (idx / (bars.length - 1)) * 100;
          const passed = barPos <= playhead;
          return (
            <span
              key={idx}
              className="flex-1 rounded-full transition-colors duration-150"
              style={{
                height: `${height}%`,
                backgroundColor: passed ? '#B4543F' : '#DFCFC2',
              }}
            />
          );
        })}
        <span
          className="pointer-events-none absolute top-1 bottom-1 w-0.5 bg-[#141414]"
          style={{ left: `${playhead}%` }}
        />
        {notes.map((n) => (
          <button
            key={n.author}
            type="button"
            onClick={() => setPlayhead(n.pos)}
            aria-label={`Jump to comment by ${n.author}`}
            className="absolute -top-2 flex h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full border border-white bg-[#141414] text-[9px] font-medium text-white shadow-xs transition-transform hover:scale-115"
            style={{ left: `${n.pos}%` }}
          >
            {n.author[0]}
          </button>
        ))}
      </div>

      <div className="flex items-start justify-between gap-3 rounded-md border border-neutral-150 bg-neutral-50/70 p-3">
        <div className="flex items-start gap-2">
          <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B4543F]" />
          <div>
            <div className="text-[10px] font-medium text-neutral-500">{activeNote.author}</div>
            <p className="text-[11px] leading-snug text-neutral-800">{activeNote.text}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setPlayhead((p) => (p >= 90 ? 18 : p + 22))}
          aria-label="Advance critique playhead"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-neutral-800 ring-1 ring-neutral-200 transition-transform hover:scale-105"
        >
          <Play className="h-3 w-3 fill-current" />
        </button>
      </div>
    </div>
  );
}

export function ProjectMockupRenderer({ type }: { type: CaseStudyItem['mockupType'] }) {
  switch (type) {
    case 'presentation':
      return <PresentationMockup />;
    case 'relay':
      return <RelayMockup />;
    case 'math':
      return <MathOnboardingMockup />;
    case 'cadence':
      return <CadenceMockup />;
  }
}
