import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { Download, Eraser, Paintbrush, Pencil, RotateCcw, Undo2 } from 'lucide-react';

type ToolMode = 'brush' | 'pencil' | 'eraser';

interface PigmentSwatch {
  name: string;
  hex: string;
}

const PIGMENTS: readonly PigmentSwatch[] = [
  { name: 'Charcoal ink', hex: '#1E1C1A' },
  { name: 'Burnt sienna', hex: '#A64B34' },
  { name: 'Yellow ochre', hex: '#C78D35' },
  { name: 'Sap green', hex: '#3D6144' },
  { name: 'Ultramarine slate', hex: '#456485' },
  { name: 'Cream chalk', hex: '#F6F1E5' },
];

const BRUSH_SIZES = [
  { id: 'fine', label: 'Fine tip', brush: 3, pencil: 1.5, eraser: 12, dot: 5 },
  { id: 'medium', label: 'Medium tip', brush: 7, pencil: 2.6, eraser: 22, dot: 8 },
  { id: 'broad', label: 'Broad tip', brush: 14, pencil: 4.5, eraser: 36, dot: 11 },
] as const;

const CANVAS_STORAGE_KEY = 'aryan-studio-canvas-v1';
const LINEN_TEXTURE_URL = '/assets/aistudio/image_b7101c48.png';
const MAX_HISTORY = 18;

interface WoodCanvasBoardProps {
  /** Contact block rendered beside the canvas on desktop and inside the canvas on small screens */
  contactContent: ReactNode;
}

