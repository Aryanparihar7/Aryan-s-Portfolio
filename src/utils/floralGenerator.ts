export type FlowerPaletteName = 'meadow' | 'peach' | 'sage' | 'lavender' | 'sand';

export interface FlowerPixel {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  phase: number;
  layer: 'leaf' | 'petal' | 'center' | 'dust';
  angle: number;
  vAngle: number;
  scale: number;
  targetScale: number;
  /** True for user-planted blossoms so they pop in cleanly */
  planted?: boolean;
  /** Timestamp (ms) when a user-created pixel was painted */
  createdAt?: number;
  /** Duration (ms) to remain fully visible before fading */
  holdMs?: number;
  /** Duration (ms) of the smooth fade-out dissolve */
  fadeMs?: number;
}

export interface FlowerPalette {
  leaves: string[];
  petalsPrimary: string[];
  petalsSecondary: string[];
  petalsAccent: string[];
  centers: string[];
}

export const FLOWER_PALETTES: Record<FlowerPaletteName, FlowerPalette> = {
  meadow: {
    leaves: ['#2B4434', '#3F6248', '#5E8061', '#7A9B74', '#9EB591', '#4C6B52'],
    petalsPrimary: ['#F3C9A8', '#E9A782', '#F8DFC8', '#DF8E70', '#F0B693'],
    petalsSecondary: ['#94B3D1', '#6E91B5', '#B5CDE3', '#5A7B9C', '#C8DAEB'],
    petalsAccent: ['#F2B862', '#F7D286', '#E09248', '#C96D53', '#B4543F', '#E7A089'],
    centers: ['#9E4935', '#D67C3B', '#5A372B', '#E9B95B', '#FBF5EA'],
  },
  peach: {
    leaves: ['#6D8768', '#8FA485', '#4D6A51'],
    petalsPrimary: ['#F7DFD0', '#F0C2AB', '#E59F85', '#FCECE2'],
    petalsSecondary: ['#E8AE68', '#F2CB8D', '#D98C6A'],
    petalsAccent: ['#C96D53', '#B55B4A', '#F4D5B8'],
    centers: ['#A54D3A', '#D98C47', '#FFF8F2'],
  },
  sage: {
    leaves: ['#2E4A39', '#4A6E56', '#729478', '#A5BFA6'],
    petalsPrimary: ['#DCE8DE', '#C2D8C8', '#EAF2EC'],
    petalsSecondary: ['#89A9BE', '#6E90A8', '#B8CEDC'],
    petalsAccent: ['#E2B576', '#D58F6B', '#F2D8AE'],
    centers: ['#496350', '#B36F48', '#F7FAF7'],
  },
  lavender: {
    leaves: ['#5E7F74', '#86A398', '#415E56'],
    petalsPrimary: ['#D7D6EC', '#B8B5DF', '#ECEBF7'],
    petalsSecondary: ['#92B4D4', '#6E96BC', '#C1D7EC'],
    petalsAccent: ['#E7A99A', '#F0C6B8', '#D3857A'],
    centers: ['#5C578A', '#CF845C', '#FAF9FD'],
  },
  sand: {
    leaves: ['#5E7358', '#86977B', '#42533E'],
    petalsPrimary: ['#F2DEC7', '#E7C5A2', '#FAF0E4'],
    petalsSecondary: ['#D89D6D', '#C97B55', '#EBC194'],
    petalsAccent: ['#91A8C0', '#B8C9DA', '#B85F47'],
    centers: ['#8E4D36', '#C98A42', '#FFF9F0'],
  },
};

/**
 * Deterministic mulberry32 PRNG so floral compositions look artfully balanced on every load.
 */
export function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

export interface MeadowConfig {
  width: number;
  height: number;
  cellSize: number;
  seed: number;
  variant: 'hero' | 'footer';
  paletteName?: FlowerPaletteName;
}

interface BloomCenter {
  cx: number;
  cy: number;
  radius: number;
  petals: number;
  colors: string[];
  centerColor: string;
  angleOffset: number;
}

