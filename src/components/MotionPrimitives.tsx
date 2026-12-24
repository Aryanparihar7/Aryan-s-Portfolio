import { useEffect, useRef, useState, type ReactNode } from 'react';
import { computeMagneticOffset } from '../utils/motionMath';

interface MagneticElementProps {
  children: ReactNode;
  className?: string;
  strength?: number;
  radius?: number;
}

/**
 * Adds a silky elastic magnetic pull when the pointer approaches an interactive control.
 */
export function MagneticElement({
  children,
  className = '',
  strength = 0.28,
  radius = 84,
}: MagneticElementProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const offset = computeMagneticOffset(e.clientX, e.clientY, cx, cy, radius, strength);
      if (offset.x === 0 && offset.y === 0) {
        el.style.transform = 'translate3d(0, 0, 0)';
      } else {
        el.style.transform = `translate3d(${offset.x.toFixed(2)}px, ${offset.y.toFixed(2)}px, 0)`;
      }
    };

    const onLeave = () => {
      el.style.transform = 'translate3d(0, 0, 0)';
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [radius, strength]);

  return (
    <div
      ref={ref}
      className={`inline-flex transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}

interface RevealOnScrollProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}

export function RevealOnScroll({ children, className = '', delayMs = 0 }: RevealOnScrollProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal-item ${visible ? 'is-visible' : ''} ${className}`}
      style={{ transitionDelay: `${delayMs}ms` }}
    >
      {children}
    </div>
  );
}

const ART_ICON_COLORS = [
  '#D97B59',
  '#648AB3',
  '#E09F3E',
  '#3F6248',
  '#B4543F',
  '#8C7AC9',
  '#C96D53',
  '#5A8263',
];