export function WoodCanvasBoard({ contactContent }: WoodCanvasBoardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const historyRef = useRef<string[]>([]);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number; time: number; width: number } | null>(null);
  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });
  const saveTimerRef = useRef<number | null>(null);

  const [tool, setTool] = useState<ToolMode>('brush');
  const [pigment, setPigment] = useState<string>(PIGMENTS[0].hex);
  const [sizeIdx, setSizeIdx] = useState<number>(1);
  const [density, setDensity] = useState<number>(85);
  const [hasDrawing, setHasDrawing] = useState<boolean>(false);
  const [canUndo, setCanUndo] = useState<boolean>(false);

  const activeSize = BRUSH_SIZES[sizeIdx];

  const persistSnapshot = useCallback((dataUrl: string | null) => {
    try {
      if (dataUrl) {
        window.localStorage.setItem(CANVAS_STORAGE_KEY, dataUrl);
      } else {
        window.localStorage.removeItem(CANVAS_STORAGE_KEY);
      }
    } catch {
      // Ignore quota / private browsing storage restrictions
    }
  }, []);

  const drawDataUrlToCanvas = useCallback((dataUrl: string) => {
    const ctx = ctxRef.current;
    const { width, height } = sizeRef.current;
    if (!ctx || width === 0 || height === 0) return;

    const img = new Image();
    img.onload = () => {
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      ctx.restore();
    };
    img.src = dataUrl;
  }, []);

  const captureSnapshot = useCallback((): string | null => {
    const canvas = canvasRef.current;
    if (!canvas || canvas.width === 0 || canvas.height === 0) return null;
    try {
      return canvas.toDataURL('image/png');
    } catch {
      return null;
    }
  }, []);

  const pushHistory = useCallback(() => {
    const snap = captureSnapshot();
    if (!snap) return;
    historyRef.current.push(snap);
    if (historyRef.current.length > MAX_HISTORY) {
      historyRef.current.shift();
    }
    setCanUndo(true);
  }, [captureSnapshot]);

  // Size canvas sharply for HiDPI and preserve artwork across resizes / orientation shifts
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctxRef.current = ctx;

    const resize = (restoreSource?: string | null) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const snapshot = restoreSource !== undefined ? restoreSource : captureSnapshot();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sizeRef.current = { width: rect.width, height: rect.height, dpr };

      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (snapshot) {
        drawDataUrlToCanvas(snapshot);
      }
    };

    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(CANVAS_STORAGE_KEY);
    } catch {
      saved = null;
    }

    if (saved) {
      setHasDrawing(true);
    }
    resize(saved);

    const ro = new ResizeObserver(() => resize());
    ro.observe(canvas);

    return () => {
      ro.disconnect();
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [captureSnapshot, drawDataUrlToCanvas]);

  const getLocalPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      time: performance.now(),
    };
  };

  const renderStrokeSegment = (
    from: { x: number; y: number; width: number },
    to: { x: number; y: number; width: number }
  ) => {
    const ctx = ctxRef.current;
    if (!ctx) return;

    const densityFactor = density / 100;

    ctx.save();
    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = `rgba(0, 0, 0, ${Math.max(0.25, densityFactor)})`;
      ctx.lineWidth = activeSize.eraser;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
      ctx.restore();
      return;
    }

    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = pigment;
    ctx.fillStyle = pigment;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (tool === 'pencil') {
      // Dry textured graphite / charcoal grain scaled by chosen density
      const dist = Math.hypot(to.x - from.x, to.y - from.y);
      const steps = Math.max(1, Math.ceil(dist / 2));
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const bx = from.x + (to.x - from.x) * t;
        const by = from.y + (to.y - from.y) * t;
        for (let d = 0; d < 2; d++) {
          const jitter = activeSize.pencil * 0.65;
          const jx = (Math.random() - 0.5) * jitter;
          const jy = (Math.random() - 0.5) * jitter;
          ctx.globalAlpha = (0.18 + Math.random() * 0.42) * densityFactor;
          const r = 0.6 + Math.random() * (activeSize.pencil * 0.42);
          ctx.beginPath();
          ctx.arc(bx + jx, by + jy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      return;
    }

    // Painterly brush: rich wet body with subtle linen tooth breathing through
    const isCream = pigment === '#F6F1E5';
    ctx.globalAlpha = (isCream ? 0.96 : 0.9) * densityFactor;
    ctx.lineWidth = (from.width + to.width) * 0.5;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();

    // Soft side bristle whisper for an analog painted edge
    ctx.globalAlpha = (isCream ? 0.34 : 0.24) * densityFactor;
    ctx.lineWidth = Math.max(1, (from.width + to.width) * 0.62);
    ctx.beginPath();
    ctx.moveTo(from.x + 0.8, from.y - 0.6);
    ctx.lineTo(to.x + 0.8, to.y - 0.6);
    ctx.stroke();
    ctx.restore();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pushHistory();
    drawingRef.current = true;
    setHasDrawing(true);

    const pt = getLocalPoint(e);
    const startWidth =
      tool === 'eraser' ? activeSize.eraser : tool === 'pencil' ? activeSize.pencil : activeSize.brush;
    lastPointRef.current = { ...pt, width: startWidth };

    // Stamp an immediate dab on click/tap
    renderStrokeSegment(
      { x: pt.x, y: pt.y, width: startWidth },
      { x: pt.x + 0.1, y: pt.y + 0.1, width: startWidth }
    );
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !lastPointRef.current) return;
    const pt = getLocalPoint(e);
    const prev = lastPointRef.current;
    const dt = Math.max(8, pt.time - prev.time);
    const dist = Math.hypot(pt.x - prev.x, pt.y - prev.y);
    if (dist < 1) return;

    const velocity = dist / dt;
    const baseWidth = activeSize.brush;
    const targetWidth =
      tool === 'brush'
        ? Math.max(baseWidth * 0.52, Math.min(baseWidth * 1.25, baseWidth * (1.12 - velocity * 0.32)))
        : tool === 'pencil'
          ? activeSize.pencil
          : activeSize.eraser;
    const smoothWidth = prev.width * 0.65 + targetWidth * 0.35;

    renderStrokeSegment(prev, { x: pt.x, y: pt.y, width: smoothWidth });
    lastPointRef.current = { ...pt, width: smoothWidth };
  };

  const finishStroke = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPointRef.current = null;
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      const snap = captureSnapshot();
      persistSnapshot(snap);
    }, 120);
  };

  const handleUndo = () => {
    const previous = historyRef.current.pop();
    setCanUndo(historyRef.current.length > 0);
    if (previous === undefined) return;
    const ctx = ctxRef.current;
    const { width, height } = sizeRef.current;
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);
    drawDataUrlToCanvas(previous);
    persistSnapshot(previous);
    if (historyRef.current.length === 0) {
      const img = new Image();
      img.onload = () => {
        const temp = document.createElement('canvas');
        temp.width = 48;
        temp.height = 32;
        const tctx = temp.getContext('2d');
        if (!tctx) return;
        tctx.drawImage(img, 0, 0, 48, 32);
        const data = tctx.getImageData(0, 0, 48, 32).data;
        let hasInk = false;
        for (let i = 3; i < data.length; i += 4) {
          if (data[i] > 5) {
            hasInk = true;
            break;
          }
        }
        setHasDrawing(hasInk);
        if (!hasInk) persistSnapshot(null);
      };
      img.src = previous;
    }
  };

  const handleClear = () => {
    const ctx = ctxRef.current;
    const { width, height } = sizeRef.current;
    if (!ctx) return;
    pushHistory();
    ctx.clearRect(0, 0, width, height);
    setHasDrawing(false);
    persistSnapshot(null);
  };

  const handleDownload = () => {
    const drawingCanvas = canvasRef.current;
    if (!drawingCanvas) return;

    const exportCanvas = document.createElement('canvas');
    const w = 1360;
    const h = 860;
    exportCanvas.width = w;
    exportCanvas.height = h;
    const ectx = exportCanvas.getContext('2d');
    if (!ectx) return;

    const saveFile = () => {
      ectx.drawImage(drawingCanvas, 0, 0, w, h);
      const link = document.createElement('a');
      link.download = 'aryan-studio-canvas.png';
      link.href = exportCanvas.toDataURL('image/png');
      link.click();
    };

    const bg = new Image();
    bg.crossOrigin = 'anonymous';
    bg.onload = () => {
      const imgRatio = bg.width / bg.height;
      const canvasRatio = w / h;
      let sx = 0;
      let sy = 0;
      let sw = bg.width;
      let sh = bg.height;
      if (imgRatio > canvasRatio) {
        sw = bg.height * canvasRatio;
        sx = (bg.width - sw) / 2;
      } else {
        sh = bg.width / canvasRatio;
        sy = (bg.height - sh) / 2;
      }
      ectx.drawImage(bg, sx, sy, sw, sh, 0, 0, w, h);
      saveFile();
    };
    bg.onerror = () => {
      ectx.fillStyle = '#E6DFD5';
      ectx.fillRect(0, 0, w, h);
      saveFile();
    };
    bg.src = LINEN_TEXTURE_URL;
  };

  return (
    <div className="flex flex-col">
      {/*
        Unified responsive stage:
        - Small screens (<lg): Full-width taller borderless canvas with "Say hello" layered inside.
          Open areas draw right on the linen; interactive buttons/links stay clickable and never draw.
        - Desktop (>=lg): Side-by-side layout with "Say hello" on the left and a larger borderless
          3D stretched linen canvas (~680×430px) on the right.
      */}
      <div className="relative flex min-h-[500px] flex-col justify-between sm:min-h-[540px] lg:grid lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,680px)] lg:items-center lg:gap-x-12">
        {/* Contact content: inside the canvas on <lg (pointer-events-none wrapper), beside it on >=lg */}
        <div className="pointer-events-none relative z-20 flex flex-1 flex-col justify-between gap-10 px-6 py-10 sm:px-10 sm:py-12 lg:pointer-events-auto lg:h-full lg:px-0 lg:py-0">
          {contactContent}
        </div>

        {/* Borderless 3D gallery-wrapped stretched raw linen canvas */}
        <div
          className="linen-canvas-3d absolute inset-0 z-10 overflow-hidden rounded-[2px] lg:relative lg:inset-auto lg:h-[430px] lg:w-full"
          style={{
            backgroundImage: `url('${LINEN_TEXTURE_URL}')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          {/* Quiet empty-canvas invitation (shown on desktop beside Say hello; subtle corner hint on mobile) */}
          {!hasDrawing && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 flex items-end justify-end p-5 lg:items-center lg:justify-center lg:p-6"
            >
              <span className="font-serif text-[14px] italic tracking-[-0.01em] text-[#5B4938]/55 lg:text-[21px]">
                Draw anything on the linen…
              </span>
            </div>
          )}

          {/* Live drawing canvas */}
          <canvas
            ref={canvasRef}
            data-testid="wood-studio-canvas"
            data-cursor="draw"
            aria-label="Interactive borderless linen drawing canvas. Click and drag to sketch or paint."
            role="img"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishStroke}
            onPointerCancel={finishStroke}
            onPointerLeave={finishStroke}
            className="relative z-20 block h-full w-full touch-none select-none"
          />
        </div>
      </div>

      {/* Minimal borderless studio tool strip aligned directly under the canvas on desktop */}
      <div className="mt-4 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,680px)] lg:gap-x-12">
        <div className="hidden lg:block" aria-hidden="true" />

        <div className="studio-toolbar flex flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-[6px] px-3 py-2 sm:flex-nowrap sm:justify-between sm:gap-x-2.5 sm:px-3.5">
          {/* Tools: Brush / Pencil / Eraser */}
          <div className="flex shrink-0 items-center gap-0.5" role="group" aria-label="Canvas tools">
            {(
              [
                { id: 'brush', label: 'Brush', icon: Paintbrush },
                { id: 'pencil', label: 'Pencil', icon: Pencil },
                { id: 'eraser', label: 'Eraser', icon: Eraser },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTool(id)}
                aria-label={label}
                aria-pressed={tool === id}
                title={label}
                className={`flex h-7 w-7 items-center justify-center rounded-[4px] transition-all duration-150 ${
                  tool === id
                    ? 'bg-[#1E1C1A] text-[#FAF7F2] shadow-sm'
                    : 'text-[#3B332B] hover:bg-[#1E1C1A]/8'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>

          <span aria-hidden="true" className="hidden h-4 w-px shrink-0 bg-neutral-300/80 sm:block" />

          {/* Pigment palette */}
          <div className="flex shrink-0 items-center gap-1.5" role="group" aria-label="Pigment colors">
            {PIGMENTS.map((swatch) => {
              const active = tool !== 'eraser' && pigment === swatch.hex;
              return (
                <button
                  key={swatch.hex}
                  type="button"
                  aria-label={swatch.name}
                  aria-pressed={active}
                  title={swatch.name}
                  onClick={() => {
                    setPigment(swatch.hex);
                    if (tool === 'eraser') setTool('brush');
                  }}
                  className={`h-[18px] w-[18px] rounded-full border transition-transform duration-150 ${
                    active
                      ? 'scale-115 border-[#1E1C1A] ring-[1.5px] ring-[#F4F1EC] ring-offset-1 ring-offset-[#1E1C1A]'
                      : 'border-black/20 hover:scale-110'
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                />
              );
            })}
          </div>

          <span aria-hidden="true" className="hidden h-4 w-px shrink-0 bg-neutral-300/80 sm:block" />

          {/* Compact ink density slider */}
          <label
            className="flex shrink-0 items-center gap-2 text-[11px] font-medium text-[#5A5045]"
            title={`Pigment density: ${density}%`}
          >
            <span className="hidden xl:inline">Density</span>
            <input
              type="range"
              min={20}
              max={100}
              step={5}
              value={density}
              aria-label="Pigment density"
              onChange={(e) => setDensity(Number(e.target.value))}
              className="h-1 w-16 cursor-pointer appearance-none rounded-full bg-neutral-300 accent-[#1E1C1A] sm:w-[70px]"
            />
            <span className="w-7 font-mono text-[10.5px] tabular-nums text-[#5A5045]">
              {density}%
            </span>
          </label>

          <span aria-hidden="true" className="hidden h-4 w-px shrink-0 bg-neutral-300/80 sm:block" />

          {/* Tip sizes + Undo / Clear / Download */}
          <div className="flex shrink-0 items-center gap-1.5">
            <div
              className="flex items-center gap-0.5 border-r border-neutral-300/80 pr-1.5"
              role="group"
              aria-label="Brush size"
            >
              {BRUSH_SIZES.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={item.label}
                  aria-pressed={sizeIdx === idx}
                  title={item.label}
                  onClick={() => setSizeIdx(idx)}
                  className={`flex h-6 w-6 items-center justify-center rounded-full transition-colors ${
                    sizeIdx === idx ? 'bg-[#1E1C1A]/14' : 'hover:bg-[#1E1C1A]/8'
                  }`}
                >
                  <span
                    className="block rounded-full bg-[#1E1C1A]"
                    style={{ width: `${item.dot}px`, height: `${item.dot}px` }}
                  />
                </button>
              ))}
            </div>

            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={handleUndo}
                disabled={!canUndo}
                aria-label="Undo last stroke"
                title="Undo"
                className="flex h-7 w-7 items-center justify-center rounded-[4px] text-[#2C251E] transition-colors hover:bg-[#1E1C1A]/10 disabled:opacity-35"
              >
                <Undo2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleClear}
                disabled={!hasDrawing}
                aria-label="Clear canvas"
                title="Clear canvas"
                className="flex h-7 w-7 items-center justify-center rounded-[4px] text-[#2C251E] transition-colors hover:bg-[#1E1C1A]/10 disabled:opacity-35"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleDownload}
                disabled={!hasDrawing}
                aria-label="Save drawing as image"
                title="Download artwork"
                className="flex h-7 w-7 items-center justify-center rounded-[4px] text-[#2C251E] transition-colors hover:bg-[#1E1C1A]/10 disabled:opacity-35"
              >
                <Download className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