/**
 * Generates an organic pixel-mosaic botanical meadow aligned to a crisp square grid,
 * inspired by cross-stitch tapestries and painterly pixel illustrations.
 */
export function generateMeadowPixels(config: MeadowConfig): FlowerPixel[] {
  const { width, height, cellSize, seed, variant, paletteName = 'meadow' } = config;
  const rng = createSeededRng(seed);
  const palette = FLOWER_PALETTES[paletteName];
  const cols = Math.max(12, Math.floor(width / cellSize));
  const rows = Math.max(8, Math.floor(height / cellSize));

  const pixels: FlowerPixel[] = [];
  const gridMap = new Map<string, FlowerPixel>();

  const setCell = (
    gx: number,
    gy: number,
    color: string,
    alpha: number,
    layer: FlowerPixel['layer'],
    sizeFactor = 0.88
  ) => {
    if (gx < 0 || gy < 0 || gx >= cols || gy >= rows) return;
    const key = `${gx},${gy}`;
    const existing = gridMap.get(key);
    const priority: Record<FlowerPixel['layer'], number> = {
      dust: 0,
      leaf: 1,
      petal: 2,
      center: 3,
    };
    if (existing && priority[existing.layer] > priority[layer]) return;

    const homeX = gx * cellSize + cellSize * 0.5;
    const homeY = gy * cellSize + cellSize * 0.5;
    const px: FlowerPixel = {
      homeX,
      homeY,
      x: homeX,
      y: homeY,
      vx: 0,
      vy: 0,
      size: Math.max(2.5, cellSize * sizeFactor),
      color,
      alpha,
      phase: rng() * Math.PI * 2,
      layer,
      angle: 0,
      vAngle: 0,
      scale: 1,
      targetScale: 1,
    };
    gridMap.set(key, px);
  };

  if (variant === 'footer') {
    const isNarrowFooter = cols < 72;

    // 1. Lush rolling grass turf along the very bottom edge across 100% width
    const hillPhaseA = rng() * Math.PI * 2;
    const hillPhaseB = rng() * Math.PI * 2;
    for (let gx = 0; gx < cols; gx++) {
      const nx = gx / Math.max(1, cols - 1);
      // Gentle garden swell: slightly taller on the right, softer low bank on the left behind "Hey Folks!"
      const slopeBoost = !isNarrowFooter && nx > 0.42 ? ((nx - 0.42) / 0.58) * 3.2 : 0;
      const baseTurf = isNarrowFooter ? 2.2 : nx < 0.28 ? 1.9 : 2.6;
      const turfHeight = Math.round(
        baseTurf +
          slopeBoost +
          Math.sin(nx * Math.PI * 3.2 + hillPhaseA) * (isNarrowFooter ? 0.8 : 1.15) +
          Math.cos(nx * Math.PI * 6.5 + hillPhaseB) * 0.55 +
          rng() * 0.8
      );
      for (let h = 0; h < turfHeight; h++) {
        const gy = rows - 1 - h;
        const isTop = h >= turfHeight - 1;
        const isDeep = h <= 1;
        const grassColor = isDeep
          ? pick(palette.leaves.slice(0, Math.min(2, palette.leaves.length)), rng)
          : isTop
            ? pick(palette.leaves.slice(-Math.min(2, palette.leaves.length)), rng)
            : pick(palette.leaves, rng);
        setCell(
          gx,
          gy,
          grassColor,
          isTop ? 0.8 + rng() * 0.18 : 0.9 + rng() * 0.1,
          'leaf',
          isTop ? 0.72 + rng() * 0.16 : 0.9
        );
      }
    }

    // 2. Organic slender grass blades sprouting upward from the turf across 100% width
    let gxCursor = 0.5;
    while (gxCursor < cols - 0.5) {
      const baseX = Math.round(gxCursor);
      const nx = baseX / Math.max(1, cols - 1);
      const rightBoost = !isNarrowFooter && nx > 0.4 ? ((nx - 0.4) / 0.6) * 5.5 : 0;
      const bladeHeight = isNarrowFooter
        ? Math.round(3.5 + rng() * 4.5)
        : Math.round(4 + rightBoost * 0.6 + rng() * (nx > 0.4 ? 10 : 4.5));
      const lean = (rng() - 0.5) * (isNarrowFooter ? 2.6 : 3.4);
      const shadeIdx = Math.floor(rng() * palette.leaves.length);
      const bladeColor = palette.leaves[shadeIdx];

      for (let h = 0; h < bladeHeight; h++) {
        const t = h / Math.max(1, bladeHeight - 1);
        const px = Math.round(baseX + lean * t * t);
        const py = rows - 1 - h;
        if (py < 0) break;
        const sizeFactor = t > 0.72 ? 0.46 + (1 - t) * 0.6 : 0.72;
        setCell(px, py, bladeColor, t > 0.75 ? 0.72 + rng() * 0.2 : 0.88 + rng() * 0.12, 'leaf', sizeFactor);
      }
      gxCursor += 1.55 + rng() * 1.45;
    }

    // 3. Tall and short garden flowers rooted at the bottom with curved stems, side leaves, and scalloped blooms
    const flowerCount = isNarrowFooter
      ? Math.max(11, Math.round(cols * 0.21))
      : Math.max(18, Math.round(cols * 0.155));
    const gardenBlooms: BloomCenter[] = [];

    for (let i = 0; i < flowerCount; i++) {
      const t = i / Math.max(1, flowerCount - 1);
      const bx = Math.max(2, Math.min(cols - 3, cols * (0.04 + t * 0.92 + (rng() - 0.5) * 0.05)));
      const nx = bx / Math.max(1, cols - 1);

      // On narrow mobile screens keep the whole garden flourishing cleanly below the "Hey Folks!" copy.
      // On tablet/desktop keep the left side lower and grow the right half into a taller, lush canopy.
      let by: number;
      if (isNarrowFooter) {
        by = rows * (0.68 + rng() * 0.2);
      } else if (nx < 0.36) {
        by = rows * (0.76 + rng() * 0.14);
      } else if (nx < 0.55) {
        by = rows * (0.48 + rng() * 0.34);
      } else {
        by = rows * (0.2 + rng() * 0.55);
      }

      const stemBaseX = bx + (rng() - 0.5) * (isNarrowFooter ? 3.5 : 5);
      const stemCurve = (rng() - 0.5) * (isNarrowFooter ? 3.2 : 4.5);
      const stemSteps = Math.max(6, Math.round(rows - 1 - by));
      const stemColor = pick(palette.leaves.slice(0, Math.min(3, palette.leaves.length)), rng);
      const leafColor = pick(palette.leaves, rng);

      for (let s = 0; s <= stemSteps; s++) {
        const st = s / Math.max(1, stemSteps);
        const sx = Math.round(
          stemBaseX + (bx - stemBaseX) * st + Math.sin(st * Math.PI) * stemCurve
        );
        const sy = Math.round(rows - 1 - st * (rows - 1 - by));
        setCell(sx, sy, stemColor, 0.92, 'leaf', st > 0.8 ? 0.62 : 0.72);

        // Add charming small angled side leaves along taller stems
        if (stemSteps > 12 && (s === Math.round(stemSteps * 0.4) || s === Math.round(stemSteps * 0.68))) {
          const dir = rng() > 0.5 ? 1 : -1;
          setCell(sx + dir, sy, leafColor, 0.88, 'leaf', 0.68);
          setCell(sx + dir * 2, sy - 1, leafColor, 0.82, 'leaf', 0.64);
          setCell(sx + dir * 3, sy - 1, leafColor, 0.66, 'leaf', 0.48);
        }
      }

      const r = (nx < 0.38 ? 2.2 : 2.8) + rng() * (nx < 0.38 ? 1.8 : 3.4);
      const toneRoll = rng();
      const colors =
        toneRoll < 0.35
          ? palette.petalsPrimary
          : toneRoll < 0.68
            ? palette.petalsSecondary
            : palette.petalsAccent;

      gardenBlooms.push({
        cx: bx,
        cy: by,
        radius: r,
        petals: 5 + Math.floor(rng() * 4),
        colors,
        centerColor: pick(palette.centers, rng),
        angleOffset: rng() * Math.PI * 2,
      });
    }

    // Draw scalloped blooms crowning each stem
    for (const bloom of gardenBlooms) {
      const maxR = bloom.radius * 1.15;
      for (let gy = Math.floor(bloom.cy - maxR); gy <= Math.ceil(bloom.cy + maxR); gy++) {
        for (let gx = Math.floor(bloom.cx - maxR); gx <= Math.ceil(bloom.cx + maxR); gx++) {
          const dx = gx - bloom.cx;
          const dy = gy - bloom.cy;
          const dist = Math.hypot(dx, dy);
          if (dist > maxR) continue;
          const theta = Math.atan2(dy, dx) + bloom.angleOffset;
          const lobe = 0.76 + 0.28 * Math.cos(theta * bloom.petals);
          const targetR = bloom.radius * lobe;

          if (dist <= Math.max(0.95, bloom.radius * 0.28)) {
            if (rng() > 0.12) {
              setCell(gx, gy, bloom.centerColor, 0.96, 'center', 0.9);
            }
          } else if (dist <= targetR) {
            const edgeRatio = dist / targetR;
            if (edgeRatio > 0.84 && rng() < 0.38) continue;
            const color = edgeRatio > 0.72 && rng() > 0.45 ? bloom.colors[0] : pick(bloom.colors, rng);
            setCell(
              gx,
              gy,
              color,
              edgeRatio > 0.82 ? 0.7 + rng() * 0.22 : 0.9 + rng() * 0.1,
              'petal',
              edgeRatio > 0.84 ? 0.56 : 0.88
            );
          }
        }
      }

      // Delicate drifting pollen rising lightly above each bloom
      for (let d = 0; d < 6; d++) {
        const angle = -Math.PI * (0.15 + rng() * 0.7);
        const dist = bloom.radius * (1.05 + rng() * 1.15);
        const px = Math.round(bloom.cx + Math.cos(angle) * dist);
        const py = Math.round(bloom.cy + Math.sin(angle) * dist);
        if (rng() > 0.4) {
          setCell(
            px,
            py,
            rng() > 0.65 ? pick(palette.leaves, rng) : pick(bloom.colors, rng),
            0.38 + rng() * 0.42,
            'dust',
            0.42 + rng() * 0.3
          );
        }
      }
    }

    gridMap.forEach((value) => pixels.push(value));
    return pixels;
  }

  // Build focal flower clusters for the sweeping hero meadow
  const blooms: BloomCenter[] = [];
  const bloomCount = Math.max(20, Math.round(cols * 0.21));

  // Slight per-seed variation so every reload prints a noticeably distinct hero layout
  const archDirection = rng() > 0.5 ? 1 : -1;
  const archStrength = 0.16 + rng() * 0.14;
  const verticalBase = 0.5 + (rng() - 0.5) * 0.12;
  const startX = 0.12 + rng() * 0.1;

  for (let i = 0; i < bloomCount; i++) {
    // Sweep organically across the right & lower-center with unique curve each reload
    const t = i / Math.max(1, bloomCount - 1);
    let bx = cols * (startX + t * (0.95 - startX) + (rng() - 0.5) * 0.22);
    const arch = Math.sin(t * Math.PI * (1 + rng() * 0.35)) * archStrength * archDirection;
    const by = rows * (verticalBase - arch + (rng() - 0.5) * 0.44);
    // Keep top-left corner airy for negative space near the headline tagline
    if (bx < cols * 0.2 && by < rows * 0.42) {
      bx += cols * 0.24;
    }

    const r = 4.4 + rng() * 5.2;
    const toneRoll = rng();
    const colors =
      toneRoll < 0.36
        ? palette.petalsPrimary
        : toneRoll < 0.68
          ? palette.petalsSecondary
          : palette.petalsAccent;

    blooms.push({
      cx: bx,
      cy: by,
      radius: r,
      petals: 5 + Math.floor(rng() * 4),
      colors,
      centerColor: pick(palette.centers, rng),
      angleOffset: rng() * Math.PI * 2,
    });
  }

  // Secondary leaf anchors for organic dark botanical framing
  const leafClusters: Array<{ cx: number; cy: number; rx: number; ry: number }> = [];
  const leafCount = Math.max(14, Math.round(bloomCount * 1.15));
  for (let i = 0; i < leafCount; i++) {
    const parent = blooms[Math.floor(rng() * blooms.length)];
    leafClusters.push({
      cx: parent.cx + (rng() - 0.5) * 9,
      cy: parent.cy + (rng() - 0.35) * 7,
      rx: 3 + rng() * 4.5,
      ry: 2.2 + rng() * 3.8,
    });
  }

  // 1. Lay down botanical sage/forest leaves underneath
  for (const leaf of leafClusters) {
    const minX = Math.floor(leaf.cx - leaf.rx);
    const maxX = Math.ceil(leaf.cx + leaf.rx);
    const minY = Math.floor(leaf.cy - leaf.ry);
    const maxY = Math.ceil(leaf.cy + leaf.ry);
    for (let gy = minY; gy <= maxY; gy++) {
      for (let gx = minX; gx <= maxX; gx++) {
        const dx = (gx - leaf.cx) / leaf.rx;
        const dy = (gy - leaf.cy) / leaf.ry;
        const dist = dx * dx + dy * dy;
        if (dist <= 1 && rng() > dist * 0.55) {
          const isDark = dist < 0.55 && rng() > 0.35;
          setCell(
            gx,
            gy,
            isDark ? pick(palette.leaves.slice(0, 3), rng) : pick(palette.leaves, rng),
            0.78 + rng() * 0.22,
            'leaf',
            dist > 0.7 ? 0.62 : 0.86
          );
        }
      }
    }
  }

  // 2. Sculpt scalloped cross-stitch flower petals
  for (const bloom of blooms) {
    const maxR = bloom.radius * 1.15;
    const minX = Math.floor(bloom.cx - maxR);
    const maxX = Math.ceil(bloom.cx + maxR);
    const minY = Math.floor(bloom.cy - maxR);
    const maxY = Math.ceil(bloom.cy + maxR);

    for (let gy = minY; gy <= maxY; gy++) {
      for (let gx = minX; gx <= maxX; gx++) {
        const dx = gx - bloom.cx;
        const dy = gy - bloom.cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxR) continue;
        const theta = Math.atan2(dy, dx) + bloom.angleOffset;
        const lobe = 0.76 + 0.28 * Math.cos(theta * bloom.petals);
        const targetR = bloom.radius * lobe;

        if (dist <= bloom.radius * 0.28) {
          // Dense warm flower heart
          if (rng() > 0.14) {
            setCell(gx, gy, bloom.centerColor, 0.96, 'center', 0.92);
          }
        } else if (dist <= targetR) {
          const edgeRatio = dist / targetR;
          if (edgeRatio > 0.82 && rng() < 0.42) continue;
          const color =
            edgeRatio > 0.72 && rng() > 0.45
              ? bloom.colors[0]
              : pick(bloom.colors, rng);
          setCell(
            gx,
            gy,
            color,
            edgeRatio > 0.8 ? 0.68 + rng() * 0.25 : 0.9 + rng() * 0.1,
            'petal',
            edgeRatio > 0.84 ? 0.56 : 0.88
          );
        }
      }
    }
  }

  // 3. Soft drifting pollen / confetti pixel dust around edges for airy painterly dissolve
  for (const bloom of blooms) {
    const dustCount = 12;
    for (let d = 0; d < dustCount; d++) {
      const angle = rng() * Math.PI * 2;
      const dist = bloom.radius * (0.95 + rng() * 1.15);
      const gx = Math.round(bloom.cx + Math.cos(angle) * dist);
      const gy = Math.round(bloom.cy + Math.sin(angle) * dist);
      if (variant === 'hero' && gx < cols * 0.16 && gy < rows * 0.44) continue;
      if (rng() > 0.45) {
        const useLeaf = rng() > 0.65;
        setCell(
          gx,
          gy,
          useLeaf ? pick(palette.leaves, rng) : pick(bloom.colors, rng),
          0.35 + rng() * 0.48,
          'dust',
          0.42 + rng() * 0.36
        );
      }
    }
  }

  gridMap.forEach((value) => pixels.push(value));
  return pixels;
}