function CreativeArtGlyph({ index, color }: { index: number; color: string }) {
  const kind = index % 12;
  switch (kind) {
    case 0:
      // Pixel blossom flower
      return (
        <svg viewBox="0 0 24 24" className="h-[0.78em] w-[0.78em]" fill="none" aria-hidden="true">
          <circle cx="12" cy="6.5" r="3.4" fill={color} />
          <circle cx="17.5" cy="11.5" r="3.4" fill={color} opacity="0.88" />
          <circle cx="15" cy="17.5" r="3.4" fill={color} opacity="0.92" />
          <circle cx="9" cy="17.5" r="3.4" fill={color} opacity="0.85" />
          <circle cx="6.5" cy="11.5" r="3.4" fill={color} />
          <circle cx="12" cy="12" r="2.7" fill="#F6D58E" />
        </svg>
      );
    case 1:
      // Graceful flying bird
      return (
        <svg viewBox="0 0 24 24" className="h-[0.78em] w-[0.78em]" fill="none" aria-hidden="true">
          <path
            d="M3 13.5C6.5 9.5 10 9.5 12 13C14 9.5 17.5 9.5 21 13.5C17.5 12.2 14.5 12.6 12 15.8C9.5 12.6 6.5 12.2 3 13.5Z"
            fill={color}
          />
          <circle cx="15.8" cy="11.2" r="0.9" fill="#FFFFFF" />
        </svg>
      );
    case 2:
      // Butterfly
      return (
        <svg viewBox="0 0 24 24" className="h-[0.78em] w-[0.78em]" fill="none" aria-hidden="true">
          <ellipse cx="7.8" cy="9.5" rx="4.6" ry="4" transform="rotate(-24 7.8 9.5)" fill={color} />
          <ellipse cx="16.2" cy="9.5" rx="4.6" ry="4" transform="rotate(24 16.2 9.5)" fill={color} />
          <ellipse cx="8.6" cy="15.2" rx="3.4" ry="3.1" transform="rotate(18 8.6 15.2)" fill={color} opacity="0.8" />
          <ellipse cx="15.4" cy="15.2" rx="3.4" ry="3.1" transform="rotate(-18 15.4 15.2)" fill={color} opacity="0.8" />
          <line x1="12" y1="6.5" x2="12" y2="18.2" stroke="#141414" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 3:
      // Four-point creative sparkle star
      return (
        <svg viewBox="0 0 24 24" className="h-[0.78em] w-[0.78em]" fill="none" aria-hidden="true">
          <path
            d="M12 2.5C12.7 8.4 15.6 11.3 21.5 12C15.6 12.7 12.7 15.6 12 21.5C11.3 15.6 8.4 12.7 2.5 12C8.4 11.3 11.3 8.4 12 2.5Z"
            fill={color}
          />
        </svg>
      );
    case 4:
      // Botanical leaf
      return (
        <svg viewBox="0 0 24 24" className="h-[0.78em] w-[0.78em]" fill="none" aria-hidden="true">
          <path d="M5 19C5 10.5 10.5 5 19.5 4.5C19 13.5 13.5 19 5 19Z" fill={color} />
          <path d="M6.5 17.5C10.5 13.5 13.5 10.5 16.5 7.5" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
        </svg>
      );
    case 5:
      // Paper plane
      return (
        <svg viewBox="0 0 24 24" className="h-[0.78em] w-[0.78em]" fill="none" aria-hidden="true">
          <path d="M21 4L3.5 11.2L10.5 13.8L13.1 20.5L21 4Z" fill={color} />
          <path d="M21 4L10.5 13.8" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.7" />
        </svg>
      );
    case 6:
      // Crescent moon
      return (
        <svg viewBox="0 0 24 24" className="h-[0.78em] w-[0.78em]" fill="none" aria-hidden="true">
          <path
            d="M19.5 14.5A8 8 0 0 1 9.5 4.5A8.2 8.2 0 1 0 19.5 14.5Z"
            fill={color}
          />
        </svg>
      );
    case 7:
      // Sunburst
      return (
        <svg viewBox="0 0 24 24" className="h-[0.78em] w-[0.78em]" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="4.6" fill={color} />
          <g stroke={color} strokeWidth="2" strokeLinecap="round">
            <line x1="12" y1="2.8" x2="12" y2="5.4" />
            <line x1="12" y1="18.6" x2="12" y2="21.2" />
            <line x1="2.8" y1="12" x2="5.4" y2="12" />
            <line x1="18.6" y1="12" x2="21.2" y2="12" />
            <line x1="5.5" y1="5.5" x2="7.3" y2="7.3" />
            <line x1="16.7" y1="16.7" x2="18.5" y2="18.5" />
            <line x1="18.5" y1="5.5" x2="16.7" y2="7.3" />
            <line x1="7.3" y1="16.7" x2="5.5" y2="18.5" />
          </g>
        </svg>
      );
    case 8:
      // Tulip blossom
      return (
        <svg viewBox="0 0 24 24" className="h-[0.78em] w-[0.78em]" fill="none" aria-hidden="true">
          <path d="M12 14V21" stroke="#3F6248" strokeWidth="2" strokeLinecap="round" />
          <path d="M12 18C9.2 18 7.5 16.2 7.5 14C9.7 14 11.4 15.2 12 18Z" fill="#5A8263" />
          <path d="M7 10C7 6.5 9.2 4 10 4L12 7.2L14 4C14.8 4 17 6.5 17 10C17 13.1 14.8 15 12 15C9.2 15 7 13.1 7 10Z" fill={color} />
        </svg>
      );
    case 9:
      // Designer fountain pen nib
      return (
        <svg viewBox="0 0 24 24" className="h-[0.78em] w-[0.78em]" fill="none" aria-hidden="true">
          <path d="M12 3L19 12.5L15 20.5H9L5 12.5L12 3Z" fill={color} />
          <line x1="12" y1="3" x2="12" y2="12" stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="12" cy="13" r="1.8" fill="#FFFFFF" />
        </svg>
      );
    case 10:
      // Geometric pixel flower cross
      return (
        <svg viewBox="0 0 5 5" shapeRendering="crispEdges" className="h-[0.72em] w-[0.72em]" aria-hidden="true">
          <rect x="1" y="0" width="1" height="1" fill={color} />
          <rect x="3" y="0" width="1" height="1" fill={color} />
          <rect x="0" y="1" width="1" height="1" fill={color} />
          <rect x="2" y="1" width="1" height="1" fill={color} opacity="0.7" />
          <rect x="4" y="1" width="1" height="1" fill={color} />
          <rect x="1" y="2" width="1" height="1" fill={color} opacity="0.7" />
          <rect x="2" y="2" width="1" height="1" fill="#F2B862" />
          <rect x="3" y="2" width="1" height="1" fill={color} opacity="0.7" />
          <rect x="0" y="3" width="1" height="1" fill={color} />
          <rect x="2" y="3" width="1" height="1" fill={color} opacity="0.7" />
          <rect x="4" y="3" width="1" height="1" fill={color} />
          <rect x="1" y="4" width="1" height="1" fill={color} />
          <rect x="3" y="4" width="1" height="1" fill={color} />
        </svg>
      );
    default:
      // Soft creative heart
      return (
        <svg viewBox="0 0 24 24" className="h-[0.76em] w-[0.76em]" fill="none" aria-hidden="true">
          <path
            d="M12 20.2C12 20.2 4 15.1 4 9.2C4 6.5 6.1 4.5 8.6 4.5C10.2 4.5 11.4 5.3 12 6.5C12.6 5.3 13.8 4.5 15.4 4.5C17.9 4.5 20 6.5 20 9.2C20 15.1 12 20.2 12 20.2Z"
            fill={color}
          />
        </svg>
      );
  }
}

interface KineticHeadlineProps {
  text: string;
  className?: string;
  seedOffset?: number;
}

/**
 * Interactive display line with generous word spacing where hovering any individual
 * letter morphs that letter into a bespoke creative art icon (flower, bird, butterfly,
 * star, leaf, plane, nib, etc.) only while hovered.
 */
export function KineticWordLine({ text, className = '', seedOffset = 0 }: KineticHeadlineProps) {
  const words = text.split(' ');
  let charCounter = seedOffset;

  return (
    <span className={`inline-flex flex-wrap items-baseline ${className}`} aria-label={text}>
      {words.map((word, wordIdx) => (
        <span
          key={`${word}-${wordIdx}`}
          className={`inline-flex items-baseline whitespace-nowrap ${
            wordIdx < words.length - 1 ? 'mr-[0.28em]' : ''
          }`}
        >
          {Array.from(word).map((char, charIdx) => {
            const isPunctuation = /[.,!?;:'"()-]/.test(char);
            const iconIdx = charCounter++;
            const color = ART_ICON_COLORS[iconIdx % ART_ICON_COLORS.length];

            if (isPunctuation) {
              return (
                <span
                  key={`${wordIdx}-${charIdx}`}
                  aria-hidden="true"
                  className="inline-block transition-colors duration-200 hover:text-[#C96D53]"
                >
                  {char}
                </span>
              );
            }

            return (
              <span
                key={`${wordIdx}-${charIdx}`}
                data-cursor="default"
                aria-hidden="true"
                className="group/letter relative inline-flex cursor-pointer items-center justify-center"
              >
                <span className="inline-block transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/letter:scale-50 group-hover/letter:-rotate-12 group-hover/letter:opacity-0">
                  {char}
                </span>
                <span className="pointer-events-none absolute inset-0 flex scale-50 rotate-12 items-center justify-center opacity-0 transition-all duration-250 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/letter:scale-110 group-hover/letter:rotate-0 group-hover/letter:opacity-100">
                  <CreativeArtGlyph index={iconIdx} color={color} />
                </span>
              </span>
            );
          })}
        </span>
      ))}
    </span>
  );
}
