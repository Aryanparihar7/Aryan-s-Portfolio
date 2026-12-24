import { useEffect, useRef } from 'react';
import {
  clamp,
  computeCursorSquashStretch,
  computeScrollProgress,
  lerp,
} from '../utils/motionMath';

type CursorMode =
  | 'default'
  | 'link'
  | 'view'
  | 'flower'
  | 'flower-fine'
  | 'draw'
  | 'play'
  | 'drag'
  | 'text'
  | 'copy';

interface PetalSpark {
  el: HTMLSpanElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  rot: number;
  vRot: number;
  size: number;
}

const SPARK_COLORS = ['#E9A782', '#94B3D1', '#F2B862', '#C96D53', '#5E8061', '#F3C9A8'];

const MODE_LABELS: Record<CursorMode, string> = {
  default: '',
  link: '',
  view: 'View',
  flower: 'Plant',
  'flower-fine': 'Paint',
  draw: '',
  play: 'Try',
  drag: 'Drag',
  text: '',
  copy: 'Copy',
};

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const arcRef = useRef<SVGCircleElement>(null);
  const fxLayerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canUseCursor =
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: fine) and (hover: hover)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!canUseCursor) return;

    document.body.classList.add('custom-cursor-active');

    let targetX = -100;
    let targetY = -100;
    let dotX = -100;
    let dotY = -100;
    let ringX = -100;
    let ringY = -100;
    let prevRingX = -100;
    let prevRingY = -100;
    let visible = false;
    let pressed = false;
    let mode: CursorMode = 'default';
    let lastScrollY = window.scrollY;
    let scrollBoost = 0;
    let rafId = 0;
    const sparks: PetalSpark[] = [];

    const setModeFromTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        mode = 'default';
        return;
      }
      const cursorEl = target.closest('[data-cursor]');
      if (cursorEl) {
        const val = cursorEl.getAttribute('data-cursor') as CursorMode | null;
        if (val && val in MODE_LABELS) {
          mode = val;
          return;
        }
      }
      if (target.closest('button, a, [role="button"]')) {
        mode = 'link';
        return;
      }
      if (target.closest('input, textarea')) {
        mode = 'text';
        return;
      }
      if (target.closest('p, li, blockquote, h1, h2, h3')) {
        mode = 'text';
        return;
      }
      mode = 'default';
    };

    const spawnBurst = (x: number, y: number, isFloral: boolean) => {
      const layer = fxLayerRef.current;
      if (!layer) return;

      // Crisp expanding click ripple ring
      const ring = document.createElement('span');
      ring.className = 'click-ring-fx pointer-events-none fixed left-0 top-0 rounded-full border';
      ring.style.left = `${x}px`;
      ring.style.top = `${y}px`;
      ring.style.width = isFloral ? '48px' : '28px';
      ring.style.height = isFloral ? '48px' : '28px';
      ring.style.borderColor = isFloral ? 'rgba(201, 109, 83, 0.55)' : 'rgba(20, 20, 20, 0.35)';
      layer.appendChild(ring);
      window.setTimeout(() => ring.remove(), 660);

      // Tiny square pixel-petal sparks
      const count = isFloral ? 10 : 5;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const speed = (isFloral ? 2.4 : 1.4) + Math.random() * (isFloral ? 3.2 : 1.9);
        const size = (isFloral ? 5 : 3.5) + Math.random() * 2.5;
        const el = document.createElement('span');
        el.style.position = 'fixed';
        el.style.left = '0';
        el.style.top = '0';
        el.style.width = `${size}px`;
        el.style.height = `${size}px`;
        el.style.backgroundColor = SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)];
        el.style.borderRadius = '1px';
        el.style.pointerEvents = 'none';
        el.style.willChange = 'transform, opacity';
        layer.appendChild(el);
        sparks.push({
          el,
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (isFloral ? 1.2 : 0.4),
          life: 0,
          maxLife: 24 + Math.random() * 14,
          rot: Math.random() * 90,
          vRot: (Math.random() - 0.5) * 14,
          size,
        });
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        dotX = targetX;
        dotY = targetY;
        ringX = targetX;
        ringY = targetY;
        prevRingX = targetX;
        prevRingY = targetY;
        visible = true;
      }
      setModeFromTarget(e.target);
    };

    const refreshModeAtPointer = () => {
      if (!visible) return;
      const under = document.elementFromPoint(targetX, targetY);
      setModeFromTarget(under);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      pressed = true;
      setModeFromTarget(e.target);
      if (mode !== 'draw') {
        spawnBurst(e.clientX, e.clientY, mode === 'flower' || mode === 'flower-fine');
      }
      window.setTimeout(refreshModeAtPointer, 60);
    };

    const onPointerUp = () => {
      pressed = false;
      window.setTimeout(refreshModeAtPointer, 40);
    };

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = Math.abs(currentY - lastScrollY);
      lastScrollY = currentY;
      scrollBoost = clamp(scrollBoost + delta * 0.012, 0, 0.36);
      refreshModeAtPointer();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        window.setTimeout(refreshModeAtPointer, 50);
      }
    };

    const onMouseLeave = () => {
      visible = false;
    };

    let cachedScrollHeight = document.documentElement.scrollHeight;
    let cachedInnerHeight = window.innerHeight;
    let tabVisible = !document.hidden;
    let destroyed = false;

    const updateViewportMetrics = () => {
      cachedScrollHeight = document.documentElement.scrollHeight;
      cachedInnerHeight = window.innerHeight;
    };

    const observer = new MutationObserver(() => {
      updateViewportMetrics();
      if (visible) refreshModeAtPointer();
    });
    observer.observe(document.body, { childList: true, subtree: false });

    const circumference = 2 * Math.PI * 24;

    const tick = () => {
      dotX = lerp(dotX, targetX, 0.42);
      dotY = lerp(dotY, targetY, 0.42);
      ringX = lerp(ringX, targetX, 0.14);
      ringY = lerp(ringY, targetY, 0.14);

      const vx = ringX - prevRingX;
      const vy = ringY - prevRingY;
      prevRingX = ringX;
      prevRingY = ringY;

      scrollBoost = lerp(scrollBoost, 0, 0.12);
      const { angleDeg, scaleX, scaleY } = computeCursorSquashStretch(vx, vy, 0.3, 36);

      const dotEl = dotRef.current;
      const ringEl = ringRef.current;
      const labelEl = labelRef.current;
      const arcEl = arcRef.current;

      const isFloralMode = mode === 'flower' || mode === 'flower-fine';
      const isLabeled =
        mode === 'view' || isFloralMode || mode === 'play' || mode === 'drag' || mode === 'copy';

      if (dotEl) {
        const dotScale =
          pressed && mode !== 'draw' ? 0.65 : isLabeled ? 0 : mode === 'link' ? 1.35 : mode === 'draw' ? 0.72 : 1;
        dotEl.style.opacity = visible ? (isLabeled ? '0' : '1') : '0';
        if (mode === 'text') {
          dotEl.style.width = '2px';
          dotEl.style.height = '22px';
          dotEl.style.borderRadius = '2px';
          dotEl.style.backgroundColor = '#141414';
        } else {
          dotEl.style.width = mode === 'draw' ? '5px' : '7px';
          dotEl.style.height = mode === 'draw' ? '5px' : '7px';
          dotEl.style.borderRadius = '9999px';
          dotEl.style.backgroundColor = mode === 'link' ? '#C96D53' : mode === 'draw' ? '#2C1F14' : '#141414';
        }
        dotEl.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) translate(-50%, -50%) scale(${dotScale})`;
      }

      if (ringEl) {
        // flower-fine is 10% smaller than the 66px flower cursor for finer canvas painting
        const baseSize = isLabeled
          ? mode === 'flower'
            ? 66
            : mode === 'flower-fine'
              ? 59
              : 60
          : mode === 'link'
            ? 46
            : mode === 'draw'
              ? 20
              : mode === 'text'
                ? 0
                : 34;
        const pressFactor = pressed
          ? mode === 'flower-fine'
            ? 0.84
            : mode === 'draw'
              ? 0.78
              : 0.86
          : 1;
        const finalScaleX = isLabeled ? pressFactor : scaleX * pressFactor;
        const finalScaleY = isLabeled ? pressFactor : scaleY * pressFactor + scrollBoost * 0.45;
        const rot = isLabeled ? 0 : angleDeg;

        ringEl.style.width = `${baseSize}px`;
        ringEl.style.height = `${baseSize}px`;
        ringEl.style.opacity = visible && baseSize > 0 ? '1' : '0';

        if (mode === 'view' || mode === 'play' || mode === 'copy') {
          ringEl.style.backgroundColor = '#141414';
          ringEl.style.borderColor = '#141414';
          ringEl.style.color = '#FFFFFF';
        } else if (isFloralMode) {
          ringEl.style.backgroundColor = 'rgba(255, 250, 245, 0.9)';
          ringEl.style.borderColor = '#C96D53';
          ringEl.style.color = '#141414';
        } else if (mode === 'draw') {
          ringEl.style.backgroundColor = 'rgba(255, 250, 242, 0.22)';
          ringEl.style.borderColor = 'rgba(44, 31, 20, 0.72)';
          ringEl.style.color = '#2C1F14';
        } else if (mode === 'drag') {
          ringEl.style.backgroundColor = '#FFFFFF';
          ringEl.style.borderColor = '#141414';
          ringEl.style.color = '#141414';
        } else if (mode === 'link') {
          ringEl.style.backgroundColor = 'rgba(243, 201, 168, 0.16)';
          ringEl.style.borderColor = 'rgba(201, 109, 83, 0.65)';
          ringEl.style.color = '#141414';
        } else {
          ringEl.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
          ringEl.style.borderColor = 'rgba(20, 20, 20, 0.34)';
          ringEl.style.color = '#141414';
        }

        ringEl.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) rotate(${rot}deg) scale(${finalScaleX}, ${finalScaleY})`;
      }

      if (labelEl) {
        labelEl.textContent = MODE_LABELS[mode];
        labelEl.style.opacity = isLabeled ? '1' : '0';
        labelEl.style.fontSize = mode === 'flower-fine' ? '10px' : '11px';
      }

      if (arcEl) {
        const progress = computeScrollProgress(
          window.scrollY,
          cachedScrollHeight,
          cachedInnerHeight
        );
        arcEl.style.strokeDashoffset = `${circumference * (1 - progress)}`;
        arcEl.style.opacity = !isLabeled && mode === 'default' && progress > 0.02 ? '0.65' : '0';
      }

      // Advance click pixel sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += 1;
        if (s.life >= s.maxLife) {
          s.el.remove();
          sparks.splice(i, 1);
          continue;
        }
        s.vx *= 0.94;
        s.vy = s.vy * 0.94 + 0.08;
        s.x += s.vx;
        s.y += s.vy;
        s.rot += s.vRot;
        const opacity = 1 - s.life / s.maxLife;
        s.el.style.opacity = `${opacity}`;
        s.el.style.transform = `translate3d(${s.x}px, ${s.y}px, 0) translate(-50%, -50%) rotate(${s.rot}deg) scale(${0.5 + opacity * 0.6})`;
      }

      if (tabVisible && !destroyed) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const onVisibilityChange = () => {
      tabVisible = !document.hidden;
      if (tabVisible && !destroyed && rafId === 0) {
        rafId = requestAnimationFrame(tick);
      } else if (!tabVisible && rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateViewportMetrics, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('visibilitychange', onVisibilityChange);
    rafId = requestAnimationFrame(tick);

    return () => {
      destroyed = true;
      if (rafId !== 0) cancelAnimationFrame(rafId);
      observer.disconnect();
      document.body.classList.remove('custom-cursor-active');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', updateViewportMetrics);
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      sparks.forEach((s) => s.el.remove());
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100] hidden md:block">
      <div ref={fxLayerRef} className="pointer-events-none fixed inset-0" />
      <div
        ref={ringRef}
        className="pointer-events-none fixed left-0 top-0 flex items-center justify-center rounded-full border transition-[width,height,background-color,border-color,opacity] duration-200 ease-out"
        style={{
          width: '34px',
          height: '34px',
          opacity: 0,
          willChange: 'transform, width, height, opacity',
        }}
      >
        <svg
          viewBox="0 0 54 54"
          className="pointer-events-none absolute -inset-[5px] h-[calc(100%+10px)] w-[calc(100%+10px)] -rotate-90"
        >
          <circle
            ref={arcRef}
            cx="27"
            cy="27"
            r="24"
            fill="none"
            stroke="#C96D53"
            strokeWidth="1.4"
            strokeDasharray={2 * Math.PI * 24}
            strokeDashoffset={2 * Math.PI * 24}
            strokeLinecap="round"
            style={{ opacity: 0, transition: 'opacity 0.25s ease' }}
          />
        </svg>
        <span
          ref={labelRef}
          className="font-display text-[11px] font-medium tracking-tight transition-opacity duration-150"
          style={{ opacity: 0 }}
        />
      </div>
      <div
        ref={dotRef}
        className="pointer-events-none fixed left-0 top-0 rounded-full bg-[#141414] transition-[width,height,background-color,opacity] duration-150 ease-out"
        style={{
          width: '7px',
          height: '7px',
          opacity: 0,
          willChange: 'transform, opacity',
        }}
      />
    </div>
  );
}