/**
 * Generates a single charming pixel blossom burst when a user clicks to plant a flower.
 */
export function createSingleBlossomPixels(
  cx: number,
  cy: number,
  cellSize: number,
  seed: number,
  paletteName: FlowerPaletteName = 'meadow'
): FlowerPixel[] {
  const rng = createSeededRng(seed);
  const palette = FLOWER_PALETTES[paletteName];
  const toneRoll = rng();
  const petalSet =
    toneRoll < 0.33
      ? palette.petalsPrimary
      : toneRoll < 0.66
        ? palette.petalsSecondary
        : palette.petalsAccent;
  const centerColor = pick(palette.centers, rng);
  const leafColor = pick(palette.leaves, rng);

  // Handcrafted crisp 7x7 botanical stamp pattern
  const pattern = [
    [0, 0, 1, 1, 1, 0, 0],
    [0, 1, 1, 1, 1, 1, 0],
    [1, 1, 2, 2, 2, 1, 1],
    [1, 1, 2, 3, 2, 1, 1],
    [1, 1, 2, 2, 2, 1, 1],
    [0, 4, 1, 1, 1, 4, 0],
    [0, 0, 4, 0, 4, 0, 0],
  ];

  const half = 3;
  const result: FlowerPixel[] = [];

  for (let row = 0; row < pattern.length; row++) {
    for (let col = 0; col < pattern[row].length; col++) {
      const code = pattern[row][col];
      if (code === 0) continue;
      if (code === 1 && rng() < 0.14) continue;
      const hx = cx + (col - half) * cellSize;
      const hy = cy + (row - half) * cellSize;
      const color =
        code === 3
          ? centerColor
          : code === 4
            ? leafColor
            : code === 2
              ? petalSet[Math.min(1, petalSet.length - 1)]
              : pick(petalSet, rng);

      const angle = Math.atan2(hy - cy, hx - cx);
      const speed = 1.4 + rng() * 3.8;
      result.push({
        homeX: hx,
        homeY: hy,
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        size: cellSize * 0.9,
        color,
        alpha: 0.96,
        phase: rng() * Math.PI * 2,
        layer: code === 3 ? 'center' : code === 4 ? 'leaf' : 'petal',
        angle: (rng() - 0.5) * 0.6,
        vAngle: (rng() - 0.5) * 0.25,
        scale: 0.1,
        targetScale: 1,
        planted: true,
      });
    }
  }
  return result;
}

