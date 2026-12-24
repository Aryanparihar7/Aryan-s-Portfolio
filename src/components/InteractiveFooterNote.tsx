import { useState } from 'react';
import { Brush, Feather, Send } from 'lucide-react';

interface InteractiveFooterNoteProps {
  onOpenNote: () => void;
  onFocusBrush: () => void;
}

export function InteractiveFooterNote({
  onOpenNote,
  onFocusBrush,
}: InteractiveFooterNoteProps) {
  const [hoveredPart, setHoveredPart] = useState<'none' | 'send' | 'brush'>('none');
  const [brushPopKey, setBrushPopKey] = useState(0);
  const [showInkHint, setShowInkHint] = useState(false);

  const handleSendClick = () => {
    onOpenNote();
  };

  const handleBrushClick = () => {
    setBrushPopKey((prev) => prev + 1);
    setShowInkHint(true);
    onFocusBrush();
    window.setTimeout(() => setShowInkHint(false), 1800);
  };

  return (
    <p className="relative mt-5 max-w-[33ch] text-[16px] leading-[1.68] text-[#2E2720] lg:text-neutral-600">
      <span>You can </span>

      {/* Interactive Phrase 1: Send thoughts -> opens Contact Note modal */}
      <button
        type="button"
        onClick={handleSendClick}
        onMouseEnter={() => setHoveredPart('send')}
        onMouseLeave={() => setHoveredPart('none')}
        onFocus={() => setHoveredPart('send')}
        onBlur={() => setHoveredPart('none')}
        data-testid="footer-note-send-btn"
        className="footer-ink-phrase pointer-events-auto relative inline text-left font-medium text-[#141414] transition-colors duration-250 hover:text-[#B4543F] focus-visible:text-[#B4543F]"
      >
        <span
          className={`relative z-10 underline decoration-[#B4543F]/45 decoration-[1.5px] underline-offset-[4px] transition-all duration-300 ${
            hoveredPart === 'send' ? 'decoration-[#B4543F] decoration-[2px]' : ''
          }`}
        >
          send me your thoughts
        </span>
        {/* Tiny paper plane gliding upward above phrase on hover (zero layout shift) */}
        <Send
          aria-hidden="true"
          className={`pointer-events-none absolute -right-3 -top-3.5 h-[13px] w-[13px] text-[#B4543F] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            hoveredPart === 'send'
              ? 'translate-x-[3px] -translate-y-[2px] rotate-6 scale-110 opacity-100'
              : 'translate-x-[-4px] translate-y-[4px] scale-75 opacity-0'
          }`}
        />
      </button>

      <span>. Or just </span>

      {/* Interactive Phrase 2: Pick a brush -> highlights & guides user to the linen canvas */}
      <button
        type="button"
        onClick={handleBrushClick}
        onMouseEnter={() => setHoveredPart('brush')}
        onMouseLeave={() => setHoveredPart('none')}
        onFocus={() => setHoveredPart('brush')}
        onBlur={() => setHoveredPart('none')}
        data-testid="footer-note-brush-btn"
        className="footer-ink-phrase pointer-events-auto relative inline rounded-sm px-[2px] text-left font-medium text-[#141414] transition-colors duration-250 hover:text-[#2B4434] focus-visible:text-[#2B4434]"
      >
        {/* Soft painterly sage/ochre wash sweeping behind the phrase on hover */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-[-2px] inset-y-[1px] -z-0 origin-left rounded-[4px] bg-gradient-to-r from-[#E6EEDB]/90 via-[#F4E6C9]/85 to-[#E9D7CF]/80 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            hoveredPart === 'brush' || showInkHint ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
          }`}
        />
        <span
          className={`relative z-10 underline decoration-[#2B4434]/30 decoration-[1.5px] underline-offset-[4px] transition-colors duration-300 ${
            hoveredPart === 'brush' || showInkHint ? 'decoration-transparent' : ''
          }`}
        >
          pick a brush and pen down your thoughts.
        </span>
        {/* Animated floating brush/feather mark on hover or click (zero layout shift) */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -right-3 -top-3.5 z-20 inline-flex items-center transition-all duration-300 ${
            hoveredPart === 'brush' || showInkHint
              ? 'translate-y-[-2px] rotate-[-8deg] scale-110 text-[#2B4434] opacity-100'
              : 'translate-y-[4px] scale-75 opacity-0'
          }`}
        >
          {showInkHint ? (
            <Feather className="h-[13px] w-[13px]" />
          ) : (
            <Brush className="h-[13px] w-[13px]" />
          )}
        </span>

        {/* Delicate floating ink-drop confirmation toast on click */}
        {showInkHint && (
          <span
            key={brushPopKey}
            aria-hidden="true"
            className="pointer-events-none absolute right-0 -top-6 z-30 whitespace-nowrap rounded-full bg-[#2B4434] px-2.5 py-0.5 text-[11px] font-medium tracking-[0.01em] text-white shadow-sm footer-ink-toast"
          >
            Canvas ready
          </span>
        )}
      </button>
    </p>
  );
}
