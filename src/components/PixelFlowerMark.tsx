import { useState } from 'react';

interface PixelFlowerMarkProps {
  onClick?: () => void;
  size?: number;
  scrollRotation?: number;
  variant?: 'gold' | 'peach' | 'blue';
  label?: string;
}

const PALETTES = {
  gold: { petal: '#F2B862', highlight: '#F9DB96', center: '#B4543F' },
  peach: { petal: '#E9A782', highlight: '#F6CFBA', center: '#9E4935' },
  blue: { petal: '#94B3D1', highlight: '#C2D6EA', center: '#E9B95B' },
};

/**
 * Charming 5x5 pixel-art blossom mark mirroring the floating flower accent in the portfolio layout.
 */
export function PixelFlowerMark({
  onClick,
  size = 24,
  scrollRotation = 0,
  variant = 'gold',
  label = 'Plant a blossom',
}: PixelFlowerMarkProps) {
  const [popping, setPopping] = useState(false);
  const colors = PALETTES[variant];

  const handleClick = () => {
    setPopping(true);
    window.setTimeout(() => setPopping(false), 320);
    onClick?.();
  };

  // 5x5 pixel flower grid
  const cells = [
    [0, 1, 0, 1, 0],
    [1, 2, 1, 2, 1],
    [0, 1, 3, 1, 0],
    [1, 2, 1, 2, 1],
    [0, 1, 0, 1, 0],
  ];

  const interactive = Boolean(onClick);
  const content = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 5 5"
      shapeRendering="crispEdges"
      className="transition-transform duration-300 ease-out"
      style={{
        transform: `rotate(${scrollRotation}deg) scale(${popping ? 1.38 : 1})`,
      }}
      aria-hidden="true"
    >
      {cells.map((row, r) =>
        row.map((cell, c) => {
          if (cell === 0) return null;
          const fill =
            cell === 3 ? colors.center : cell === 2 ? colors.highlight : colors.petal;
          return <rect key={`${r}-${c}`} x={c} y={r} width={0.96} height={0.96} fill={fill} />;
        })
      )}
    </svg>
  );

  if (!interactive) {
    return <span className="inline-flex items-center justify-center">{content}</span>;
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      data-cursor="flower"
      aria-label={label}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full transition-transform duration-200 hover:scale-110 active:scale-95"
    >
      {content}
    </button>
  );
}