/**
 * Computes the remaining opacity multiplier [0..1] for a painted/planted pixel.
 * Holds at full visibility for `holdMs`, then smoothly dissolves over `fadeMs`.
 */
export function computePlantedFadeMultiplier(
  ageMs: number,
  holdMs = 3800,
  fadeMs = 2600
): number {
  if (ageMs <= holdMs) return 1;
  if (fadeMs <= 0) return 0;
  const progress = Math.min(1, Math.max(0, (ageMs - holdMs) / fadeMs));
  // Smooth ease-out dissolve
  const remaining = 1 - progress;
  return remaining * remaining * (3 - 2 * remaining);
}

/**
 * Available curated botanical palettes for randomized meadow compositions.
 */
export const FLOWER_PALETTE_NAMES: readonly FlowerPaletteName[] = [
  'meadow',
  'peach',
  'sage',
  'lavender',
  'sand',
] as const;

/**
 * Generates a fresh random seed and palette combination on each page load.
 */
export function createRandomMeadowPreset(randomFn: () => number = Math.random): {
  seed: number;
  paletteName: FlowerPaletteName;
} {
  const seed = Math.floor(randomFn() * 900_000_000) + 1000;
  const paletteName = FLOWER_PALETTE_NAMES[Math.floor(randomFn() * FLOWER_PALETTE_NAMES.length)];
  return { seed, paletteName };
}
