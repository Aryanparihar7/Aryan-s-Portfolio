import { useEffect, useRef } from 'react';
import {
  computePlantedFadeMultiplier,
  createSingleBlossomPixels,
  generateMeadowPixels,
  type FlowerPaletteName,
  type FlowerPixel,
} from '../utils/floralGenerator';
import { computeRepulsionImpulse } from '../utils/motionMath';

interface FloralMeadowCanvasProps {
  variant: 'hero' | 'footer';
  seed: number;
  paletteName?: FlowerPaletteName;
  fadePlanted?: boolean;
  onPlantFlower?: () => void;
  className?: string;
  testId?: string;
  ariaLabel: string;
}

const DEFAULT_HOLD_MS = 3600;
const DEFAULT_FADE_MS = 2400;

export function FloralMeadowCanvas({
  variant,
  seed,
  paletteName = 'meadow',
  fadePlanted = false,
  onPlantFlower,
  className = '',
  testId,
  ariaLabel,
}: FloralMeadowCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pixelsRef = useRef<FlowerPixel[]>([]);
  const plantCountRef = useRef(0);
  const onPlantRef = useRef(onPlantFlower);
  onPlantRef.current = onPlantFlower;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let cellSize = 8;
    let rafId = 0;
    let time = 0;
    let reducedFadeTimer = 0;
    let inView = true;
    let tabVisible = !document.hidden;
    let destroyed = false;

    // Pointer wake & painting tracker
    const pointer = {
      active: false,
      drawing: false,
      x: -9999,
      y: -9999,
      prevX: -9999,
      prevY: -9999,
      lastPaintX: -9999,
      lastPaintY: -9999,
      vx: 0,
      vy: 0,
    };

    const spawnBlossomAt = (cx: number, cy: number, sizeScale = 1, notifyPlant = true) => {
      plantCountRef.current += 1;
      const now = performance.now();
      // Slightly finer planted blossom scale on hero so there is room to compose more details
      const baseFactor = variant === 'hero' ? 0.77 : 0.86;
      const blossomCell = Math.max(4.8, cellSize * baseFactor * sizeScale);
      const blossom = createSingleBlossomPixels(
        cx,
        cy,
        blossomCell,
        seed + plantCountRef.current * 97 + Math.round(cx + cy),
        paletteName
      );

      if (fadePlanted) {
        const holdMs = DEFAULT_HOLD_MS;
        const fadeMs = DEFAULT_FADE_MS;
        for (let i = 0; i < blossom.length; i++) {
          blossom[i].createdAt = now;
          blossom[i].holdMs = holdMs;
          blossom[i].fadeMs = fadeMs;
        }
      }

      // Cap total bonus pixels so canvas stays silky 60fps indefinitely
      const maxPixels = 3600;
      if (pixelsRef.current.length + blossom.length > maxPixels) {
        const overflow = pixelsRef.current.length + blossom.length - maxPixels;
        let removed = 0;
        for (let i = 0; i < pixelsRef.current.length && removed < overflow; ) {
          if (pixelsRef.current[i].planted) {
            pixelsRef.current.splice(i, 1);
            removed += 1;
          } else {
            i += 1;
          }
        }
      }
      pixelsRef.current.push(...blossom);

      // Gently scatter neighboring meadow squares for tactile burst feel
      const scatterRadius = variant === 'hero' ? 78 : 88;
      for (let i = 0; i < pixelsRef.current.length; i++) {
        const p = pixelsRef.current[i];
        if (p.planted) continue;
        const dx = p.x - cx;
        const dy = p.y - cy;
        const d = Math.hypot(dx, dy);
        if (d > 0 && d < scatterRadius) {
          const push = ((1 - d / scatterRadius) ** 2) * (variant === 'hero' ? 7.2 : 8.5);
          p.vx += (dx / d) * push;
          p.vy += (dy / d) * push;
          p.vAngle += (Math.random() - 0.5) * 0.14;
        }
      }

      if (prefersReducedMotion) {
        blossom.forEach((b) => {
          b.x = b.homeX;
          b.y = b.homeY;
          b.scale = 1;
        });
        drawStatic();
        if (fadePlanted) {
          window.clearTimeout(reducedFadeTimer);
          reducedFadeTimer = window.setTimeout(() => {
            const cutoffNow = performance.now();
            pixelsRef.current = pixelsRef.current.filter((p) => {
              if (!p.planted || p.createdAt === undefined) return true;
              return (
                computePlantedFadeMultiplier(cutoffNow - p.createdAt, p.holdMs, p.fadeMs) > 0.01
              );
            });
            drawStatic();
          }, DEFAULT_HOLD_MS + DEFAULT_FADE_MS + 60);
        }
      }

      if (notifyPlant) {
        onPlantRef.current?.();
      }
    };

    const rebuild = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Keep pixel mosaic delicate yet super crisp on every screen size
      cellSize = width < 640 ? 6.5 : width < 1024 ? 7.5 : variant === 'hero' ? 8.5 : 8;
      const generated = generateMeadowPixels({
        width,
        height,
        cellSize,
        seed,
        variant,
        paletteName,
      });

      // Preserve active user blossoms across resizes
      const planted = pixelsRef.current.filter((p) => p.planted);
      pixelsRef.current = planted.length > 0 ? [...generated, ...planted] : generated;
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      const list = pixelsRef.current;
      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        const half = (p.size * p.scale) / 2;
        ctx.fillRect(p.x - half, p.y - half, p.size * p.scale, p.size * p.scale);
      }
      ctx.globalAlpha = 1;
    };

    const render = () => {
      const now = performance.now();
      time += 0.014;
      pointer.vx = (pointer.x - pointer.prevX) * 0.55 + pointer.vx * 0.45;
      pointer.vy = (pointer.y - pointer.prevY) * 0.55 + pointer.vy * 0.45;
      pointer.prevX = pointer.x;
      pointer.prevY = pointer.y;

      const pointerSpeed = Math.hypot(pointer.vx, pointer.vy);
      // Hero brush radius reduced ~10% so painting and parting feel finer and more expressive
      const radius = variant === 'hero' ? 100 + Math.min(43, pointerSpeed * 1.25) : 96;

      ctx.clearRect(0, 0, width, height);

      const list = pixelsRef.current;
      let writeIdx = 0;
      for (let i = 0; i < list.length; i++) {
        const p = list[i];

        let fadeMultiplier = 1;
        if (fadePlanted && p.planted && p.createdAt !== undefined) {
          fadeMultiplier = computePlantedFadeMultiplier(now - p.createdAt, p.holdMs, p.fadeMs);
          if (fadeMultiplier <= 0.005) {
            continue;
          }
        }

        // Gentle breathing wind sway across the meadow
        const breezeX = Math.sin(time * 0.9 + p.phase + p.homeY * 0.008) * 1.15;
        const breezeY = Math.cos(time * 0.72 + p.phase + p.homeX * 0.006) * 0.85;

        const targetX = p.homeX + breezeX;
        const targetY = p.homeY + breezeY;

        if (pointer.active) {
          const impulse = computeRepulsionImpulse(
            p.x,
            p.y,
            pointer.x,
            pointer.y,
            pointer.vx,
            pointer.vy,
            radius,
            variant === 'hero' ? 5.1 : 4.8
          );
          if (impulse.x !== 0 || impulse.y !== 0) {
            p.vx += impulse.x;
            p.vy += impulse.y;
            p.vAngle += (impulse.x - impulse.y) * 0.008;
            p.targetScale = 1.14;
          } else {
            p.targetScale = 1;
          }
        } else {
          p.targetScale = 1;
        }

        // Smooth spring back home
        const springK = p.planted ? 0.085 : 0.058;
        const damping = p.planted ? 0.84 : 0.82;
        p.vx = (p.vx + (targetX - p.x) * springK) * damping;
        p.vy = (p.vy + (targetY - p.y) * springK) * damping;
        p.x += p.vx;
        p.y += p.vy;

        p.vAngle = (p.vAngle - p.angle * 0.09) * 0.82;
        p.angle += p.vAngle;
        p.scale += (p.targetScale - p.scale) * 0.16;

        const dissolveScale = fadeMultiplier < 1 ? 0.82 + 0.18 * fadeMultiplier : 1;
        const drawSize = p.size * p.scale * dissolveScale;
        ctx.globalAlpha = p.alpha * fadeMultiplier;
        ctx.fillStyle = p.color;

        if (Math.abs(p.angle) > 0.025) {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.fillRect(-drawSize / 2, -drawSize / 2, drawSize, drawSize);
          ctx.restore();
        } else {
          ctx.fillRect(p.x - drawSize / 2, p.y - drawSize / 2, drawSize, drawSize);
        }

        list[writeIdx++] = p;
      }
      if (writeIdx !== list.length) {
        list.length = writeIdx;
      }
      ctx.globalAlpha = 1;

      if (inView && tabVisible && !destroyed) {
        rafId = requestAnimationFrame(render);
      } else {
        rafId = 0;
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      if (!pointer.active) {
        pointer.prevX = nx;
        pointer.prevY = ny;
      }
      pointer.x = nx;
      pointer.y = ny;
      pointer.active = true;

      // Support smooth brush-stroke blossom painting while holding pointer down
      if (pointer.drawing) {
        const dist = Math.hypot(nx - pointer.lastPaintX, ny - pointer.lastPaintY);
        if (dist >= 32) {
          pointer.lastPaintX = nx;
          pointer.lastPaintY = ny;
          spawnBlossomAt(nx, ny, 0.88, false);
        }
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const rect = canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      pointer.x = cx;
      pointer.y = cy;
      pointer.prevX = cx;
      pointer.prevY = cy;
      pointer.lastPaintX = cx;
      pointer.lastPaintY = cy;
      pointer.active = true;
      pointer.drawing = true;
      spawnBlossomAt(cx, cy, 1, true);
    };

    const handlePointerUp = () => {
      pointer.drawing = false;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      pointer.drawing = false;
      pointer.vx = 0;
      pointer.vy = 0;
    };

    const startLoop = () => {
      if (prefersReducedMotion || destroyed || !inView || !tabVisible || rafId !== 0) return;
      rafId = requestAnimationFrame(render);
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    rebuild();
    if (prefersReducedMotion) {
      drawStatic();
    } else {
      startLoop();
    }

    const ro = new ResizeObserver(() => {
      rebuild();
      if (prefersReducedMotion) drawStatic();
    });
    ro.observe(canvas);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              inView = entry ? entry.isIntersecting : true;
              if (inView) {
                startLoop();
              } else {
                stopLoop();
              }
            },
            { threshold: 0.01 }
          )
        : null;
    io?.observe(canvas);

    const onVisibilityChange = () => {
      tabVisible = !document.hidden;
      if (tabVisible) {
        startLoop();
      } else {
        stopLoop();
      }
    };

    canvas.addEventListener('pointermove', handlePointerMove, { passive: true });
    canvas.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);
    canvas.addEventListener('pointerleave', handlePointerLeave);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      destroyed = true;
      stopLoop();
      window.clearTimeout(reducedFadeTimer);
      ro.disconnect();
      io?.disconnect();
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [variant, seed, paletteName, fadePlanted]);

  return (
    <canvas
      ref={canvasRef}
      data-testid={testId}
      data-cursor="flower-fine"
      aria-label={ariaLabel}
      role="img"
      className={`block h-full w-full touch-manipulation select-none ${className}`}
    />
  );
}
