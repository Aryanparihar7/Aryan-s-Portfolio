import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { RevealOnScroll } from './MotionPrimitives';

const STAMP_PALETTE = [
  { name: 'Peach', color: '#E9A782' },
  { name: 'Blue', color: '#94B3D1' },
  { name: 'Gold', color: '#F2B862' },
  { name: 'Terracotta', color: '#C96D53' },
  { name: 'Sage', color: '#4E7255' },
];

const INITIAL_STAMP: Record<string, string> = {
  '3,4': '#E9A782',
  '4,4': '#F3C9A8',
  '5,4': '#E9A782',
  '3,5': '#F3C9A8',
  '4,5': '#B4543F',
  '5,5': '#F3C9A8',
  '3,6': '#E9A782',
  '4,6': '#F3C9A8',
  '5,6': '#E9A782',
  '4,7': '#4E7255',
  '3,8': '#4E7255',
  '4,8': '#5E8061',
  '5,8': '#4E7255',
};

function PixelStampExperiment() {
  const [brush, setBrush] = useState('#E9A782');
  const [cells, setCells] = useState<Record<string, string>>(INITIAL_STAMP);
  const [isDrawing, setIsDrawing] = useState(false);

  const size = 9;
  const paintCell = (r: number, c: number) => {
    const key = `${c},${r}`;
    setCells((prev) => ({ ...prev, [key]: brush }));
  };

  return (
    <div
      className="flex h-full flex-col justify-between rounded-lg border border-neutral-200/90 bg-white p-6"
      data-cursor="play"
      onPointerUp={() => setIsDrawing(false)}
      onPointerLeave={() => setIsDrawing(false)}
    >
      <div>
        <div className="text-[12px] text-neutral-400">01 · Micro-canvas</div>
        <h3 className="mt-1 font-display text-[17px] font-medium text-[#141414]">
          Pixel blossom stamp
        </h3>
        <p className="mt-1 text-[13px] text-neutral-500">
          Tap or drag across the grid to sketch a cross-stitch motif.
        </p>
      </div>

      <div className="my-5 flex items-center justify-center">
        <div
          className="grid gap-1 rounded-md bg-[#FAF9F6] p-2.5 select-none"
          style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: size * size }).map((_, idx) => {
            const c = idx % size;
            const r = Math.floor(idx / size);
            const key = `${c},${r}`;
            const color = cells[key];
            return (
              <button
                key={key}
                type="button"
                aria-label={`Paint grid cell row ${r + 1} column ${c + 1}`}
                onPointerDown={() => {
                  setIsDrawing(true);
                  paintCell(r, c);
                }}
                onPointerEnter={() => {
                  if (isDrawing) paintCell(r, c);
                }}
                className="h-5 w-5 rounded-[2px] transition-transform duration-150 hover:scale-110 active:scale-90 sm:h-6 sm:w-6"
                style={{
                  backgroundColor: color ?? '#EFECE6',
                }}
              />
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-neutral-100 pt-3.5">
        <div className="flex items-center gap-2">
          {STAMP_PALETTE.map((swatch) => (
            <button
              key={swatch.name}
              type="button"
              onClick={() => setBrush(swatch.color)}
              aria-label={`Select ${swatch.name} brush`}
              aria-pressed={brush === swatch.color}
              className={`h-6 w-6 rounded-sm transition-transform duration-150 ${
                brush === swatch.color ? 'scale-115 ring-2 ring-[#141414] ring-offset-2' : 'hover:scale-105'
              }`}
              style={{ backgroundColor: swatch.color }}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => setCells({})}
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-neutral-500 transition-colors hover:text-[#141414]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Clear</span>
        </button>
      </div>
    </div>
  );
}

function MagneticTypeField() {
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const cols = 7;
  const rows = 5;

  return (
    <div
      className="flex h-full flex-col justify-between rounded-lg border border-neutral-200/90 bg-white p-6"
      data-cursor="play"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setCursor({
          x: (e.clientX - rect.left) / rect.width,
          y: (e.clientY - rect.top) / rect.height,
        });
      }}
      onPointerLeave={() => setCursor(null)}
    >
      <div>
        <div className="text-[12px] text-neutral-400">02 · Pointer field</div>
        <h3 className="mt-1 font-display text-[17px] font-medium text-[#141414]">
          Magnetic glyph matrix
        </h3>
        <p className="mt-1 text-[13px] text-neutral-500">
          Glide across the surface to shift scale, warmth, and tilt.
        </p>
      </div>

      <div
        className="my-5 grid flex-1 place-items-center gap-3 rounded-md bg-[#FAF9F6] p-5"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        aria-hidden="true"
      >
        {Array.from({ length: cols * rows }).map((_, idx) => {
          const c = idx % cols;
          const r = Math.floor(idx / cols);
          const nx = (c + 0.5) / cols;
          const ny = 0.25 + ((r + 0.5) / rows) * 0.55;
          const dx = cursor ? cursor.x - nx : 0;
          const dy = cursor ? cursor.y - ny : 0;
          const dist = Math.hypot(dx, dy);
          const proximity = cursor ? Math.max(0, 1 - dist / 0.42) : 0;
          const scale = 1 + proximity * 0.72;
          const tx = dx * proximity * 22;
          const ty = dy * proximity * 22;
          const color =
            proximity > 0.55 ? '#B4543F' : proximity > 0.25 ? '#6E91B5' : '#141414';

          return (
            <span
              key={idx}
              className="flex h-6 w-6 items-center justify-center font-display text-[14px] font-medium transition-transform duration-150 ease-out"
              style={{
                color,
                opacity: 0.35 + proximity * 0.65,
                transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(2)})`,
              }}
            >
              +
            </span>
          );
        })}
      </div>

      <div className="border-t border-neutral-100 pt-3.5 text-[12px] text-neutral-500">
        {cursor ? 'Tracking proximity field in real time' : 'Hover inside to wake the grid'}
      </div>
    </div>
  );
}

function ElasticToggleExperiment() {
  const [on, setOn] = useState(true);
  const [bounce, setBounce] = useState<'snappy' | 'soft' | 'playful'>('playful');

  const curveMap = {
    snappy: 'cubic-bezier(0.2, 0.9, 0.25, 1)',
    soft: 'cubic-bezier(0.16, 1, 0.3, 1)',
    playful: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  };

  const durationMap = {
    snappy: '180ms',
    soft: '420ms',
    playful: '480ms',
  };

  return (
    <div
      className="flex h-full flex-col justify-between rounded-lg border border-neutral-200/90 bg-white p-6"
      data-cursor="play"
    >
      <div>
        <div className="text-[12px] text-neutral-400">03 · Motion feel</div>
        <h3 className="mt-1 font-display text-[17px] font-medium text-[#141414]">
          Spring curve study
        </h3>
        <p className="mt-1 text-[13px] text-neutral-500">
          Compare easing personality on a single tactile switch.
        </p>
      </div>

      <div className="my-5 flex flex-1 flex-col items-center justify-center gap-6 rounded-md bg-[#FAF9F6] p-6">
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label="Toggle spring curve demonstration switch"
          onClick={() => setOn((prev) => !prev)}
          className={`relative h-14 w-28 rounded-full p-1.5 transition-colors duration-300 ${
            on ? 'bg-[#3F6248]' : 'bg-[#D8D4CC]'
          }`}
        >
          <span
            className="block h-11 w-11 rounded-full bg-white shadow-[0_6px_14px_-4px_rgba(0,0,0,0.28)]"
            style={{
              transform: on ? 'translate3d(56px, 0, 0)' : 'translate3d(0, 0, 0)',
              transitionProperty: 'transform',
              transitionDuration: durationMap[bounce],
              transitionTimingFunction: curveMap[bounce],
            }}
          />
        </button>

        <div className="inline-flex items-center gap-1 rounded-md bg-white p-1 ring-1 ring-neutral-200/80">
          {(['snappy', 'soft', 'playful'] as const).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setBounce(preset);
                setOn((prev) => !prev);
              }}
              className={`rounded px-2.5 py-1 text-[12px] font-medium capitalize transition-colors ${
                bounce === preset
                  ? 'bg-[#141414] text-white'
                  : 'text-neutral-600 hover:text-[#141414]'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-neutral-100 pt-3.5 font-mono text-[11px] tabular-nums text-neutral-500">
        {durationMap[bounce]} · {curveMap[bounce].replace('cubic-bezier', 'bezier')}
      </div>
    </div>
  );
}

export function PlayLabSection() {
  return (
    <section
      id="play"
      aria-labelledby="play-heading"
      className="border-t border-neutral-200/80 bg-[#FCFCFA]"
    >
      <div className="mx-auto max-w-[1260px] px-6 py-24 sm:px-10 lg:px-14 lg:py-28">
        <RevealOnScroll>
          <div className="mb-12 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                id="play-heading"
                className="font-display text-[clamp(1.75rem,3vw,2.4rem)] font-light tracking-[-0.025em] text-[#141414]"
              >
                Playground &amp; studies
              </h2>
              <p className="mt-2 max-w-[52ch] text-[15px] text-neutral-600">
                Small interactive sketches exploring cursor physics, pixel motifs, and motion timing.
              </p>
            </div>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <RevealOnScroll delayMs={40}>
            <PixelStampExperiment />
          </RevealOnScroll>
          <RevealOnScroll delayMs={100}>
            <MagneticTypeField />
          </RevealOnScroll>
          <RevealOnScroll delayMs={160}>
            <ElasticToggleExperiment />
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
