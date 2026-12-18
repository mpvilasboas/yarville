import { CHRISTMAS_THEME } from '../config/theme';
import type { AvatarAppearance, Direction, NpcId } from '../types/game';

/**
 * Strict 16-bit SNES 3/4 Top-Down Pixel Art Generator
 * - 16x16 px per tile/prop
 * - 16x32 px per character
 * - 4-shade hue-shifted color ramps (cool shadows, warm highlights, NO pure black/white)
 * - Selective outlining (sel-out) & clean cluster shading
 */

export const RAMP = {
  grass: ['#224c3a', '#357343', '#5ba24c', '#92c956'] as const,
  foliage: ['#183a37', '#295e3a', '#448c40', '#7dc24d'] as const,
  sidewalk: ['#3c4059', '#616782', '#9197ae', '#c6cad6'] as const,
  asphalt: ['#1e2136', '#2d314d', '#434866', '#5e6482'] as const,
  brick: ['#4a2033', '#7a333d', '#b34b46', '#d97c5b'] as const,
  wood: ['#3e2226', '#6b3e2e', '#9e623d', '#cf9359'] as const,
  plaster: ['#5f5a75', '#968da3', '#cfc5cd', '#f5eedc'] as const,
  denim: ['#1e2a4a', '#2b4570', '#3d6b99', '#6aa3c4'] as const,
  terracotta: ['#472136', '#7d343d', '#b55445', '#de8657'] as const,
  gold: ['#6b3b24', '#ab6527', '#e09f33', '#fae078'] as const,
  glass: ['#243b61', '#386291', '#5da0c9', '#b8e8f5'] as const,
  steel: ['#2b3147', '#4b5573', '#7c88a6', '#bcc6db'] as const,
  crimson: ['#4a1b34', '#852844', '#bf3f4d', '#eb7a6c'] as const,
  mint: ['#1e4247', '#2e6e65', '#4ca688', '#8ad6a7'] as const,
};

export function createPixelCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

function p(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, w = 1, h = 1) {
  ctx.fillStyle = color;
  ctx.fillRect(x | 0, y | 0, w | 0, h | 0);
}

/** Shift a hex color cooler for shadows or warmer for highlights (never pure black/white) */
export function hueShiftRamp(hex: string): readonly [string, string, string, string] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return RAMP.denim;
  const num = parseInt(clean, 16);
  const r = (num >> 16) & 0xff;
  const g = (num >> 8) & 0xff;
  const b = num & 0xff;

  const clamp = (n: number) => Math.max(18, Math.min(244, Math.round(n)));
  const toHex = (rr: number, gg: number, bb: number) =>
    `#${((1 << 24) + (clamp(rr) << 16) + (clamp(gg) << 8) + clamp(bb)).toString(16).slice(1)}`;

  // 0: sel-out dark cool shadow (shifted toward indigo/violet)
  const s0 = toHex(r * 0.42 + 12, g * 0.36 + 10, b * 0.56 + 26);
  // 1: mid shadow (slightly cooler)
  const s1 = toHex(r * 0.72 + 6, g * 0.68 + 6, b * 0.84 + 14);
  // 2: base midtone
  const s2 = toHex(r, g, b);
  // 3: warm highlight (shifted toward warm yellow)
  const s3 = toHex(r + (245 - r) * 0.35, g + (240 - g) * 0.32, b + (200 - b) * 0.16);
  return [s0, s1, s2, s3] as const;
}

/** Draw a 16x16 tile from an ASCII 16x16 grid mapped to a 4-color ramp */
function drawAsciiTile(
  ctx: CanvasRenderingContext2D,
  rows: string[],
  palette: Record<string, string>,
  ox = 0,
  oy = 0,
) {
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      const col = palette[ch];
      if (col) p(ctx, ox + x, oy + y, col);
    }
  }
}

export function createGrassTile(variant: number): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(16, 16);
  const [, g1, g2, g3] = RAMP.grass;
  p(ctx, 0, 0, g2, 16, 16);
  // Cluster shading patches
  p(ctx, 2, 2, g1, 3, 2);
  p(ctx, 10, 9, g1, 4, 2);
  p(ctx, 5, 11, g3, 3, 1);
  p(ctx, 11, 3, g3, 2, 1);

  if (variant === 1) {
    // Grass blade cluster
    p(ctx, 4, 6, g1, 1, 2);
    p(ctx, 5, 5, g3, 1, 2);
    p(ctx, 12, 12, g1, 1, 2);
    p(ctx, 13, 11, g3, 1, 2);
  } else if (variant === 2) {
    // Tiny city park flower cluster
    p(ctx, 6, 7, RAMP.foliage[1], 3, 2);
    p(ctx, 7, 6, RAMP.gold[3], 1, 1);
    p(ctx, 6, 7, RAMP.gold[2], 1, 1);
    p(ctx, 8, 7, RAMP.gold[2], 1, 1);
  }
  return c;
}

export function createSidewalkTile(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(16, 16);
  const [s0, s1, s2, s3] = RAMP.sidewalk;
  p(ctx, 0, 0, s2, 16, 16);
  // Crisp bevelled concrete slabs with sel-out seams
  p(ctx, 0, 0, s3, 15, 1);
  p(ctx, 0, 0, s3, 1, 15);
  p(ctx, 0, 15, s1, 16, 1);
  p(ctx, 15, 0, s1, 1, 16);
  p(ctx, 0, 7, s1, 16, 1);
  p(ctx, 0, 8, s3, 15, 1);
  p(ctx, 7, 0, s1, 1, 7);
  p(ctx, 12, 8, s1, 1, 7);
  // Subtle wear cluster
  p(ctx, 3, 3, s3, 2, 1);
  p(ctx, 10, 12, s0, 1, 1);
  return c;
}

export function createRoadTile(hasCrosswalk = false): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(16, 16);
  const [a0, a1, a2, a3] = RAMP.asphalt;
  p(ctx, 0, 0, a1, 16, 16);
  p(ctx, 2, 4, a2, 3, 1);
  p(ctx, 10, 11, a2, 4, 1);
  p(ctx, 6, 14, a0, 2, 1);
  if (hasCrosswalk) {
    p(ctx, 2, 2, RAMP.plaster[3], 12, 3);
    p(ctx, 2, 5, RAMP.plaster[1], 12, 1);
    p(ctx, 2, 10, RAMP.plaster[3], 12, 3);
    p(ctx, 2, 13, RAMP.plaster[1], 12, 1);
  } else {
    // Dashed warm yellow road line
    p(ctx, 0, 7, a3, 16, 2);
    p(ctx, 3, 7, RAMP.gold[2], 5, 2);
    p(ctx, 3, 7, RAMP.gold[3], 5, 1);
  }
  return c;
}

export function createWoodFloorTile(dark = false): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(16, 16);
  const [w0, w1, w2, w3] = dark ? RAMP.wood : (['#4d2a2d', '#824b33', '#b87646', '#e0a569'] as const);
  p(ctx, 0, 0, w2, 16, 16);
  // Plank seams & warm highlight clusters
  p(ctx, 0, 7, w0, 16, 1);
  p(ctx, 0, 15, w0, 16, 1);
  p(ctx, 0, 1, w3, 16, 1);
  p(ctx, 0, 9, w3, 16, 1);
  p(ctx, 6, 0, w1, 1, 7);
  p(ctx, 13, 8, w1, 1, 7);
  p(ctx, 2, 3, w1, 3, 1);
  p(ctx, 9, 11, w1, 3, 1);
  return c;
}

export function createTileFloorTile(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(16, 16);
  const [, s1, s2, s3] = RAMP.plaster;
  p(ctx, 0, 0, s2, 16, 16);
  p(ctx, 0, 0, s3, 8, 8);
  p(ctx, 8, 8, s3, 8, 8);
  p(ctx, 0, 7, s1, 16, 1);
  p(ctx, 7, 0, s1, 1, 16);
  p(ctx, 0, 15, s1, 16, 1);
  p(ctx, 15, 0, s1, 1, 16);
  return c;
}

/** 16x16 Hue-Shifted Park Lake Water Tile (frozen ice in Christmas/winter theme) */
export function createWaterTile(isShoreEdge = false): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(16, 16);
  if (CHRISTMAS_THEME) {
    // Frosted frozen lake ice
    p(ctx, 0, 0, '#bae6fd', 16, 16);
    p(ctx, 0, 0, '#e0f2fe', 8, 8);
    p(ctx, 8, 8, '#a5d8fa', 8, 8);
    // Crisp ice surface shine & subtle cracks
    p(ctx, 2, 3, '#f0f9ff', 5, 1);
    p(ctx, 3, 2, '#ffffff', 3, 1);
    p(ctx, 9, 10, '#f0f9ff', 4, 1);
    p(ctx, 5, 7, '#7dd3fc', 3, 1);
    p(ctx, 7, 8, '#7dd3fc', 1, 2);
    p(ctx, 11, 3, '#f8fafc', 3, 1);
    p(ctx, 1, 12, '#93c5fd', 4, 1);
    if (isShoreEdge) {
      p(ctx, 0, 0, '#e2e8f0', 16, 2);
      p(ctx, 0, 0, '#f8fafc', 16, 1);
    }
    return c;
  }
  const [g0, g1, g2, g3] = RAMP.glass;
  p(ctx, 0, 0, g1, 16, 16);
  p(ctx, 2, 3, g2, 5, 1);
  p(ctx, 9, 10, g2, 4, 1);
  p(ctx, 4, 12, g3, 3, 1);
  p(ctx, 10, 4, g0, 3, 1);
  if (isShoreEdge) {
    p(ctx, 0, 0, g3, 16, 2);
    p(ctx, 0, 0, RAMP.sidewalk[2], 16, 1);
  }
  return c;
}

/** 16x16 Lush Hue-Shifted City Bush with Sel-Out */
export function createBushSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(16, 16);
  const [f0, f1, f2, f3] = RAMP.foliage;
  drawAsciiTile(
    ctx,
    [
      '....00000000....',
      '..002233322200..',
      '.02233333322210.',
      '.02333222322110.',
      '0223222222211110',
      '0222233222111110',
      '0122233321122110',
      '0112222211222110',
      '0111221111121100',
      '.01111111111100.',
      '..001111111100..',
      '....00000000....',
    ],
    { '0': f0, '1': f1, '2': f2, '3': f3 },
    0,
    3,
  );
  return c;
}

/** 32x48 City Tree with Sel-Out & 4-shade foliage */
export function createTreeSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(32, 48);
  const [f0, f1, f2, f3] = RAMP.foliage;
  const [w0, w1, w2, w3] = RAMP.wood;

  // Trunk
  p(ctx, 13, 28, w0, 6, 18);
  p(ctx, 14, 28, w2, 4, 17);
  p(ctx, 14, 29, w3, 1, 14);
  p(ctx, 17, 29, w1, 1, 16);

  // Layered canopy clusters (no pure black)
  const circles = [
    { cx: 16, cy: 18, r: 12, col: f0 },
    { cx: 16, cy: 17, r: 11, col: f1 },
    { cx: 15, cy: 15, r: 9, col: f2 },
    { cx: 13, cy: 11, r: 6, col: f3 },
    { cx: 20, cy: 14, r: 5, col: f2 },
    { cx: 19, cy: 12, r: 3, col: f3 },
  ];
  for (const b of circles) {
    for (let dy = -b.r; dy <= b.r; dy++) {
      for (let dx = -b.r; dx <= b.r; dx++) {
        if (dx * dx + dy * dy <= b.r * b.r) {
          p(ctx, b.cx + dx, b.cy + dy, b.col);
        }
      }
    }
  }
  return c;
}

/** 16x16 Furniture & Prop Sprites with Sel-Out */
export function createFurnitureSprite(itemId: string): HTMLCanvasElement {
  const [w0, w1, w2, w3] = RAMP.wood;
  const [d0, d1, d2, d3] = RAMP.denim;
  const [c0, c1, c2, c3] = RAMP.crimson;
  const [g0, g1, g2, g3] = RAMP.gold;
  const [f0, f1, f2, f3] = RAMP.foliage;
  const [s0, s1, s2, s3] = RAMP.steel;

  if (itemId === 'bed') {
    // 32x32 Cozy Apartment Bed
    const [c, ctx] = createPixelCanvas(32, 32);
    p(ctx, 4, 2, w0, 24, 28);
    p(ctx, 5, 3, w2, 22, 6);
    p(ctx, 6, 4, w3, 20, 2);
    // Mattress + Pillow
    p(ctx, 6, 9, RAMP.plaster[3], 20, 18);
    p(ctx, 8, 10, RAMP.plaster[2], 16, 4);
    // Cozy blue duvet
    p(ctx, 6, 15, d2, 20, 12);
    p(ctx, 6, 15, d3, 20, 2);
    p(ctx, 7, 18, d1, 18, 8);
    p(ctx, 5, 27, w1, 22, 2);
    return c;
  }

  if (itemId === 'fridge') {
    const [c, ctx] = createPixelCanvas(16, 32);
    p(ctx, 2, 4, s0, 12, 26);
    p(ctx, 3, 5, s2, 10, 24);
    p(ctx, 3, 5, s3, 3, 24);
    p(ctx, 3, 14, s1, 10, 1);
    p(ctx, 11, 8, s0, 1, 4);
    p(ctx, 11, 17, s0, 1, 6);
    p(ctx, 5, 7, RAMP.glass[3], 2, 1);
    return c;
  }

  if (itemId === 'sofa_cozy') {
    const [c, ctx] = createPixelCanvas(32, 16);
    p(ctx, 1, 2, d0, 30, 13);
    p(ctx, 2, 3, d1, 28, 4);
    p(ctx, 3, 7, d2, 26, 6);
    p(ctx, 4, 8, d3, 10, 3);
    p(ctx, 18, 8, d3, 10, 3);
    p(ctx, 2, 5, d2, 2, 8);
    p(ctx, 28, 5, d2, 2, 8);
    return c;
  }

  if (itemId === 'mesa_madeira') {
    const [c, ctx] = createPixelCanvas(32, 16);
    p(ctx, 1, 2, w0, 30, 11);
    p(ctx, 2, 3, w2, 28, 7);
    p(ctx, 3, 4, w3, 26, 2);
    p(ctx, 3, 12, w1, 3, 3);
    p(ctx, 26, 12, w1, 3, 3);
    return c;
  }

  if (itemId === 'tapete_cozy') {
    const [c, ctx] = createPixelCanvas(48, 32);
    p(ctx, 2, 2, c0, 44, 28);
    p(ctx, 3, 3, c2, 42, 26);
    p(ctx, 6, 6, g2, 36, 20);
    p(ctx, 8, 8, c1, 32, 16);
    p(ctx, 12, 12, g3, 24, 8);
    return c;
  }

  if (itemId === 'tapete_redondo') {
    const [c, ctx] = createPixelCanvas(32, 32);
    for (let y = 0; y < 32; y++) {
      for (let x = 0; x < 32; x++) {
        const d = Math.hypot(x - 15.5, y - 15.5);
        if (d < 14) p(ctx, x, y, d > 12.5 ? d0 : d > 9 ? d2 : d3);
      }
    }
    return c;
  }

  if (itemId === 'lareira_aconchegante') {
    const [c, ctx] = createPixelCanvas(32, 32);
    const [b0, b1, b2, b3] = RAMP.brick;
    p(ctx, 2, 4, b0, 28, 26);
    p(ctx, 3, 5, b2, 26, 24);
    p(ctx, 4, 6, b3, 24, 3);
    p(ctx, 5, 11, b1, 8, 3);
    p(ctx, 19, 11, b1, 8, 3);
    p(ctx, 8, 17, RAMP.asphalt[0], 16, 12);
    p(ctx, 11, 22, g1, 10, 6);
    p(ctx, 13, 20, g2, 6, 6);
    p(ctx, 15, 22, g3, 2, 4);
    return c;
  }

  if (itemId === 'pc_setup') {
    const [c, ctx] = createPixelCanvas(32, 16);
    p(ctx, 1, 5, s0, 30, 10);
    p(ctx, 2, 6, s2, 28, 8);
    p(ctx, 7, 1, s0, 12, 8);
    p(ctx, 8, 2, RAMP.glass[2], 10, 6);
    p(ctx, 9, 3, RAMP.glass[3], 4, 2);
    p(ctx, 22, 3, s0, 5, 8);
    p(ctx, 23, 4, RAMP.mint[3], 1, 4);
    return c;
  }

  // 16x16 props
  const [c, ctx] = createPixelCanvas(16, 16);
  switch (itemId) {
    case 'cadeira_madeira':
      p(ctx, 3, 2, w0, 10, 12);
      p(ctx, 4, 3, w2, 8, 4);
      p(ctx, 4, 8, w3, 8, 4);
      p(ctx, 4, 12, w1, 2, 3);
      p(ctx, 10, 12, w1, 2, 3);
      break;
    case 'poltrona_puff':
      p(ctx, 2, 3, c0, 12, 11);
      p(ctx, 3, 4, c2, 10, 9);
      p(ctx, 5, 5, c3, 6, 4);
      break;
    case 'mesinha_centro':
      p(ctx, 2, 3, w0, 12, 10);
      p(ctx, 3, 4, w2, 10, 6);
      p(ctx, 4, 5, w3, 8, 2);
      p(ctx, 3, 12, w1, 2, 3);
      p(ctx, 11, 12, w1, 2, 3);
      break;
    case 'estante_livros':
      p(ctx, 1, 0, w0, 14, 16);
      p(ctx, 2, 1, w1, 12, 14);
      p(ctx, 3, 2, c2, 2, 4);
      p(ctx, 6, 2, d2, 2, 4);
      p(ctx, 9, 2, g2, 2, 4);
      p(ctx, 3, 8, f2, 2, 4);
      p(ctx, 6, 8, c3, 2, 4);
      p(ctx, 10, 8, d3, 2, 4);
      break;
    case 'planta_vaso':
      p(ctx, 5, 10, RAMP.terracotta[0], 6, 5);
      p(ctx, 6, 11, RAMP.terracotta[2], 4, 3);
      p(ctx, 3, 3, f0, 10, 7);
      p(ctx, 4, 4, f2, 8, 5);
      p(ctx, 5, 2, f3, 5, 4);
      break;
    case 'cacto_fofo':
      p(ctx, 5, 10, RAMP.terracotta[1], 6, 5);
      p(ctx, 6, 3, f0, 4, 8);
      p(ctx, 7, 4, f2, 2, 6);
      p(ctx, 4, 5, f1, 2, 3);
      p(ctx, 10, 6, f1, 2, 3);
      p(ctx, 7, 2, c3, 2, 1);
      break;
    case 'abajur_chao':
      p(ctx, 5, 13, s0, 6, 2);
      p(ctx, 7, 6, s2, 2, 7);
      p(ctx, 4, 1, g0, 8, 6);
      p(ctx, 5, 2, g2, 6, 4);
      p(ctx, 6, 2, g3, 3, 3);
      break;
    case 'vela_suporte':
      p(ctx, 5, 11, g0, 6, 3);
      p(ctx, 6, 6, RAMP.plaster[3], 4, 5);
      p(ctx, 7, 3, g2, 2, 3);
      p(ctx, 7, 4, g3, 1, 1);
      break;
    case 'tv_retro':
      p(ctx, 2, 3, s0, 12, 11);
      p(ctx, 3, 4, s2, 10, 8);
      p(ctx, 4, 5, RAMP.glass[2], 8, 6);
      p(ctx, 5, 6, RAMP.glass[3], 3, 2);
      break;
    case 'vitrola_vinil':
      p(ctx, 2, 4, w0, 12, 10);
      p(ctx, 3, 5, w2, 10, 8);
      p(ctx, 5, 6, RAMP.asphalt[0], 6, 5);
      p(ctx, 7, 8, g2, 2, 1);
      break;
    default:
      p(ctx, 2, 2, w0, 12, 12);
      p(ctx, 3, 3, w2, 10, 10);
  }
  return c;
}

/** 64x48 (or WxH in 16px multiples) 16-bit City Building with Brick/Plaster Hue Shifting */
export function createCityBuildingSprite(
  wTiles: number,
  hTiles: number,
  wallRamp: readonly [string, string, string, string],
  roofRamp: readonly [string, string, string, string],
  awningRamp?: readonly [string, string, string, string],
): HTMLCanvasElement {
  const w = wTiles * 16;
  const h = hTiles * 16;
  const [c, ctx] = createPixelCanvas(w, h);

  const roofH = Math.floor(h * 0.44);

  // Subtle cozy chimney on houses (buildings without storefront awning)
  if (!awningRamp && w >= 48) {
    const chX = w - 16;
    p(ctx, chX, 0, RAMP.wood[0], 7, 8);
    p(ctx, chX + 1, 1, RAMP.brick[1], 5, 6);
    p(ctx, chX + 1, 1, RAMP.brick[2], 3, 2);
    p(ctx, chX - 1, 0, RAMP.sidewalk[1], 9, 2);
    p(ctx, chX, 0, RAMP.sidewalk[3], 7, 1);
  }

  // Refined Roof with staggered shingles, ridge cap & overhang shadow
  p(ctx, 0, 1, roofRamp[0], w, roofH - 1);
  p(ctx, 1, 2, roofRamp[2], w - 2, roofH - 4);
  // Crisp sunlit ridge cap along the very top
  p(ctx, 1, 1, roofRamp[3], w - 2, 2);
  p(ctx, 2, 2, roofRamp[3], w - 4, 1);
  // Staggered delicate roof shingles
  for (let ry = 4; ry < roofH - 3; ry += 4) {
    const rowIdx = Math.floor((ry - 4) / 4);
    const offset = (rowIdx % 2) * 3;
    p(ctx, 2, ry + 3, roofRamp[1], w - 4, 1);
    for (let rx = 2 + offset; rx < w - 5; rx += 6) {
      p(ctx, rx, ry, roofRamp[1], 1, 3);
      if ((rx + ry) % 12 < 6) {
        p(ctx, rx + 2, ry + 1, roofRamp[3], 2, 1);
      }
    }
  }
  // Eaves trim + scalloped bottom lip
  p(ctx, 0, roofH - 2, roofRamp[0], w, 2);
  for (let ex = 1; ex < w - 2; ex += 4) {
    p(ctx, ex, roofH - 2, roofRamp[1], 2, 1);
  }

  // Brick / Plaster Walls
  p(ctx, 1, roofH, wallRamp[0], w - 2, h - roofH);
  p(ctx, 2, roofH, wallRamp[2], w - 4, h - roofH - 1);

  // Soft eaves shadow cast onto top of the wall
  p(ctx, 2, roofH, wallRamp[1], w - 4, 2);

  // Delicate architectural corner quoins (left & right vertical stone trim)
  for (let qy = roofH + 2; qy < h - 5; qy += 4) {
    const qw = ((qy - roofH) / 4) % 2 === 0 ? 3 : 2;
    p(ctx, 2, qy, wallRamp[3], qw, 3);
    p(ctx, w - 2 - qw, qy, wallRamp[3], qw, 3);
    p(ctx, 2, qy + 2, wallRamp[1], qw, 1);
    p(ctx, w - 2 - qw, qy + 2, wallRamp[1], qw, 1);
  }

  // Subtle refined brick / plaster texture clusters
  for (let by = roofH + 4; by < h - 7; by += 5) {
    for (let bx = 6 + ((by - roofH) % 2) * 3; bx < w - 8; bx += 9) {
      p(ctx, bx, by, wallRamp[1], 3, 1);
      p(ctx, bx + 4, by + 2, wallRamp[3], 2, 1);
    }
  }

  // Stone foundation plinth at bottom
  p(ctx, 2, h - 4, RAMP.sidewalk[0], w - 4, 4);
  p(ctx, 2, h - 3, RAMP.sidewalk[1], w - 4, 2);
  p(ctx, 2, h - 4, RAMP.sidewalk[2], w - 4, 1);
  for (let sx = 4; sx < w - 5; sx += 7) {
    p(ctx, sx, h - 3, RAMP.sidewalk[0], 1, 2);
  }

  // Refined Front Door (centered at bottom)
  const doorX = Math.floor(w / 2) - 6;
  const doorY = h - 16;
  // Subtle wood casing frame & lintel
  p(ctx, doorX - 2, doorY - 2, RAMP.wood[0], 16, 2);
  p(ctx, doorX - 1, doorY - 1, RAMP.wood[3], 14, 1);
  p(ctx, doorX - 1, doorY, RAMP.wood[0], 14, 16);
  // Warm wood door base
  p(ctx, doorX, doorY, RAMP.wood[2], 12, 15);
  p(ctx, doorX, doorY, RAMP.wood[1], 12, 1);
  // Recessed decorative panels
  p(ctx, doorX + 2, doorY + 2, RAMP.wood[1], 8, 5);
  p(ctx, doorX + 3, doorY + 3, RAMP.wood[3], 6, 3);
  p(ctx, doorX + 2, doorY + 9, RAMP.wood[1], 8, 4);
  p(ctx, doorX + 3, doorY + 10, RAMP.wood[3], 6, 2);
  // Soft left highlight strip & brass doorknob with keyhole
  p(ctx, doorX + 1, doorY + 1, RAMP.wood[3], 1, 13);
  p(ctx, doorX + 9, doorY + 8, RAMP.gold[2], 2, 2);
  p(ctx, doorX + 9, doorY + 8, RAMP.gold[3], 1, 1);

  // Tiny brass wall lantern next to the front door
  if (w >= 48) {
    const lx = doorX - 4;
    const ly = doorY + 3;
    p(ctx, lx, ly - 1, RAMP.asphalt[0], 2, 1);
    p(ctx, lx, ly, RAMP.gold[3], 2, 2);
    p(ctx, lx, ly + 2, RAMP.asphalt[0], 2, 1);
  }

  // Storybook Framed Windows with sills, shutters (on houses) & tiny flower boxes
  const drawWin = (wx: number, wy: number) => {
    // Cozy shutters on non-awning houses
    if (!awningRamp) {
      p(ctx, wx - 3, wy, roofRamp[1], 2, 8);
      p(ctx, wx - 2, wy + 1, roofRamp[2], 1, 6);
      p(ctx, wx + 9, wy, roofRamp[1], 2, 8);
      p(ctx, wx + 9, wy + 1, roofRamp[2], 1, 6);
    }
    // Outer wood frame
    p(ctx, wx - 1, wy - 1, RAMP.wood[0], 10, 10);
    // Gradient glass pane with crisp diagonal glint
    p(ctx, wx, wy, RAMP.glass[1], 8, 8);
    p(ctx, wx, wy, RAMP.glass[2], 6, 6);
    p(ctx, wx + 1, wy + 1, RAMP.glass[3], 3, 2);
    p(ctx, wx + 1, wy + 3, RAMP.glass[3], 1, 1);
    // Delicate cross mullions
    p(ctx, wx + 4, wy, RAMP.wood[0], 1, 8);
    p(ctx, wx, wy + 4, RAMP.wood[0], 8, 1);
    // Wooden window sill
    p(ctx, wx - 2, wy + 9, RAMP.wood[0], 12, 2);
    p(ctx, wx - 1, wy + 9, RAMP.wood[3], 10, 1);
    // Delicate tiny flower box below sill on houses
    if (!awningRamp) {
      p(ctx, wx, wy + 11, RAMP.wood[1], 8, 2);
      p(ctx, wx + 1, wy + 10, RAMP.foliage[2], 6, 1);
      p(ctx, wx + 1, wy + 10, '#f472b6', 1, 1);
      p(ctx, wx + 4, wy + 10, '#fde047', 1, 1);
      p(ctx, wx + 6, wy + 10, '#fb7185', 1, 1);
    }
  };
  if (w >= 48) {
    const winY = awningRamp ? roofH + 8 : roofH + 5;
    drawWin(6, winY);
    drawWin(w - 14, winY);
  }

  // Optional striped storefront awning with fabric shadow & scalloped edge
  if (awningRamp) {
    const awY = roofH + 1;
    // Soft cast shadow beneath awning
    p(ctx, 4, awY + 5, wallRamp[1], w - 8, 2);
    for (let ax = 4; ax < w - 4; ax += 4) {
      const isMain = (ax / 4) % 2 === 0;
      const col = isMain ? awningRamp[2] : RAMP.plaster[3];
      const shade = isMain ? awningRamp[1] : RAMP.sidewalk[2];
      p(ctx, ax, awY, col, 4, 4);
      p(ctx, ax, awY + 3, shade, 4, 1);
      // Scalloped curved fringe lip
      p(ctx, ax + 1, awY + 4, isMain ? awningRamp[0] : RAMP.sidewalk[1], 2, 1);
    }
    p(ctx, 3, awY, awningRamp[0], 1, 4);
    p(ctx, w - 4, awY, awningRamp[0], 1, 4);
  }

  return c;
}

/** 16x32 Vertical Sleeping Pose (Head on pillow at top, tucked under duvet) */
export function createSleepingCharacterSprite(appearance: AvatarAppearance): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(16, 32);
  const skin = hueShiftRamp(appearance.skinColor);
  const hair = hueShiftRamp(appearance.hairColor);
  const shirt = hueShiftRamp(appearance.shirtColor);

  // Head resting upright on pillow
  p(ctx, 4, 5, skin[0], 8, 9);
  p(ctx, 5, 6, skin[2], 6, 7);
  p(ctx, 5, 6, skin[3], 3, 2);
  // Closed peaceful eyes
  p(ctx, 6, 10, RAMP.asphalt[0], 2, 1);
  p(ctx, 9, 10, RAMP.asphalt[0], 2, 1);
  // Hair
  p(ctx, 4, 4, hair[0], 8, 3);
  p(ctx, 5, 5, hair[2], 6, 2);
  // Shoulders & Arms resting at sides
  p(ctx, 4, 14, shirt[0], 8, 6);
  p(ctx, 5, 15, shirt[2], 6, 4);
  p(ctx, 3, 15, skin[2], 1, 4);
  p(ctx, 12, 15, skin[2], 1, 4);
  return c;
}

export type HotbarItemId =
  | 'apt_key'
  | 'espresso'
  | 'city_map'
  | 'gift_box'
  | 'bike_bell'
  | 'fishing_rod'
  | 'scythe'
  | 'axe'
  | 'egg'
  | 'milk'
  | 'coffee_bean'
  | 'wood'
  | 'fish';

/** 16x16 Pixel-Art Holdable Item Sprites (Hue-Shifted + Sel-Out) */
export function createItemSprite(itemId: HotbarItemId): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(16, 16);
  const [g0, g1, g2, g3] = RAMP.gold;
  const [w0] = RAMP.wood;
  const [c0, , c2, c3] = RAMP.crimson;
  const [s0, , s2, s3] = RAMP.steel;
  const [d0, , d2] = RAMP.denim;

  switch (itemId) {
    case 'apt_key':
      // Brass Apartment Key
      p(ctx, 3, 5, g0, 5, 5);
      p(ctx, 4, 6, g2, 3, 3);
      p(ctx, 5, 7, g3, 1, 1);
      p(ctx, 8, 7, g0, 6, 2);
      p(ctx, 8, 7, g2, 5, 1);
      p(ctx, 11, 9, g0, 2, 2);
      p(ctx, 11, 9, g1, 1, 1);
      break;
    case 'espresso':
      // Travel Coffee Mug
      p(ctx, 4, 3, RAMP.plaster[0], 8, 2);
      p(ctx, 5, 3, RAMP.plaster[3], 6, 1);
      p(ctx, 4, 5, c0, 8, 8);
      p(ctx, 5, 6, c2, 6, 6);
      p(ctx, 5, 6, c3, 2, 5);
      p(ctx, 12, 7, c0, 2, 4);
      break;
    case 'city_map':
      // Folded City Map
      p(ctx, 2, 3, w0, 12, 10);
      p(ctx, 3, 4, RAMP.plaster[3], 10, 8);
      p(ctx, 5, 5, RAMP.mint[2], 3, 3);
      p(ctx, 9, 7, RAMP.grass[2], 3, 3);
      p(ctx, 3, 8, d2, 10, 1);
      break;
    case 'gift_box':
      // Wrapped Gift Box
      p(ctx, 3, 5, c0, 10, 9);
      p(ctx, 4, 6, c2, 8, 7);
      p(ctx, 7, 5, g2, 2, 8);
      p(ctx, 4, 8, g2, 8, 2);
      p(ctx, 5, 3, g0, 6, 2);
      p(ctx, 6, 3, g3, 4, 1);
      break;
    case 'bike_bell':
      // Chrome Bike Bell
      p(ctx, 4, 5, s0, 8, 6);
      p(ctx, 5, 6, s2, 6, 4);
      p(ctx, 6, 6, s3, 3, 2);
      p(ctx, 6, 11, d0, 4, 2);
      p(ctx, 7, 11, d2, 2, 1);
      break;
    case 'fishing_rod':
      // Wooden Fishing Rod + Line + Bobber
      p(ctx, 2, 12, w0, 3, 2);
      p(ctx, 4, 10, RAMP.wood[2], 3, 2);
      p(ctx, 6, 8, RAMP.wood[2], 3, 2);
      p(ctx, 8, 6, RAMP.wood[2], 3, 2);
      p(ctx, 10, 4, RAMP.wood[2], 3, 2);
      p(ctx, 12, 3, s3, 1, 6);
      p(ctx, 11, 9, c2, 3, 3);
      p(ctx, 11, 11, RAMP.plaster[3], 3, 1);
      break;
    case 'scythe':
      // Rural Garden Hoe (Enxada Rural)
      p(ctx, 3, 12, w0, 2, 3);
      p(ctx, 4, 10, RAMP.wood[2], 2, 2);
      p(ctx, 5, 8, RAMP.wood[2], 2, 2);
      p(ctx, 6, 6, RAMP.wood[2], 2, 2);
      p(ctx, 7, 4, RAMP.wood[2], 2, 2);
      // Perpendicular steel hoe blade
      p(ctx, 6, 2, s0, 7, 3);
      p(ctx, 7, 3, s3, 5, 1);
      p(ctx, 11, 4, s2, 2, 3);
      break;
    case 'axe':
      // Woodcutter Axe
      p(ctx, 3, 11, w0, 2, 4);
      p(ctx, 4, 9, RAMP.wood[2], 2, 2);
      p(ctx, 5, 7, RAMP.wood[2], 2, 2);
      p(ctx, 6, 5, RAMP.wood[2], 2, 2);
      p(ctx, 7, 3, RAMP.wood[2], 2, 2);
      // Steel axe head
      p(ctx, 8, 2, s0, 5, 6);
      p(ctx, 9, 3, s2, 3, 4);
      p(ctx, 12, 3, s3, 1, 4);
      break;
    case 'egg':
      // Fresh Farm Egg
      p(ctx, 5, 3, '#3e2226', 6, 10);
      p(ctx, 4, 5, '#3e2226', 8, 7);
      p(ctx, 5, 4, '#fff8eb', 6, 8);
      p(ctx, 6, 5, '#ffffff', 2, 4);
      p(ctx, 8, 9, '#e6d8be', 3, 3);
      break;
    case 'milk':
      // Fresh Milk Bottle
      p(ctx, 5, 2, c2, 6, 2);
      p(ctx, 6, 4, '#cfd8e3', 4, 2);
      p(ctx, 4, 6, '#3e2226', 8, 8);
      p(ctx, 5, 7, '#ffffff', 6, 6);
      p(ctx, 6, 8, '#8ecae6', 4, 2);
      break;
    case 'coffee_bean':
      // Roasted Coffee Beans
      p(ctx, 4, 4, '#3e2226', 8, 8);
      p(ctx, 5, 5, '#7a4b31', 6, 6);
      p(ctx, 7, 5, '#3e2226', 2, 6);
      p(ctx, 6, 6, '#a86c43', 1, 3);
      break;
    case 'wood':
      // Chopped Timber Log
      p(ctx, 2, 5, '#3e2226', 12, 6);
      p(ctx, 3, 6, '#8b5a3c', 10, 4);
      p(ctx, 3, 7, '#6b3e2e', 7, 2);
      p(ctx, 10, 6, '#e6c875', 3, 4);
      p(ctx, 11, 7, '#a86c43', 1, 2);
      break;
    case 'fish':
      // Fresh Lake Fish
      p(ctx, 3, 5, '#2b4570', 8, 6);
      p(ctx, 4, 6, '#5da0c9', 6, 4);
      p(ctx, 11, 4, '#2b4570', 3, 8);
      p(ctx, 11, 6, '#8ecae6', 2, 4);
      p(ctx, 5, 7, '#ffffff', 1, 1);
      break;
  }
  return c;
}

/** 16x24 Pixel-Art Storefront Signpost for Commercial Buildings */
export function createSignSprite(
  kind: 'cafe' | 'market' | 'office' | 'post' | 'library' | 'tailor' | 'construction' | 'townhall' | 'atelier'
): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(16, 24);
  const [w0, w1, w2, w3] = RAMP.wood;
  // Wooden post
  p(ctx, 7, 13, w0, 2, 10);
  p(ctx, 7, 13, w1, 1, 9);
  // Wooden signboard frame
  p(ctx, 1, 1, w0, 14, 13);
  p(ctx, 2, 2, w2, 12, 11);
  p(ctx, 3, 3, RAMP.plaster[3], 10, 9);
  p(ctx, 2, 2, w3, 12, 1);

  if (kind === 'cafe') {
    // Steaming coffee cup icon
    p(ctx, 5, 6, RAMP.wood[0], 5, 5);
    p(ctx, 6, 7, RAMP.crimson[2], 3, 3);
    p(ctx, 10, 7, RAMP.wood[0], 2, 3);
    p(ctx, 6, 4, RAMP.sidewalk[2], 1, 2);
    p(ctx, 8, 4, RAMP.sidewalk[2], 1, 2);
  } else if (kind === 'market') {
    // Shopping bag icon
    p(ctx, 6, 4, RAMP.gold[0], 4, 2);
    p(ctx, 5, 6, RAMP.denim[0], 6, 5);
    p(ctx, 6, 7, RAMP.glass[2], 4, 3);
  } else if (kind === 'office') {
    // Computer monitor icon
    p(ctx, 4, 4, RAMP.asphalt[0], 8, 6);
    p(ctx, 5, 5, RAMP.glass[2], 6, 4);
    p(ctx, 7, 10, RAMP.steel[1], 2, 1);
    p(ctx, 5, 11, RAMP.asphalt[0], 6, 1);
  } else if (kind === 'post') {
    // Envelope / letter icon
    p(ctx, 4, 5, RAMP.denim[0], 8, 6);
    p(ctx, 5, 6, RAMP.plaster[3], 6, 4);
    p(ctx, 5, 6, RAMP.crimson[2], 1, 1);
    p(ctx, 10, 6, RAMP.crimson[2], 1, 1);
    p(ctx, 6, 7, RAMP.crimson[2], 4, 1);
  } else if (kind === 'library') {
    // Open book icon
    p(ctx, 4, 5, RAMP.crimson[1], 8, 6);
    p(ctx, 5, 5, RAMP.plaster[3], 2, 5);
    p(ctx, 9, 5, RAMP.plaster[3], 2, 5);
    p(ctx, 7, 5, RAMP.wood[1], 2, 6);
  } else if (kind === 'tailor') {
    // Thread spool & needle icon
    p(ctx, 5, 4, RAMP.wood[0], 6, 2);
    p(ctx, 6, 6, RAMP.crimson[2], 4, 4);
    p(ctx, 5, 10, RAMP.wood[0], 6, 2);
    p(ctx, 11, 4, RAMP.steel[3], 1, 7);
  } else if (kind === 'townhall') {
    // Golden civic columns / Town Hall emblem
    p(ctx, 4, 4, RAMP.gold[1], 8, 2);
    p(ctx, 5, 6, RAMP.gold[2], 1, 4);
    p(ctx, 7, 6, RAMP.gold[2], 2, 4);
    p(ctx, 10, 6, RAMP.gold[2], 1, 4);
    p(ctx, 4, 10, RAMP.gold[0], 8, 2);
  } else if (kind === 'atelier') {
    // Painter's palette & brush icon for Roberta's Art Atelier
    p(ctx, 4, 5, '#d9a066', 8, 6);
    p(ctx, 5, 6, '#ec4899', 2, 2);
    p(ctx, 8, 5, '#3b82f6', 2, 2);
    p(ctx, 9, 8, '#eab308', 2, 2);
    p(ctx, 10, 4, '#5c3324', 2, 5);
  } else {
    // Construction hammer / axe icon
    p(ctx, 5, 5, RAMP.steel[0], 6, 3);
    p(ctx, 6, 6, RAMP.steel[2], 4, 1);
    p(ctx, 7, 8, RAMP.wood[1], 2, 4);
  }
  return c;
}

/** 16x16 Town Collectible Sprites (Poster Flyer or Historical Plaque) */
export function createCollectibleSprite(kind: 'poster' | 'plaque'): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(16, 16);
  if (kind === 'poster') {
    p(ctx, 3, 2, RAMP.wood[0], 10, 12);
    p(ctx, 4, 3, RAMP.plaster[3], 8, 10);
    p(ctx, 5, 4, RAMP.crimson[2], 6, 2);
    p(ctx, 5, 7, RAMP.sidewalk[1], 6, 1);
    p(ctx, 5, 9, RAMP.sidewalk[1], 4, 1);
    p(ctx, 7, 1, RAMP.gold[2], 2, 2);
  } else {
    p(ctx, 3, 12, RAMP.sidewalk[0], 10, 3);
    p(ctx, 4, 3, RAMP.sidewalk[0], 8, 10);
    p(ctx, 5, 4, RAMP.sidewalk[2], 6, 8);
    p(ctx, 6, 5, RAMP.gold[2], 4, 4);
    p(ctx, 7, 6, RAMP.gold[3], 2, 2);
  }
  return c;
}

/** 32x32 RPG/Stardew-Style Pixel Art Bust Portrait */
export function createPortraitSprite(npcId: NpcId, appearance: AvatarAppearance): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(32, 32);
  const skin = hueShiftRamp(appearance.skinColor);
  const hair = hueShiftRamp(appearance.hairColor);
  const coat = hueShiftRamp(appearance.coat !== 'none' ? appearance.coatColor : appearance.shirtColor);
  const shirt = hueShiftRamp(appearance.shirtColor);

  // Soft warm parchment portrait backdrop
  p(ctx, 0, 0, RAMP.wood[1], 32, 32);
  p(ctx, 1, 1, RAMP.plaster[2], 30, 30);
  p(ctx, 2, 2, RAMP.plaster[3], 28, 28);

  // Shoulders & Suit / Outfit
  if (npcId === 'marina') {
    // Marta: Blue tank top (regata azul) showing bare shoulders
    p(ctx, 5, 22, skin[0], 22, 10);
    p(ctx, 6, 23, skin[2], 20, 9);
    p(ctx, 9, 22, '#1d4ed8', 14, 10); // blue tank top torso & straps
    p(ctx, 10, 23, '#2563eb', 12, 9);
    p(ctx, 12, 22, skin[2], 8, 3); // open tank-top neckline
  } else {
    p(ctx, 5, 22, coat[0], 22, 10);
    p(ctx, 6, 23, coat[2], 20, 9);
    p(ctx, 7, 23, coat[3], 6, 2);
    p(ctx, 12, 22, shirt[0], 8, 10);
    p(ctx, 13, 23, shirt[3], 6, 9);
  }
  if (npcId === 'matt') {
    // Mayor Matt's formal crimson tie
    p(ctx, 15, 24, RAMP.crimson[2], 2, 7);
    p(ctx, 15, 23, RAMP.crimson[0], 2, 1);
  }

  // Neck & Head
  p(ctx, 13, 19, skin[1], 6, 4);
  p(ctx, 9, 7, skin[0], 14, 14);
  p(ctx, 10, 8, skin[2], 12, 12);
  p(ctx, 11, 9, skin[3], 5, 4);

  // Eyes (Well and Marta have green eyes; Jean has black eyes)
  const eyeColor =
    npcId === 'well' || npcId === 'marina'
      ? RAMP.grass[2]
      : npcId === 'jean'
      ? '#09090b'
      : RAMP.asphalt[0];
  p(ctx, 12, 13, RAMP.plaster[3], 2, 2);
  p(ctx, 18, 13, RAMP.plaster[3], 2, 2);
  p(ctx, 13, 13, eyeColor, 1, 2);
  p(ctx, 19, 13, eyeColor, 1, 2);
  // Warm smile & cheeks
  p(ctx, 11, 16, RAMP.crimson[3], 2, 1);
  p(ctx, 19, 16, RAMP.crimson[3], 2, 1);
  p(ctx, 14, 18, RAMP.crimson[1], 4, 1);
  if (npcId === 'marina' || npcId === 'sara') {
    // Gentle smile lines / elder character details for Marta and Sara
    p(ctx, 11, 11, skin[1], 3, 1);
    p(ctx, 18, 11, skin[1], 3, 1);
    p(ctx, 12, 17, skin[1], 1, 2);
    p(ctx, 19, 17, skin[1], 1, 2);
  }

  // Portrait Facial Hair / Beard (e.g. Mayor Matt's neat black beard!)
  const pBeard = appearance.beardStyle ?? 'none';
  if (pBeard === 'stubble') {
    p(ctx, 11, 18, hair[1], 10, 3);
  } else if (pBeard === 'full') {
    p(ctx, 10, 17, hair[0], 12, 5);
    p(ctx, 11, 18, hair[1], 10, 3);
    p(ctx, 13, 19, hair[2], 6, 2);
    p(ctx, 14, 18, RAMP.crimson[1], 4, 1); // smile visible inside beard
  } else if (pBeard === 'goatee') {
    p(ctx, 13, 18, hair[0], 6, 4);
    p(ctx, 14, 19, hair[1], 4, 2);
  }

  // Hair
  p(ctx, 8, 5, hair[0], 16, 5);
  p(ctx, 9, 6, hair[2], 14, 4);
  p(ctx, 11, 6, hair[3], 6, 2);
  if (appearance.hairStyle === 'longo') {
    p(ctx, 7, 9, hair[0], 3, 14);
    p(ctx, 8, 9, hair[1], 2, 13);
    p(ctx, 22, 9, hair[0], 3, 14);
    p(ctx, 22, 9, hair[1], 2, 13);
  } else {
    p(ctx, 9, 9, hair[1], 1, 5);
    p(ctx, 22, 9, hair[1], 1, 5);
  }

  // Glasses if applicable
  if (appearance.glasses !== 'none') {
    p(ctx, 11, 12, RAMP.asphalt[0], 4, 4);
    p(ctx, 17, 12, RAMP.asphalt[0], 4, 4);
    p(ctx, 12, 13, RAMP.glass[3], 2, 2);
    p(ctx, 18, 13, RAMP.glass[3], 2, 2);
    p(ctx, 15, 13, RAMP.asphalt[0], 2, 1);
  }

  return c;
}

/** 28x22 16-Bit Farm Cow Sprite (Detailed Harvest-style Pixel Art) */
export function createCowSprite(dir: 'left' | 'right'): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(28, 22);
  const outline = '#2c1b18';
  const white = '#fbf7f0';
  const shade = '#dfd5c7';
  const spot = '#3b2b28';
  const horn = '#e6c875';
  const snout = '#f0a8a8';
  const snoutDark = '#c97b7b';
  const isLeft = dir === 'left';

  // Body outline & fill
  p(ctx, 5, 7, outline, 17, 10);
  p(ctx, 6, 8, white, 15, 8);
  p(ctx, 6, 14, shade, 15, 2);

  // Udder underneath
  p(ctx, 11, 16, snout, 5, 2);
  p(ctx, 12, 17, snoutDark, 1, 1);
  p(ctx, 14, 17, snoutDark, 1, 1);

  // Holstein spots
  p(ctx, 9, 8, spot, 5, 4);
  p(ctx, 10, 12, spot, 3, 2);
  p(ctx, 16, 10, spot, 4, 4);

  // Four legs & dark hooves
  p(ctx, 7, 16, white, 2, 4);
  p(ctx, 7, 19, outline, 2, 2);
  p(ctx, 10, 16, shade, 2, 4);
  p(ctx, 10, 19, outline, 2, 2);
  p(ctx, 16, 16, shade, 2, 4);
  p(ctx, 16, 19, outline, 2, 2);
  p(ctx, 19, 16, white, 2, 4);
  p(ctx, 19, 19, outline, 2, 2);

  // Head
  const hx = isLeft ? 1 : 19;
  p(ctx, hx, 4, outline, 8, 9);
  p(ctx, hx + 1, 5, white, 6, 7);
  // Ears
  p(ctx, hx - 1, 5, outline, 2, 2);
  p(ctx, hx + 7, 5, outline, 2, 2);
  // Horns
  p(ctx, hx + 1, 2, horn, 2, 2);
  p(ctx, hx + 5, 2, horn, 2, 2);
  // Forehead spot & eye
  p(ctx, isLeft ? hx + 3 : hx + 1, 5, spot, 3, 3);
  p(ctx, isLeft ? hx + 2 : hx + 5, 7, outline, 1, 2);
  // Muzzle & nostrils
  p(ctx, hx + 1, 10, snout, 6, 3);
  p(ctx, hx + 2, 11, snoutDark, 1, 1);
  p(ctx, hx + 5, 11, snoutDark, 1, 1);

  // Tail
  const tx = isLeft ? 22 : 4;
  p(ctx, tx, 8, outline, 1, 5);
  p(ctx, tx, 13, spot, 2, 2);
  return c;
}

/** 14x14 16-Bit Farm Chicken Sprite (Cute Plump Hen) */
export function createChickenSprite(dir: 'left' | 'right'): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(14, 14);
  const outline = '#3e2226';
  const body = '#fff8eb';
  const wing = '#ebd9be';
  const comb = '#d64545';
  const beak = '#f0a830';
  const isLeft = dir === 'left';

  // Plump body with outline
  p(ctx, 3, 5, outline, 8, 6);
  p(ctx, 4, 6, body, 6, 4);
  p(ctx, 5, 8, wing, 4, 2);
  // Tail feathers
  p(ctx, isLeft ? 10 : 2, 4, outline, 2, 3);
  p(ctx, isLeft ? 10 : 3, 5, wing, 1, 2);
  // Head
  const hx = isLeft ? 2 : 7;
  p(ctx, hx, 3, outline, 5, 4);
  p(ctx, hx + 1, 4, body, 3, 2);
  // Red comb & wattle
  p(ctx, hx + 1, 1, comb, 3, 2);
  p(ctx, isLeft ? hx + 1 : hx + 3, 7, comb, 1, 1);
  // Orange beak & eye
  p(ctx, isLeft ? hx - 1 : hx + 5, 5, beak, 2, 1);
  p(ctx, isLeft ? hx + 1 : hx + 3, 4, outline, 1, 1);
  // Little orange feet
  p(ctx, 5, 11, beak, 1, 2);
  p(ctx, 8, 11, beak, 1, 2);
  return c;
}

/** 16x14 Woven Straw Nest Sprite (with proportional tiny 3x4 egg) */
export function createNestSprite(hasEgg: boolean): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(16, 14);
  const rim = '#a86c43';
  const straw = '#f2d16b';
  const strawDark = '#cfa144';
  // Wooden box base
  p(ctx, 1, 3, '#3e2226', 14, 10);
  p(ctx, 2, 4, rim, 12, 8);
  // Woven straw bed
  p(ctx, 3, 5, strawDark, 10, 6);
  p(ctx, 4, 6, straw, 8, 4);
  p(ctx, 5, 7, '#fff2b2', 6, 2);
  if (hasEgg) {
    // Proportional tiny 3x4 egg nestled in the straw
    p(ctx, 6, 5, '#d4c39e', 4, 5);
    p(ctx, 7, 6, '#fffaf0', 2, 3);
    p(ctx, 7, 6, '#ffffff', 1, 1);
  }
  return c;
}

/** 28x20 16-Bit Farm Tractor Sprite (Decorative) */
export function createTractorSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(28, 20);
  const outline = '#2c1b18';
  const red = '#c94141';
  const redDark = '#942828';
  const gold = '#f2d16b';
  const tire = '#272a36';
  const hub = '#e0b84c';
  const glass = '#8ecae6';

  // Exhaust pipe
  p(ctx, 21, 1, outline, 2, 6);
  p(ctx, 21, 2, '#6c7385', 1, 4);

  // Cab roof & window
  p(ctx, 4, 2, outline, 11, 8);
  p(ctx, 5, 3, red, 9, 2);
  p(ctx, 6, 5, glass, 7, 4);

  // Engine hood
  p(ctx, 14, 6, outline, 11, 7);
  p(ctx, 15, 7, red, 9, 5);
  p(ctx, 15, 9, gold, 9, 1);
  p(ctx, 22, 8, redDark, 2, 3);

  // Rear big tire
  p(ctx, 3, 9, outline, 10, 10);
  p(ctx, 4, 10, tire, 8, 8);
  p(ctx, 6, 12, hub, 4, 4);
  p(ctx, 7, 13, outline, 2, 2);

  // Front smaller tire
  p(ctx, 18, 12, outline, 7, 7);
  p(ctx, 19, 13, tire, 5, 5);
  p(ctx, 20, 14, hub, 3, 3);
  return c;
}

/** 24x28 16-Bit Kids' Bed Sprite */
export function createKidsBedSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(24, 28);
  const wood = '#a86c43';
  const woodDark = '#6b3e2e';
  const outline = '#3e2226';
  // Frame
  p(ctx, 2, 1, outline, 20, 26);
  p(ctx, 3, 2, wood, 18, 24);
  p(ctx, 3, 2, woodDark, 18, 3);
  // Pillow
  p(ctx, 5, 6, '#fff8eb', 14, 5);
  p(ctx, 6, 7, '#e2e8f0', 12, 2);
  // Colorful kids' blanket (sky blue + yellow stars)
  p(ctx, 4, 12, '#5da0c9', 16, 12);
  p(ctx, 4, 12, '#8ecae6', 16, 2);
  p(ctx, 7, 16, '#fae078', 2, 2);
  p(ctx, 14, 19, '#fae078', 2, 2);
  p(ctx, 10, 21, '#f0a8a8', 2, 2);
  return c;
}

/** 16x16 Tilled Agricultural Soil Tile (Furrowed Farm Earth) */
export function createTilledSoilTile(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(16, 16);
  // Base rich farm earth
  p(ctx, 0, 0, '#6e452b', 16, 16);
  // Subtle furrowed soil rows & highlights
  p(ctx, 1, 2, '#54321d', 14, 2);
  p(ctx, 1, 6, '#54321d', 14, 2);
  p(ctx, 1, 10, '#54321d', 14, 2);
  p(ctx, 1, 14, '#54321d', 14, 2);
  p(ctx, 2, 1, '#855638', 12, 1);
  p(ctx, 2, 5, '#855638', 12, 1);
  p(ctx, 2, 9, '#855638', 12, 1);
  p(ctx, 2, 13, '#855638', 12, 1);
  // Tiny earth clods
  p(ctx, 4, 4, '#3e2226', 1, 1);
  p(ctx, 11, 8, '#3e2226', 1, 1);
  p(ctx, 6, 12, '#3e2226', 1, 1);
  return c;
}

/** 28x20 16-Bit Commercial Espresso Machine Sprite */
export function createEspressoMachineSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(28, 20);
  const outline = '#272a36';
  const steel = '#9aa3b5';
  const steelHi = '#dfe5ed';
  const steelDark = '#5c6375';
  const copper = '#c9763d';

  // Cup warmer top & 3 stacked espresso cups
  p(ctx, 5, 1, '#fff8eb', 4, 3);
  p(ctx, 11, 1, '#fff8eb', 4, 3);
  p(ctx, 17, 1, '#fff8eb', 4, 3);
  p(ctx, 6, 2, '#d9c3a3', 2, 1);
  p(ctx, 12, 2, '#d9c3a3', 2, 1);
  p(ctx, 18, 2, '#d9c3a3', 2, 1);

  // Main machine body
  p(ctx, 2, 4, outline, 24, 14);
  p(ctx, 3, 5, steel, 22, 12);
  p(ctx, 3, 5, steelHi, 22, 2);
  p(ctx, 3, 7, copper, 22, 2);
  // Gauge
  p(ctx, 12, 5, outline, 4, 3);
  p(ctx, 13, 6, '#fff8eb', 2, 1);

  // Brew recess & drip tray
  p(ctx, 5, 10, '#2c2f3d', 18, 5);
  p(ctx, 4, 15, steelDark, 20, 2);
  // Dual portafilters
  p(ctx, 7, 9, outline, 4, 2);
  p(ctx, 17, 9, outline, 4, 2);
  // Steaming espresso cups on tray
  p(ctx, 8, 12, '#fff8eb', 3, 3);
  p(ctx, 18, 12, '#fff8eb', 3, 3);
  p(ctx, 9, 12, '#4a2c1d', 1, 1);
  p(ctx, 19, 12, '#4a2c1d', 1, 1);
  // Steam wand
  p(ctx, 22, 9, steelHi, 1, 4);
  return c;
}

/** 18x18 16-Bit Coffee Grinder & Bean Jar Sprite */
export function createCoffeeGrinderSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(18, 18);
  const outline = '#3e2226';
  // Bean hopper full of roasted beans
  p(ctx, 3, 1, outline, 6, 6);
  p(ctx, 4, 2, '#6e452b', 4, 4);
  p(ctx, 5, 3, '#3e2226', 2, 2);
  // Grinder body
  p(ctx, 2, 7, outline, 8, 9);
  p(ctx, 3, 8, '#c9763d', 6, 7);
  p(ctx, 4, 10, '#2c2f3d', 4, 4);
  // Glass pastry/bean jar beside it
  p(ctx, 11, 6, outline, 6, 10);
  p(ctx, 12, 7, '#cfd8e3', 4, 8);
  p(ctx, 12, 10, '#e6c875', 4, 4);
  p(ctx, 11, 5, '#8b5a3c', 6, 2);
  return c;
}

/** 32x16 16-Bit Cafe Chalkboard Menu Sprite */
export function createCafeMenuBoardSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(32, 16);
  p(ctx, 0, 0, '#6b3e2e', 32, 16);
  p(ctx, 2, 2, '#24302a', 28, 12);
  // Chalk coffee cup icon
  p(ctx, 4, 5, '#fff8eb', 5, 5);
  p(ctx, 9, 6, '#fff8eb', 1, 3);
  p(ctx, 5, 3, '#fae078', 1, 1);
  p(ctx, 7, 3, '#fae078', 1, 1);
  // Chalk menu text lines
  p(ctx, 12, 4, '#fae078', 15, 2);
  p(ctx, 12, 8, '#fff8eb', 12, 1);
  p(ctx, 12, 11, '#fff8eb', 14, 1);
  return c;
}

/** 24x20 16-Bit Decorated Cafe Table with Coffee Cups & Pastries */
export function createCafeTableSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(24, 20);
  const outline = '#3e2226';
  const wood = '#a86c43';
  const woodDark = '#6b3e2e';
  // Table legs
  p(ctx, 4, 13, outline, 3, 6);
  p(ctx, 17, 13, outline, 3, 6);
  p(ctx, 5, 13, woodDark, 1, 5);
  p(ctx, 18, 13, woodDark, 1, 5);
  // Table top
  p(ctx, 1, 4, outline, 22, 10);
  p(ctx, 2, 5, wood, 20, 8);
  // Cozy cream & crimson table runner
  p(ctx, 9, 5, '#fff8eb', 6, 8);
  p(ctx, 10, 5, '#c94141', 4, 8);
  // Two coffee cups on saucers + pastry plate
  p(ctx, 4, 7, '#dfe5ed', 4, 3);
  p(ctx, 5, 6, '#fff8eb', 2, 3);
  p(ctx, 5, 6, '#4a2c1d', 2, 1);
  p(ctx, 16, 7, '#dfe5ed', 4, 3);
  p(ctx, 17, 6, '#fff8eb', 2, 3);
  p(ctx, 17, 6, '#4a2c1d', 2, 1);
  // Croissant / pastry in center
  p(ctx, 10, 8, '#f2d16b', 4, 2);
  p(ctx, 11, 7, '#cfa144', 2, 1);
  return c;
}

/** 24x20 16-Bit Dirty Cafe Table with Spilled Coffee & Empty Mugs */
export function createDirtyCafeTableSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(24, 20);
  const outline = '#3e2226';
  const wood = '#a86c43';
  const woodDark = '#6b3e2e';
  // Table legs
  p(ctx, 4, 13, outline, 3, 6);
  p(ctx, 17, 13, outline, 3, 6);
  p(ctx, 5, 13, woodDark, 1, 5);
  p(ctx, 18, 13, woodDark, 1, 5);
  // Table top
  p(ctx, 1, 4, outline, 22, 10);
  p(ctx, 2, 5, wood, 20, 8);
  // Stained cream runner
  p(ctx, 9, 5, '#e8dcc5', 6, 8);
  // Spilled dark coffee puddles
  p(ctx, 5, 8, '#4a2c1d', 5, 3);
  p(ctx, 6, 7, '#6e452b', 3, 2);
  p(ctx, 13, 9, '#4a2c1d', 4, 2);
  // Tipped-over empty mug & crumpled napkin
  p(ctx, 16, 6, '#fff8eb', 3, 2);
  p(ctx, 11, 6, '#cfd8e3', 2, 2);
  return c;
}

/** 28x20 16-Bit Post Office Mail Sorting Cubbies Sprite */
export function createMailRackSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(28, 20);
  const outline = '#3e2226';
  const wood = '#8b5a3c';
  const cubby = '#4a2c1d';
  p(ctx, 1, 1, outline, 26, 18);
  p(ctx, 2, 2, wood, 24, 16);
  // 2x3 cubby slots with colorful envelopes & parcels
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const cx = 3 + col * 8;
      const cy = 3 + row * 7;
      p(ctx, cx, cy, cubby, 6, 5);
      p(ctx, cx + 1, cy + 2, row === 0 ? '#fff8eb' : '#f5cc2e', 4, 3);
      p(ctx, cx + 2, cy + 3, '#1e4fa3', 2, 1);
    }
  }
  return c;
}

/** 20x20 16-Bit Stacked Postal Parcels Sprite */
export function createParcelStackSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(20, 20);
  const outline = '#3e2226';
  const box = '#d9a466';
  const boxDark = '#b58045';
  // Bottom large box
  p(ctx, 2, 9, outline, 16, 10);
  p(ctx, 3, 10, box, 14, 8);
  p(ctx, 3, 15, boxDark, 14, 3);
  p(ctx, 9, 10, '#f5cc2e', 2, 8); // yellow tape
  p(ctx, 5, 12, '#1e4fa3', 3, 2); // blue Correios label
  // Top smaller box
  p(ctx, 5, 2, outline, 10, 8);
  p(ctx, 6, 3, box, 8, 6);
  p(ctx, 9, 3, '#f5cc2e', 2, 6);
  return c;
}

/** 18x18 16-Bit Nerdy Wall Poster (Avengers, Minecraft, or League of Legends) */
export function createNerdPosterSprite(kind: 'avengers' | 'minecraft' | 'lol'): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(18, 18);
  // Dark wood/metal frame
  p(ctx, 1, 1, '#272a36', 16, 16);
  if (kind === 'avengers') {
    p(ctx, 2, 2, '#1e3a5f', 14, 14);
    // Circle & stylized A
    p(ctx, 4, 4, '#c94141', 10, 10);
    p(ctx, 5, 5, '#1e3a5f', 8, 8);
    p(ctx, 8, 4, '#fae078', 2, 9);
    p(ctx, 6, 8, '#fae078', 2, 5);
    p(ctx, 10, 8, '#fae078', 2, 5);
    p(ctx, 7, 9, '#fae078', 4, 2);
  } else if (kind === 'minecraft') {
    // Classic Creeper face
    p(ctx, 2, 2, '#5ba24c', 14, 14);
    p(ctx, 4, 3, '#72c25e', 4, 3);
    p(ctx, 10, 11, '#3b7a30', 4, 3);
    // Creeper eyes & mouth
    p(ctx, 4, 5, '#1b1d24', 3, 3);
    p(ctx, 11, 5, '#1b1d24', 3, 3);
    p(ctx, 7, 8, '#1b1d24', 4, 3);
    p(ctx, 5, 10, '#1b1d24', 2, 4);
    p(ctx, 11, 10, '#1b1d24', 2, 4);
  } else {
    // League of Legends gold & Runeterra blue crest
    p(ctx, 2, 2, '#142642', 14, 14);
    p(ctx, 3, 3, '#e0b84c', 12, 1);
    p(ctx, 3, 14, '#e0b84c', 12, 1);
    p(ctx, 6, 4, '#fae078', 3, 9);
    p(ctx, 6, 11, '#fae078', 6, 2);
    p(ctx, 10, 5, '#5da0c9', 2, 4);
  }
  return c;
}

/** 28x20 16-Bit Video Game Lounge Station (TV + Console + Controllers) */
export function createGamingStationSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(28, 20);
  const outline = '#1e2136';
  // TV Stand
  p(ctx, 2, 12, outline, 24, 7);
  p(ctx, 3, 13, '#3b4252', 22, 5);
  // Console + glowing LED + 2 controllers on stand
  p(ctx, 5, 14, '#11131f', 7, 3);
  p(ctx, 10, 15, '#5ba24c', 1, 1);
  p(ctx, 15, 14, '#2b4570', 4, 2);
  p(ctx, 20, 14, '#c94141', 4, 2);
  // Wide Gaming TV
  p(ctx, 5, 1, outline, 18, 11);
  p(ctx, 6, 2, '#24302a', 16, 9);
  // Colorful retro pixel game on screen
  p(ctx, 7, 3, '#5da0c9', 14, 5);
  p(ctx, 7, 8, '#5ba24c', 14, 2);
  p(ctx, 10, 6, '#fae078', 2, 2);
  p(ctx, 16, 5, '#eb7a6c', 2, 3);
  return c;
}

/** 22x20 16-Bit City Treasury Vault Safe Sprite */
export function createTreasurySafeSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(22, 20);
  const outline = '#1e2136';
  p(ctx, 2, 2, outline, 18, 17);
  p(ctx, 3, 3, '#4b5573', 16, 15);
  p(ctx, 4, 4, '#6c7385', 14, 13);
  // Gold vault door rim & dial
  p(ctx, 5, 5, '#e0b84c', 12, 11);
  p(ctx, 6, 6, '#3b4252', 10, 9);
  p(ctx, 10, 9, '#fae078', 3, 3);
  p(ctx, 14, 9, '#e0b84c', 1, 3);
  return c;
}

/** 24x24 16-Bit Grand Town Hall Staircase Sprite */
export function createTownHallStairsSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(24, 24);
  p(ctx, 1, 1, '#3e2226', 22, 22);
  // Wooden steps with crimson civic runner
  for (let i = 0; i < 6; i++) {
    const sy = 2 + i * 3;
    p(ctx, 2, sy, i % 2 === 0 ? '#a86c43' : '#8b5a3c', 20, 3);
    p(ctx, 6, sy, i % 2 === 0 ? '#c94141' : '#9e2a2b', 12, 3);
    p(ctx, 6, sy, '#fae078', 1, 3);
    p(ctx, 17, sy, '#fae078', 1, 3);
  }
  // Railings
  p(ctx, 2, 2, '#6b3e2e', 2, 20);
  p(ctx, 20, 2, '#6b3e2e', 2, 20);
  return c;
}

/** 26x20 16-Bit Supermarket Refrigerated Cooler Sprite */
export function createMarketFridgeSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(26, 20);
  p(ctx, 1, 1, '#272a36', 24, 18);
  p(ctx, 2, 2, '#dfe5ed', 22, 16);
  // Dual glass doors with chilled drinks/milk inside
  p(ctx, 3, 4, '#8ecae6', 9, 12);
  p(ctx, 14, 4, '#8ecae6', 9, 12);
  // Shelves & colorful bottles inside
  for (let row = 0; row < 3; row++) {
    const sy = 6 + row * 4;
    p(ctx, 3, sy + 1, '#5c6375', 9, 1);
    p(ctx, 14, sy + 1, '#5c6375', 9, 1);
    p(ctx, 4, sy - 1, '#fff8eb', 2, 2);
    p(ctx, 7, sy - 1, '#c94141', 2, 2);
    p(ctx, 10, sy - 1, '#fae078', 2, 2);
    p(ctx, 15, sy - 1, '#5ba24c', 2, 2);
    p(ctx, 18, sy - 1, '#5da0c9', 2, 2);
    p(ctx, 21, sy - 1, '#fff8eb', 2, 2);
  }
  return c;
}

/** 24x18 16-Bit Supermarket Fresh Produce Crate Sprite */
export function createProduceBinSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(24, 18);
  p(ctx, 1, 3, '#3e2226', 22, 14);
  p(ctx, 2, 4, '#a86c43', 20, 12);
  p(ctx, 2, 12, '#6b3e2e', 20, 4);
  // Apples, oranges, and fresh greens
  p(ctx, 3, 5, '#c94141', 5, 6);
  p(ctx, 4, 6, '#eb7a6c', 2, 2);
  p(ctx, 9, 5, '#f0a830', 5, 6);
  p(ctx, 10, 6, '#fae078', 2, 2);
  p(ctx, 15, 5, '#5ba24c', 6, 6);
  p(ctx, 16, 6, '#92c956', 3, 3);
  return c;
}

/** 26x18 16-Bit Carpenter Workbench with Saw, Hammer & Planks */
export function createWorkbenchSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(26, 18);
  const outline = '#3e2226';
  const wood = '#a86c43';
  const woodDark = '#6b3e2e';
  // Legs
  p(ctx, 3, 10, outline, 3, 7);
  p(ctx, 20, 10, outline, 3, 7);
  p(ctx, 4, 10, woodDark, 1, 6);
  p(ctx, 21, 10, woodDark, 1, 6);
  // Bench top
  p(ctx, 1, 4, outline, 24, 7);
  p(ctx, 2, 5, wood, 22, 5);
  // Wood plank being worked on
  p(ctx, 4, 6, '#e6c875', 9, 2);
  // Hand saw & hammer
  p(ctx, 15, 5, '#9aa3b5', 6, 3);
  p(ctx, 21, 5, '#c94141', 2, 3);
  p(ctx, 11, 2, '#5c6375', 4, 2);
  p(ctx, 12, 4, woodDark, 2, 3);
  return c;
}

/** 22x16 16-Bit Stacked Timber Log Pile Sprite */
export function createLogPileSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(22, 16);
  const outline = '#3e2226';
  const bark = '#6b3e2e';
  const cut = '#e6c875';
  // Bottom row (3 logs)
  for (let i = 0; i < 3; i++) {
    const lx = 2 + i * 6;
    p(ctx, lx, 9, outline, 6, 6);
    p(ctx, lx + 1, 10, bark, 4, 4);
    p(ctx, lx + 2, 11, cut, 2, 2);
  }
  // Top row (2 logs)
  for (let i = 0; i < 2; i++) {
    const lx = 5 + i * 6;
    p(ctx, lx, 3, outline, 6, 6);
    p(ctx, lx + 1, 4, bark, 4, 4);
    p(ctx, lx + 2, 5, cut, 2, 2);
  }
  return c;
}

/** 16x16 Pond Water Tile with Visible Swimming Fish (frozen cracks during winter theme) */
export function createWaterFishTile(): HTMLCanvasElement {
  const c = createWaterTile(false);
  const ctx = c.getContext('2d')!;
  if (CHRISTMAS_THEME) {
    // Diagonal ice glare & crystalline frost fracture instead of swimming fish
    p(ctx, 4, 4, '#ffffff', 1, 1);
    p(ctx, 5, 5, '#f0f9ff', 1, 1);
    p(ctx, 6, 6, '#e0f2fe', 2, 1);
    p(ctx, 8, 7, '#7dd3fc', 2, 1);
    p(ctx, 10, 8, '#7dd3fc', 1, 2);
    p(ctx, 7, 10, '#f8fafc', 3, 1);
    return c;
  }
  p(ctx, 5, 7, RAMP.gold[2], 4, 2);
  p(ctx, 9, 6, RAMP.gold[1], 2, 4);
  p(ctx, 6, 7, RAMP.gold[3], 2, 1);
  return c;
}

/** 16x16 Coffee Bush Sprite (with red coffee cherries when ready) */
export function createCoffeeBushSprite(hasBeans: boolean): HTMLCanvasElement {
  const c = createBushSprite();
  if (!hasBeans) return c;
  const ctx = c.getContext('2d')!;
  p(ctx, 4, 7, RAMP.crimson[2], 2, 2);
  p(ctx, 4, 7, RAMP.crimson[3], 1, 1);
  p(ctx, 10, 6, RAMP.crimson[2], 2, 2);
  p(ctx, 10, 6, RAMP.crimson[3], 1, 1);
  p(ctx, 7, 10, RAMP.crimson[2], 2, 2);
  p(ctx, 7, 10, RAMP.crimson[3], 1, 1);
  return c;
}

/** 16x16 Tree Stump Sprite (left behind after chopping until 3-min regrowth) */
export function createTreeStumpSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(16, 16);
  const [w0, w1, w2, w3] = RAMP.wood;
  p(ctx, 4, 8, w0, 8, 6);
  p(ctx, 5, 9, w2, 6, 4);
  p(ctx, 5, 7, w0, 6, 3);
  p(ctx, 6, 8, w3, 4, 2);
  p(ctx, 7, 8, w1, 2, 1);
  p(ctx, 3, 12, w0, 2, 2);
  p(ctx, 11, 12, w0, 2, 2);
  return c;
}

/** 32x16 Supermarket Shelf with Stocked Items */
export function createMarketShelfSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(32, 16);
  const [s0, , s2] = RAMP.steel;
  p(ctx, 1, 2, s0, 30, 13);
  p(ctx, 2, 3, s2, 28, 11);
  p(ctx, 2, 7, s0, 28, 1);
  p(ctx, 2, 12, s0, 28, 1);
  // Colorful stocked goods on top & bottom shelves
  const items = [RAMP.crimson[2], RAMP.gold[2], RAMP.mint[2], RAMP.glass[2], RAMP.terracotta[2]];
  for (let i = 0; i < 6; i++) {
    p(ctx, 4 + i * 4, 4, items[i % items.length], 3, 3);
    p(ctx, 4 + i * 4, 9, items[(i + 2) % items.length], 3, 3);
  }
  return c;
}

/** 16x32 Tailor Shop Mannequin with Dress Form */
export function createTailorMannequinSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(16, 32);
  const [w0, , w2] = RAMP.wood;
  const [c0, , c2, c3] = RAMP.crimson;
  // Stand
  p(ctx, 7, 20, w0, 2, 10);
  p(ctx, 5, 29, w0, 6, 2);
  p(ctx, 6, 29, w2, 4, 1);
  // Dress form
  p(ctx, 5, 8, c0, 6, 13);
  p(ctx, 6, 9, c2, 4, 11);
  p(ctx, 6, 9, c3, 2, 4);
  p(ctx, 4, 15, c0, 8, 6);
  p(ctx, 5, 16, c2, 6, 4);
  return c;
}

/** 32x16 Tailor Sewing Desk with Machine & Fabric Rolls */
export function createSewingTableSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(32, 16);
  const [w0, w1, w2, w3] = RAMP.wood;
  p(ctx, 1, 5, w0, 30, 9);
  p(ctx, 2, 6, w2, 28, 5);
  p(ctx, 3, 6, w3, 26, 1);
  p(ctx, 3, 12, w1, 2, 3);
  p(ctx, 27, 12, w1, 2, 3);
  // Sewing machine
  p(ctx, 5, 1, RAMP.steel[0], 7, 6);
  p(ctx, 6, 2, RAMP.plaster[3], 5, 3);
  // Fabric bolts
  p(ctx, 16, 2, RAMP.crimson[2], 4, 4);
  p(ctx, 21, 2, RAMP.glass[2], 4, 4);
  p(ctx, 26, 2, RAMP.gold[2], 3, 4);
  return c;
}

/** 32x16 Construction Shop Lumber Stack */
export function createLumberRackSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(32, 16);
  const [w0, w1, w2, w3] = RAMP.wood;
  p(ctx, 2, 4, w0, 28, 10);
  for (let row = 0; row < 3; row++) {
    p(ctx, 3, 5 + row * 3, w2, 26, 2);
    p(ctx, 4, 5 + row * 3, w3, 22, 1);
    p(ctx, 27, 5 + row * 3, w1, 2, 2);
  }
  return c;
}

/** 16x16 Stardew-Style Wooden Fence Tile (Horizontal, Vertical & 4 Corners) */
export function createFenceSprite(kind: 'h' | 'v' | 'tl' | 'tr' | 'bl' | 'br'): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(16, 16);
  const [w0, w1, w2, w3] = RAMP.wood;

  if (kind === 'h') {
    p(ctx, 0, 5, w0, 16, 3);
    p(ctx, 0, 6, w2, 16, 1);
    p(ctx, 0, 10, w0, 16, 3);
    p(ctx, 0, 11, w2, 16, 1);
    for (const px of [1, 11]) {
      p(ctx, px, 2, w0, 4, 13);
      p(ctx, px + 1, 3, w2, 2, 11);
      p(ctx, px + 1, 3, w3, 2, 2);
      p(ctx, px + 2, 12, w1, 1, 2);
    }
    return c;
  }

  if (kind === 'v') {
    p(ctx, 6, 0, w0, 4, 16);
    p(ctx, 7, 0, w2, 2, 16);
    p(ctx, 7, 2, w3, 2, 2);
    p(ctx, 5, 4, w0, 6, 10);
    p(ctx, 6, 5, w2, 4, 8);
    p(ctx, 6, 5, w3, 4, 2);
    p(ctx, 7, 11, w1, 2, 3);
    return c;
  }

  // Corner pieces ('tl' | 'tr' | 'bl' | 'br'): connect vertical rail + horizontal rails into corner post!
  const goRight = kind === 'tl' || kind === 'bl';
  const goDown = kind === 'tl' || kind === 'tr';

  // Vertical connection (y=8..16 if goDown, y=0..10 if !goDown)
  if (goDown) {
    p(ctx, 6, 8, w0, 4, 8);
    p(ctx, 7, 8, w2, 2, 8);
  } else {
    p(ctx, 6, 0, w0, 4, 10);
    p(ctx, 7, 0, w2, 2, 10);
  }

  // Horizontal double-rail connection (x=8..16 if goRight, x=0..8 if !goRight)
  const hx = goRight ? 8 : 0;
  p(ctx, hx, 5, w0, 8, 3);
  p(ctx, hx, 6, w2, 8, 1);
  p(ctx, hx, 10, w0, 8, 3);
  p(ctx, hx, 11, w2, 8, 1);

  // Sturdy Corner Post centered at x=5..10, y=2..14
  p(ctx, 5, 2, w0, 6, 13);
  p(ctx, 6, 3, w2, 4, 11);
  p(ctx, 6, 3, w3, 4, 2);
  p(ctx, 8, 12, w1, 2, 2);

  return c;
}

/** 16x16 Wooden Farm/Coffee Gate (Closed with Lock or Open) */
export function createGateSprite(isOpen: boolean): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(16, 16);
  const [w0, , w2, w3] = RAMP.wood;
  if (isOpen) {
    // Open gate posts tucked to top/bottom
    p(ctx, 5, 0, w0, 6, 4);
    p(ctx, 6, 1, w2, 4, 2);
    p(ctx, 5, 12, w0, 6, 4);
    p(ctx, 6, 13, w2, 4, 2);
  } else {
    // Closed wooden gate with golden padlock
    p(ctx, 2, 2, w0, 12, 12);
    p(ctx, 3, 3, w2, 10, 10);
    p(ctx, 3, 3, w3, 10, 2);
    p(ctx, 4, 7, w0, 8, 2);
    // Golden lock in center
    p(ctx, 6, 5, RAMP.gold[0], 4, 5);
    p(ctx, 7, 6, RAMP.gold[2], 2, 3);
    p(ctx, 7, 6, RAMP.gold[3], 1, 1);
  }
  return c;
}

/** 16x16 Rural Dirt Country Road Tile (Hue-Shifted) */
export function createCountryRoadTile(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(16, 16);
  const [w0, w1, w2, w3] = RAMP.wood;
  p(ctx, 0, 0, w2, 16, 16);
  p(ctx, 2, 3, w3, 4, 2);
  p(ctx, 9, 10, w3, 3, 2);
  p(ctx, 5, 11, w1, 3, 2);
  p(ctx, 11, 4, w1, 2, 2);
  p(ctx, 3, 7, w0, 1, 1);
  p(ctx, 12, 13, w0, 1, 1);
  return c;
}

/** 16x32 Stardew-Style Character Sprite (4 directions x 3 walk frames) */
export function createCharacterSprite(
  appearance: AvatarAppearance,
  dir: Direction,
  frame: 0 | 1 | 2,
  options?: { hasBike?: boolean; sleeping?: boolean },
): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(16, 32);
  const skin = hueShiftRamp(appearance.skinColor);
  const hair = hueShiftRamp(appearance.hairColor);
  const shirt = hueShiftRamp(appearance.coat !== 'none' ? appearance.coatColor : appearance.shirtColor);
  const pants = hueShiftRamp(appearance.pantsColor);
  const shoes = hueShiftRamp(appearance.shoesColor);
  const hat = hueShiftRamp(appearance.hatColor);

  const bob = frame === 1 ? -1 : 0;
  const legL = frame === 1 ? -1 : frame === 2 ? 1 : 0;
  const legR = frame === 1 ? 1 : frame === 2 ? -1 : 0;

  if (options?.sleeping) {
    // Sleeping horizontally inside 32x16 or rotated in Phaser
  }

  // Dedicated 16-bit Side-Profile View for Left & Right
  if (dir === 'left' || dir === 'right') {
    const isLeft = dir === 'left';
    // Head base
    p(ctx, 4, 4 + bob, skin[0], 8, 9);
    p(ctx, 5, 5 + bob, skin[2], 6, 7);
    p(ctx, isLeft ? 5 : 8, 5 + bob, skin[3], 3, 2);

    // Clean eye on bare face (opposite side of back hair!)
    const eyeX = isLeft ? 5 : 10;
    p(ctx, eyeX, 8 + bob, RAMP.asphalt[0], 1, 2);
    p(ctx, isLeft ? 6 : 9, 10 + bob, RAMP.crimson[3], 1, 1);

    // Side-profile Beard / Facial Hair
    const beard = appearance.beardStyle ?? 'none';
    if (beard === 'stubble') {
      p(ctx, isLeft ? 4 : 9, 11 + bob, hair[1], 3, 2);
    } else if (beard === 'full') {
      p(ctx, isLeft ? 4 : 8, 10 + bob, hair[0], 4, 3);
      p(ctx, isLeft ? 5 : 8, 11 + bob, hair[1], 3, 2);
    } else if (beard === 'goatee') {
      p(ctx, isLeft ? 4 : 10, 11 + bob, hair[0], 2, 2);
    }

    // Top hair + full back-of-head hair (never covering the eye!)
    p(ctx, 4, 3 + bob, hair[0], 8, 3);
    p(ctx, 5, 4 + bob, hair[2], 6, 2);
    const backX = isLeft ? 9 : 4;
    p(ctx, backX, 5 + bob, hair[0], 3, 7);
    p(ctx, isLeft ? 9 : 5, 5 + bob, hair[1], 2, 6);
    if (appearance.hairStyle === 'longo') {
      p(ctx, isLeft ? 9 : 4, 10 + bob, hair[1], 3, 5);
    } else if (appearance.hairStyle === 'franja') {
      p(ctx, isLeft ? 4 : 10, 5 + bob, hair[2], 2, 2);
    } else if (appearance.hairStyle === 'moicano') {
      p(ctx, 6, 1 + bob, hair[2], 4, 3);
    } else if (appearance.hairStyle === 'coque') {
      p(ctx, isLeft ? 11 : 3, 5 + bob, hair[1], 2, 3);
    }

    // Side-profile Hat with directional visor
    if (appearance.hat === 'natal') {
      // Santa hat side profile
      p(ctx, 4, 4 + bob, '#f8fafc', 8, 1);
      p(ctx, 4, 2 + bob, '#dc2626', 8, 2);
      p(ctx, 5, 1 + bob, '#ef4444', 5, 1);
      p(ctx, isLeft ? 10 : 3, 2 + bob, '#dc2626', 3, 2);
      p(ctx, isLeft ? 12 : 2, 3 + bob, '#ffffff', 2, 2);
    } else if (appearance.hat !== 'none') {
      p(ctx, 4, 2 + bob, hat[0], 8, 3);
      p(ctx, 5, 3 + bob, hat[2], 6, 2);
      if (appearance.hat === 'bone') {
        p(ctx, isLeft ? 2 : 10, 4 + bob, hat[1], 4, 1);
      } else {
        p(ctx, 7, 1 + bob, RAMP.plaster[3], 2, 1);
      }
    }

    // Side-profile Glasses
    if (appearance.glasses === 'redondo') {
      p(ctx, isLeft ? 4 : 9, 8 + bob, RAMP.asphalt[0], 3, 2);
      p(ctx, isLeft ? 5 : 10, 8 + bob, RAMP.glass[2], 1, 1);
    } else if (appearance.glasses === 'quadrado') {
      p(ctx, isLeft ? 4 : 9, 7 + bob, '#111827', 3, 3);
      p(ctx, isLeft ? 5 : 10, 8 + bob, '#1f2937', 1, 1);
    }

    // Side-profile Torso (6px wide centered)
    p(ctx, 5, 13 + bob, shirt[0], 6, 9);
    p(ctx, 6, 14 + bob, shirt[2], 4, 7);
    p(ctx, isLeft ? 6 : 8, 14 + bob, shirt[3], 2, 2);

    // Side-profile Striding Legs / Skirt & Shoes
    const stride = frame === 1 ? -1 : frame === 2 ? 1 : 0;
    if (appearance.bottomStyle === 'skirt') {
      p(ctx, 5, 22, pants[0], 6, 4);
      p(ctx, 6, 22, pants[2], 4, 3);
      p(ctx, 6 + stride, 26, skin[1], 3, 2);
      p(ctx, 7 + stride, 26, skin[2], 2, 2);
    } else {
      p(ctx, 6 + stride, 22, pants[0], 4, 7);
      p(ctx, 7 + stride, 22, pants[2], 2, 6);
    }
    p(ctx, (isLeft ? 5 : 6) + stride, 28, shoes[0], 4, 2);
    p(ctx, (isLeft ? 5 : 7) + stride, 28, shoes[2], 3, 1);

    // Side-profile Coat / Jacket over torso & legs
    if (appearance.coat === 'jaqueta') {
      p(ctx, 5, 13 + bob, '#243b5e', 6, 8);
      p(ctx, 6, 14 + bob, '#3b6998', 4, 6);
    } else if (appearance.coat === 'sobretudo') {
      p(ctx, 5, 13 + bob, '#4a3122', 6, 12);
      p(ctx, 6, 14 + bob, '#7a4b31', 4, 10);
    }

    // Near Arm swinging in front of torso
    const sleeveDark =
      appearance.coat === 'jaqueta'
        ? '#2b4c7e'
        : appearance.coat === 'sobretudo'
        ? '#5c3a28'
        : shirt[1];
    p(ctx, 7 - stride, 14 + bob, sleeveDark, 2, 5);
    p(ctx, 7 - stride, 19 + bob, skin[2], 2, 2);

    // Long hair draped OVER the shirt/shoulder
    if (appearance.hairStyle === 'longo') {
      p(ctx, isLeft ? 9 : 4, 9 + bob, hair[0], 3, 9);
      p(ctx, isLeft ? 9 : 5, 10 + bob, hair[1], 2, 8);
      p(ctx, isLeft ? 10 : 5, 11 + bob, hair[2], 1, 6);
    }

    return c;
  }

  // Head (y: 4..14)
  p(ctx, 4, 4 + bob, skin[0], 8, 9);
  p(ctx, 5, 5 + bob, skin[2], 6, 7);
  p(ctx, 5, 5 + bob, skin[3], 3, 2);

  // Eyes (front view only)
  if (dir === 'down') {
    p(ctx, 6, 9 + bob, RAMP.asphalt[0], 1, 2);
    p(ctx, 9, 9 + bob, RAMP.asphalt[0], 1, 2);
    p(ctx, 5, 11 + bob, RAMP.crimson[3], 1, 1);
    p(ctx, 10, 11 + bob, RAMP.crimson[3], 1, 1);

    // Front Facial Hair / Beard
    const beard = appearance.beardStyle ?? 'none';
    if (beard === 'stubble') {
      p(ctx, 5, 11 + bob, hair[1], 6, 2);
    } else if (beard === 'full') {
      p(ctx, 4, 11 + bob, hair[0], 8, 3);
      p(ctx, 5, 11 + bob, hair[1], 6, 2);
      p(ctx, 6, 12 + bob, hair[2], 4, 1);
    } else if (beard === 'goatee') {
      p(ctx, 6, 11 + bob, hair[0], 4, 2);
      p(ctx, 7, 12 + bob, hair[1], 2, 2);
    }
  }

  // Hair
  p(ctx, 4, 3 + bob, hair[0], 8, 3);
  p(ctx, 5, 4 + bob, hair[2], 6, 2);
  p(ctx, 6, 4 + bob, hair[3], 3, 1);
  if (dir === 'up') {
    p(ctx, 4, 5 + bob, hair[1], 8, 7);
    p(ctx, 5, 5 + bob, hair[2], 6, 6);
  } else {
    p(ctx, 4, 5 + bob, hair[1], 1, 5);
    p(ctx, 11, 5 + bob, hair[1], 1, 5);
    if (appearance.hairStyle === 'longo') {
      p(ctx, 3, 6 + bob, hair[1], 2, 8);
      p(ctx, 11, 6 + bob, hair[1], 2, 8);
    } else if (appearance.hairStyle === 'franja' && dir === 'down') {
      p(ctx, 5, 6 + bob, hair[2], 6, 2);
    } else if (appearance.hairStyle === 'moicano') {
      p(ctx, 7, 1 + bob, hair[2], 2, 3);
    } else if (appearance.hairStyle === 'coque') {
      p(ctx, 6, 1 + bob, hair[1], 4, 2);
    }
  }

  // Hat
  if (appearance.hat === 'natal') {
    // Festive Santa hat (front & back)
    p(ctx, 3, 4 + bob, '#f8fafc', 10, 1);
    p(ctx, 4, 2 + bob, '#dc2626', 8, 2);
    p(ctx, 5, 1 + bob, '#ef4444', 5, 1);
    p(ctx, 10, 2 + bob, '#dc2626', 2, 2);
    p(ctx, 11, 3 + bob, '#ffffff', 2, 2);
  } else if (appearance.hat !== 'none') {
    p(ctx, 4, 2 + bob, hat[0], 8, 3);
    p(ctx, 5, 3 + bob, hat[2], 6, 2);
    if (appearance.hat === 'bone') {
      p(ctx, 4, 4 + bob, hat[1], 8, 1);
    } else {
      p(ctx, 7, 1 + bob, RAMP.plaster[3], 2, 1);
    }
  }

  // Glasses
  if (appearance.glasses === 'redondo' && dir === 'down') {
    p(ctx, 5, 9 + bob, RAMP.asphalt[0], 2, 2);
    p(ctx, 9, 9 + bob, RAMP.asphalt[0], 2, 2);
    p(ctx, 6, 9 + bob, RAMP.glass[2], 1, 1);
    p(ctx, 10, 9 + bob, RAMP.glass[2], 1, 1);
    p(ctx, 7, 9 + bob, RAMP.asphalt[0], 2, 1);
  } else if (appearance.glasses === 'quadrado' && dir === 'down') {
    p(ctx, 5, 8 + bob, '#111827', 3, 3);
    p(ctx, 8, 8 + bob, '#111827', 3, 3);
    p(ctx, 6, 9 + bob, '#374151', 1, 1);
    p(ctx, 9, 9 + bob, '#374151', 1, 1);
  }

  // Torso (y: 13..22)
  p(ctx, 4, 13 + bob, shirt[0], 8, 9);
  p(ctx, 5, 14 + bob, shirt[2], 6, 7);
  p(ctx, 5, 14 + bob, shirt[3], 3, 2);

  // Arms
  const frontSleeve =
    appearance.coat === 'jaqueta'
      ? '#2b4c7e'
      : appearance.coat === 'sobretudo'
      ? '#5c3a28'
      : shirt[1];
  p(ctx, 3, 14 + bob + legL, frontSleeve, 1, 5);
  p(ctx, 3, 19 + bob + legL, skin[2], 1, 2);
  p(ctx, 12, 14 + bob + legR, frontSleeve, 1, 5);
  p(ctx, 12, 19 + bob + legR, skin[2], 1, 2);

  // Legs / Skirt & Shoes (y: 22..30)
  if (appearance.bottomStyle === 'skirt') {
    p(ctx, 4, 22, pants[0], 8, 3);
    p(ctx, 3, 24, pants[0], 10, 2);
    p(ctx, 4, 23, pants[2], 8, 2);
    p(ctx, 5, 26, skin[1], 2, 2 + legL);
    p(ctx, 9, 26, skin[1], 2, 2 + legR);
  } else {
    p(ctx, 5, 22, pants[0], 3, 7 + legL);
    p(ctx, 5, 22, pants[2], 2, 6 + legL);
    p(ctx, 8, 22, pants[0], 3, 7 + legR);
    p(ctx, 9, 22, pants[2], 2, 6 + legR);
  }

  p(ctx, 5, 28 + legL, shoes[0], 3, 2);
  p(ctx, 5, 28 + legL, shoes[2], 2, 1);
  p(ctx, 8, 28 + legR, shoes[0], 3, 2);
  p(ctx, 9, 28 + legR, shoes[2], 2, 1);

  // Front / Back Coat / Jacket overlay
  if (appearance.coat === 'jaqueta') {
    if (dir === 'up') {
      p(ctx, 4, 13 + bob, '#243b5e', 8, 8);
      p(ctx, 5, 14 + bob, '#3b6998', 6, 6);
    } else {
      p(ctx, 4, 13 + bob, '#243b5e', 3, 8);
      p(ctx, 9, 13 + bob, '#243b5e', 3, 8);
      p(ctx, 5, 14 + bob, '#3b6998', 2, 6);
      p(ctx, 9, 14 + bob, '#3b6998', 2, 6);
    }
  } else if (appearance.coat === 'sobretudo') {
    if (dir === 'up') {
      p(ctx, 4, 13 + bob, '#4a3122', 8, 12);
      p(ctx, 5, 14 + bob, '#7a4b31', 6, 10);
    } else {
      p(ctx, 4, 13 + bob, '#4a3122', 3, 12);
      p(ctx, 9, 13 + bob, '#4a3122', 3, 12);
      p(ctx, 5, 14 + bob, '#7a4b31', 2, 10);
      p(ctx, 9, 14 + bob, '#7a4b31', 2, 10);
    }
  }

  // Long hair draped OVER the shirt/shoulders (after torso & arms)
  if (appearance.hairStyle === 'longo') {
    if (dir === 'up') {
      p(ctx, 4, 9 + bob, hair[0], 8, 9);
      p(ctx, 5, 10 + bob, hair[1], 6, 8);
      p(ctx, 6, 11 + bob, hair[2], 4, 6);
    } else {
      p(ctx, 3, 9 + bob, hair[0], 2, 9);
      p(ctx, 3, 10 + bob, hair[1], 2, 8);
      p(ctx, 4, 11 + bob, hair[2], 1, 6);
      p(ctx, 11, 9 + bob, hair[0], 2, 9);
      p(ctx, 11, 10 + bob, hair[1], 2, 8);
      p(ctx, 11, 11 + bob, hair[2], 1, 6);
    }
  }

  return c;
}

/** 176x112 (11x7 tiles) Massive Sadia Chicken Meat Industry Factory with Chimneys & Big Red 'S' */
export function createSadiaFactorySprite(): HTMLCanvasElement {
  const w = 176;
  const h = 112;
  const [c, ctx] = createPixelCanvas(w, h);
  const outline = '#3e2226';
  const redMain = '#dc2626';
  const redDark = '#991b1b';
  const steelDark = '#3f4a56';
  const steelMid = '#6b7785';
  const steelLight = '#94a3b8';
  const wallLight = '#ede9e1';
  const wallMid = '#d6d0c4';

  // 3 Tall Industrial Chimneys (centers at x=27, 137, 157, tops at y=2)
  for (const cx of [22, 132, 152]) {
    p(ctx, cx, 2, outline, 10, 36);
    p(ctx, cx - 1, 2, outline, 12, 4);
    p(ctx, cx + 1, 3, steelDark, 10, 2);
    p(ctx, cx + 1, 6, '#8b3f36', 8, 30);
    p(ctx, cx + 2, 6, '#b0554a', 3, 30);
    // Horizontal steel bands
    p(ctx, cx, 14, steelDark, 10, 2);
    p(ctx, cx, 24, steelDark, 10, 2);
  }

  // Corrugated Industrial Roof (y: 34..60)
  p(ctx, 2, 34, outline, w - 4, 27);
  p(ctx, 3, 35, steelMid, w - 6, 25);
  p(ctx, 4, 36, steelLight, w - 8, 4);
  for (let rx = 8; rx < w - 8; rx += 8) {
    p(ctx, rx, 36, steelDark, 2, 22);
  }
  // Red roof fascia band
  p(ctx, 2, 57, outline, w - 4, 5);
  p(ctx, 3, 58, redMain, w - 6, 3);

  // Big Red 'S' Rooftop Billboard (x: 68..108, y: 6..38)
  p(ctx, 74, 34, steelDark, 4, 6);
  p(ctx, 98, 34, steelDark, 4, 6);
  p(ctx, 68, 6, outline, 40, 30);
  p(ctx, 69, 7, redMain, 38, 28);
  p(ctx, 71, 9, '#ffffff', 34, 24);
  // Bold pixel-art red 'S' (centered inside 71..105, y: 11..31)
  p(ctx, 81, 11, redDark, 15, 20); // shadow base
  p(ctx, 80, 11, redMain, 14, 4);  // top bar
  p(ctx, 80, 15, redMain, 4, 4);   // upper-left stem
  p(ctx, 80, 19, redMain, 14, 4);  // middle bar
  p(ctx, 90, 23, redMain, 4, 4);   // lower-right stem
  p(ctx, 80, 27, redMain, 14, 4);  // bottom bar
  // Clear cutouts inside the 'S'
  p(ctx, 84, 15, '#ffffff', 11, 4);
  p(ctx, 80, 23, '#ffffff', 10, 4);

  // Main Factory Walls (y: 62..112)
  p(ctx, 2, 62, outline, w - 4, 50);
  p(ctx, 3, 62, wallLight, w - 6, 49);
  p(ctx, 3, 105, wallMid, w - 6, 6);

  // Upper industrial windows
  for (let wx = 12; wx <= w - 24; wx += 18) {
    if (wx >= 72 && wx <= 96) continue;
    p(ctx, wx, 68, steelDark, 12, 8);
    p(ctx, wx + 1, 69, RAMP.glass[2], 10, 6);
    p(ctx, wx + 2, 70, RAMP.glass[3], 4, 2);
  }

  // Two Big Refrigerated Loading Bay Doors (left & right)
  for (const bx of [18, 126]) {
    p(ctx, bx - 1, 82, outline, 34, 30);
    p(ctx, bx, 83, steelMid, 32, 29);
    for (let sy = 85; sy < 110; sy += 4) {
      p(ctx, bx + 2, sy, steelLight, 28, 2);
    }
    // Hazard yellow/black side posts
    p(ctx, bx - 3, 84, '#eab308', 2, 28);
    p(ctx, bx + 33, 84, '#eab308', 2, 28);
  }

  // Center Main Glass Entrance + Red Awning
  p(ctx, 74, 78, outline, 28, 6);
  p(ctx, 75, 79, redMain, 26, 4);
  p(ctx, 76, 84, outline, 24, 28);
  p(ctx, 77, 85, RAMP.glass[1], 22, 27);
  p(ctx, 87, 85, outline, 2, 27);
  p(ctx, 79, 87, RAMP.glass[3], 6, 18);
  p(ctx, 91, 87, RAMP.glass[3], 6, 18);

  return c;
}

/** 96x80 (6x5 tiles) Cute White, Green & Blue Radio Station with Rooftop Broadcast Antenna */
export function createRadioStationSprite(): HTMLCanvasElement {
  const w = 96;
  const h = 80;
  const [c, ctx] = createPixelCanvas(w, h);
  const outline = '#263849';
  const white = '#f8fafc';
  const whiteShade = '#e2e8f0';
  const blueDark = '#1d4ed8';
  const blueMid = '#3b82f6';
  const blueLight = '#93c5fd';
  const greenDark = '#15803d';
  const greenMid = '#22c55e';
  const greenLight = '#86efac';

  // Tall Broadcast Antenna on top-right of roof (x: 72..84, y: 1..26)
  p(ctx, 77, 2, outline, 2, 24);
  p(ctx, 73, 14, outline, 10, 2);
  p(ctx, 74, 8, outline, 8, 2);
  p(ctx, 75, 16, blueMid, 6, 10);
  p(ctx, 76, 10, greenMid, 4, 6);
  // Glowing antenna tip
  p(ctx, 76, 0, outline, 4, 4);
  p(ctx, 77, 1, greenLight, 2, 2);
  // Radio wave arcs beside antenna
  p(ctx, 69, 4, blueLight, 2, 2);
  p(ctx, 67, 6, blueLight, 1, 3);
  p(ctx, 85, 4, greenLight, 2, 2);
  p(ctx, 88, 6, greenLight, 1, 3);

  // Cute Blue Shingled Roof (y: 18..42)
  p(ctx, 4, 18, outline, w - 8, 25);
  p(ctx, 5, 19, blueMid, w - 10, 23);
  p(ctx, 6, 20, blueLight, w - 12, 4);
  for (let ry = 26; ry < 40; ry += 4) {
    p(ctx, 6, ry, blueDark, w - 12, 1);
  }
  // Green decorative fascia trim under roof
  p(ctx, 4, 41, outline, w - 8, 4);
  p(ctx, 5, 42, greenMid, w - 10, 2);

  // White Studio Walls (y: 45..80)
  p(ctx, 6, 45, outline, w - 12, 35);
  p(ctx, 7, 45, white, w - 14, 34);
  p(ctx, 7, 74, whiteShade, w - 14, 5);
  // Green & blue base trim
  p(ctx, 7, 76, greenDark, w - 14, 2);

  // Cute "FM" / Soundwave Sign above entrance (x: 34..62, y: 24..38)
  p(ctx, 34, 24, outline, 28, 14);
  p(ctx, 35, 25, white, 26, 12);
  p(ctx, 36, 26, greenLight, 24, 3);
  // Pixel soundbars inside sign
  p(ctx, 38, 31, blueDark, 2, 4);
  p(ctx, 41, 29, greenMid, 2, 6);
  p(ctx, 44, 30, blueMid, 2, 5);
  p(ctx, 47, 28, greenDark, 2, 7);
  p(ctx, 50, 30, blueMid, 2, 5);
  p(ctx, 53, 29, greenMid, 2, 6);
  p(ctx, 56, 31, blueDark, 2, 4);

  // Glowing Blue Studio Windows (left & right)
  for (const wx of [13, 67]) {
    p(ctx, wx - 1, 51, outline, 16, 14);
    p(ctx, wx, 52, blueLight, 14, 12);
    p(ctx, wx + 1, 53, '#e0f2fe', 5, 4);
    p(ctx, wx + 6, 52, greenDark, 2, 12);
    p(ctx, wx, 58, greenDark, 14, 2);
    // Cute green flowerbox under each window
    p(ctx, wx - 1, 65, outline, 16, 4);
    p(ctx, wx, 66, greenMid, 14, 2);
    p(ctx, wx + 2, 64, '#ffffff', 2, 2);
    p(ctx, wx + 7, 64, blueLight, 2, 2);
    p(ctx, wx + 11, 64, '#ffffff', 2, 2);
  }

  // Cute Striped Green & White Awning + Double Glass Entrance Door (x: 38..58, y: 54..79)
  for (let ax = 36; ax < 60; ax += 4) {
    p(ctx, ax, 52, ax % 8 === 0 ? greenMid : white, 4, 5);
  }
  p(ctx, 36, 51, outline, 24, 1);
  p(ctx, 36, 57, outline, 24, 1);
  p(ctx, 39, 58, outline, 18, 22);
  p(ctx, 40, 59, blueDark, 16, 20);
  p(ctx, 41, 60, blueLight, 6, 18);
  p(ctx, 49, 60, blueLight, 6, 18);
  p(ctx, 47, 59, outline, 2, 20);

  return c;
}

/** 22x20 Larger Cute Pink Pig Sprite for the Swine Research Farm */
export function createPigSprite(dir: 'left' | 'right'): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(22, 20);
  const outline = '#5c2b36';
  const pink = '#f9a8d4';
  const pinkLight = '#fbcfe8';
  const pinkDark = '#f472b6';
  const snout = '#ec4899';

  const bodyX = dir === 'left' ? 6 : 2;
  // Trotters / legs
  p(ctx, bodyX + 2, 15, outline, 3, 4);
  p(ctx, bodyX + 9, 15, outline, 3, 4);
  // Large chubby body
  p(ctx, bodyX, 7, outline, 14, 9);
  p(ctx, bodyX + 1, 8, pink, 12, 7);
  p(ctx, bodyX + 2, 8, pinkLight, 8, 3);

  // Head & floppy ear
  const headX = dir === 'left' ? 2 : 12;
  p(ctx, headX, 5, outline, 8, 8);
  p(ctx, headX + 1, 6, pink, 6, 6);
  p(ctx, headX + (dir === 'left' ? 4 : 1), 3, pinkDark, 3, 3); // ear
  // Eye
  p(ctx, headX + (dir === 'left' ? 2 : 5), 8, outline, 1, 2);
  // Snout
  p(ctx, dir === 'left' ? 0 : 19, 9, outline, 3, 4);
  p(ctx, dir === 'left' ? 1 : 19, 10, snout, 2, 2);
  // Curly tail
  p(ctx, dir === 'left' ? 20 : 1, 8, pinkDark, 1, 3);

  return c;
}

/** 176x96 (11x6 tiles) Serious, Conservative Blue, Forest-Green & Stone-White Agro-Research Center */
export function createSwineResearchSprite(): HTMLCanvasElement {
  const w = 176;
  const h = 96;
  const [c, ctx] = createPixelCanvas(w, h);
  const outline = '#172536';
  const wallMain = '#e2e5ea';
  const wallShade = '#c5cbd4';
  const blueDark = '#172a45';
  const blueMid = '#233f63';
  const blueMuted = '#355782';
  const greenDark = '#14452f';
  const greenMid = '#1b5e40';
  const glassDark = '#334e68';
  const glassMid = '#527394';
  const glassHi = '#8aa8c7';

  // Conservative Flat/Stepped Slate-Navy Roof (y: 8..34)
  p(ctx, 4, 14, outline, w - 8, 22);
  p(ctx, 5, 15, blueMid, w - 10, 20);
  p(ctx, 6, 16, blueMuted, w - 12, 3);
  for (let rx = 14; rx < w - 14; rx += 14) {
    p(ctx, rx, 20, blueDark, 2, 13);
  }

  // Central Institutional Penthouse / Executive Block (x: 48..128, y: 4..18)
  p(ctx, 48, 4, outline, 80, 14);
  p(ctx, 49, 5, wallShade, 78, 12);
  p(ctx, 50, 6, blueDark, 76, 4);
  // Subtle conservative green-and-navy corporate emblem (no text)
  p(ctx, 76, 6, outline, 24, 10);
  p(ctx, 77, 7, wallMain, 22, 8);
  p(ctx, 79, 8, greenMid, 8, 6);
  p(ctx, 89, 8, blueMid, 8, 6);

  // Deep Forest-Green & Stone-White Architectural Fascia (y: 35..41)
  p(ctx, 2, 35, outline, w - 4, 7);
  p(ctx, 3, 36, greenMid, w - 6, 3);
  p(ctx, 3, 39, wallMain, w - 6, 2);

  // Main Institutional Stone-White Facade with Vertical Columns (y: 42..96)
  p(ctx, 4, 42, outline, w - 8, 54);
  p(ctx, 5, 42, wallMain, w - 10, 53);
  p(ctx, 5, 88, wallShade, w - 10, 7);
  // Serious navy & forest-green plinth base
  p(ctx, 5, 90, blueDark, w - 10, 3);
  p(ctx, 5, 93, greenDark, w - 10, 2);

  // Vertical concrete pilasters dividing the facade symmetrically
  for (const px of [24, 46, 66, 106, 126, 148]) {
    p(ctx, px, 42, wallShade, 4, 48);
  }

  // Serious Tinted Lab & Office Windows (2 rows on left & right wings)
  for (const wx of [10, 30, 52, 112, 132, 154]) {
    for (const wy of [47, 65]) {
      p(ctx, wx - 1, wy, outline, 12, 12);
      p(ctx, wx, wy + 1, glassMid, 10, 10);
      p(ctx, wx + 1, wy + 2, glassHi, 3, 3);
      p(ctx, wx + 4, wy + 1, glassDark, 2, 10);
      p(ctx, wx, wy + 6, glassDark, 10, 1);
    }
  }

  // Formal Center Entrance Canopy + Double Glass Doors (x: 72..104, y: 54..95)
  p(ctx, 70, 52, outline, 36, 7);
  p(ctx, 71, 53, blueDark, 34, 3);
  p(ctx, 71, 56, greenDark, 34, 2);
  p(ctx, 74, 59, outline, 28, 37);
  p(ctx, 75, 60, blueDark, 26, 35);
  p(ctx, 76, 61, glassMid, 11, 33);
  p(ctx, 89, 61, glassMid, 11, 33);
  p(ctx, 77, 63, glassHi, 4, 14);
  p(ctx, 90, 63, glassHi, 4, 14);
  p(ctx, 87, 60, outline, 2, 35);

  return c;
}

/** 160x112 (10x7 tiles) Big City Hospital with Red Medical Crosses & ER Canopy */
export function createHospitalSprite(): HTMLCanvasElement {
  const w = 160;
  const h = 112;
  const [c, ctx] = createPixelCanvas(w, h);
  const outline = '#1e293b';
  const white = '#f8fafc';
  const whiteShade = '#e2e8f0';
  const medBlueDark = '#0369a1';
  const medBlue = '#0284c7';
  const medBlueLight = '#7dd3fc';
  const redCross = '#dc2626';

  // Center Rooftop Medical Tower (x: 56..104, y: 4..34)
  p(ctx, 56, 4, outline, 48, 30);
  p(ctx, 57, 5, white, 46, 28);
  p(ctx, 57, 5, medBlue, 46, 5);
  // Big Bold Red Cross on Rooftop Tower
  p(ctx, 68, 12, outline, 24, 18);
  p(ctx, 69, 13, '#ffffff', 22, 16);
  p(ctx, 77, 15, redCross, 6, 12);
  p(ctx, 74, 18, redCross, 12, 6);

  // Main Roof (y: 30..44)
  p(ctx, 4, 30, outline, w - 8, 15);
  p(ctx, 5, 31, medBlue, w - 10, 13);
  p(ctx, 6, 32, medBlueLight, w - 12, 3);
  p(ctx, 4, 42, outline, w - 8, 3);
  p(ctx, 5, 43, medBlueDark, w - 10, 2);

  // Clean White 2-Story Hospital Walls (y: 45..112)
  p(ctx, 4, 45, outline, w - 8, 67);
  p(ctx, 5, 45, white, w - 10, 66);
  p(ctx, 5, 105, whiteShade, w - 10, 6);
  p(ctx, 5, 107, medBlueDark, w - 10, 3);

  // Two Rows of Medical Windows (left & right wings)
  for (const wx of [12, 30, 118, 136]) {
    for (const wy of [51, 70]) {
      p(ctx, wx - 1, wy, outline, 12, 13);
      p(ctx, wx, wy + 1, medBlueLight, 10, 11);
      p(ctx, wx + 1, wy + 2, '#ffffff', 4, 3);
      p(ctx, wx + 4, wy + 1, medBlueDark, 2, 11);
    }
  }

  // Left ER / Ambulance Bay Door (x: 12..42, y: 88..111)
  p(ctx, 12, 86, outline, 30, 26);
  p(ctx, 13, 87, medBlueDark, 28, 24);
  p(ctx, 14, 88, '#94a3b8', 26, 23);
  for (let sy = 91; sy < 109; sy += 4) {
    p(ctx, 15, sy, '#cbd5e1', 24, 2);
  }

  // Center Hospital Canopy & Red Cross + Double Sliding Glass Doors (x: 56..104, y: 54..111)
  p(ctx, 54, 52, outline, 52, 14);
  p(ctx, 55, 53, white, 50, 12);
  p(ctx, 55, 62, medBlue, 50, 3);
  // Second Red Cross above entrance
  p(ctx, 77, 54, redCross, 6, 8);
  p(ctx, 75, 56, redCross, 10, 4);

  p(ctx, 64, 68, outline, 32, 44);
  p(ctx, 65, 69, medBlueDark, 30, 42);
  p(ctx, 66, 70, medBlueLight, 13, 40);
  p(ctx, 81, 70, medBlueLight, 13, 40);
  p(ctx, 68, 73, '#ffffff', 4, 16);
  p(ctx, 83, 73, '#ffffff', 4, 16);
  p(ctx, 79, 69, outline, 2, 42);

  return c;
}

/** 160x112 (10x7 tiles) Big City School (Under Maintenance in Ch.1, Complete in Ch.2) */
export function createSchoolSprite(inMaintenance: boolean): HTMLCanvasElement {
  const w = 160;
  const h = 112;
  const [c, ctx] = createPixelCanvas(w, h);
  const outline = '#2d1e22';
  const brick = '#b85446';
  const brickLight = '#cf6d5e';
  const brickDark = '#8f3a2e';
  const cream = '#f5efe6';
  const roofDark = '#334155';
  const roofMid = '#475569';
  const roofLight = '#64748b';

  // Center Clock / Bell Tower (x: 64..96, y: 4..34)
  p(ctx, 66, 4, outline, 28, 12);
  p(ctx, 67, 5, roofMid, 26, 10);
  p(ctx, 64, 14, outline, 32, 20);
  p(ctx, 65, 15, brick, 30, 18);
  // Clock face
  p(ctx, 74, 18, outline, 12, 12);
  p(ctx, 75, 19, cream, 10, 10);
  p(ctx, 79, 20, outline, 2, 4);
  p(ctx, 79, 23, outline, 4, 2);

  // Pitched Slate Roof (y: 30..46)
  p(ctx, 4, 30, outline, w - 8, 17);
  p(ctx, 5, 31, roofMid, w - 10, 15);
  p(ctx, 6, 32, roofLight, w - 12, 3);
  for (let ry = 37; ry < 45; ry += 4) {
    p(ctx, 6, ry, roofDark, w - 12, 1);
  }
  p(ctx, 4, 45, outline, w - 8, 3);
  p(ctx, 5, 46, cream, w - 10, 2);

  // Brick Schoolhouse Walls (y: 48..112)
  p(ctx, 4, 48, outline, w - 8, 64);
  p(ctx, 5, 48, brick, w - 10, 63);
  p(ctx, 5, 105, brickDark, w - 10, 6);
  // Subtle brick highlights
  for (let by = 52; by < 100; by += 7) {
    for (let bx = 10 + (by % 2) * 5; bx < w - 14; bx += 16) {
      p(ctx, bx, by, brickLight, 4, 2);
    }
  }

  // Classroom Windows (2 rows)
  for (const wx of [14, 34, 112, 132]) {
    for (const wy of [54, 74]) {
      p(ctx, wx - 1, wy, outline, 14, 14);
      p(ctx, wx, wy + 1, RAMP.glass[2], 12, 12);
      p(ctx, wx + 1, wy + 2, RAMP.glass[3], 4, 4);
      p(ctx, wx + 5, wy + 1, cream, 2, 12);
      p(ctx, wx, wy + 7, cream, 12, 1);
    }
  }

  // Grand School Entrance Pediment & Double Doors (x: 62..98, y: 58..111)
  p(ctx, 60, 56, outline, 40, 8);
  p(ctx, 61, 57, cream, 38, 6);
  p(ctx, 66, 64, outline, 28, 48);
  p(ctx, 67, 65, RAMP.wood[0], 26, 46);
  p(ctx, 68, 66, RAMP.wood[2], 11, 44);
  p(ctx, 81, 66, RAMP.wood[2], 11, 44);
  p(ctx, 79, 65, outline, 2, 46);

  if (inMaintenance) {
    // Blue construction tarp over right roof & wing
    p(ctx, 102, 31, outline, 48, 22);
    p(ctx, 103, 32, '#2563eb', 46, 20);
    p(ctx, 105, 34, '#60a5fa', 16, 4);

    // Wooden scaffolding poles & planks across front facade
    const scafWood = '#b47b44';
    const scafDark = '#6b4226';
    for (const sx of [10, 48, 108, 146]) {
      p(ctx, sx, 46, scafDark, 4, 65);
      p(ctx, sx + 1, 46, scafWood, 2, 65);
    }
    for (const sy of [60, 82]) {
      p(ctx, 8, sy, scafDark, 46, 4);
      p(ctx, 9, sy + 1, scafWood, 44, 2);
      p(ctx, 106, sy, scafDark, 46, 4);
      p(ctx, 107, sy + 1, scafWood, 44, 2);
    }

    // Yellow/Black Hazard Barrier & Orange Traffic Cones in front of entrance
    p(ctx, 56, 98, outline, 48, 8);
    for (let hx = 57; hx < 103; hx += 6) {
      p(ctx, hx, 99, (hx / 6) % 2 === 0 ? '#eab308' : '#1e293b', 4, 6);
    }
    for (const cx of [52, 106]) {
      p(ctx, cx, 104, outline, 6, 8);
      p(ctx, cx + 1, 105, '#f97316', 4, 6);
      p(ctx, cx + 1, 107, '#ffffff', 4, 2);
    }
  }

  return c;
}

/** 22x24 16-bit Pixel-Art Rain Umbrella held overhead */
export function createUmbrellaSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(22, 24);
  const out = '#3e2226';
  const blueDark = '#1d4ed8';
  const blueMid = '#3b82f6';
  const blueLight = '#93c5fd';
  const wood = '#8c583a';

  // Top tip
  p(ctx, 10, 0, out, 2, 2);
  // Dome canopy outline + fill
  p(ctx, 5, 2, out, 12, 2);
  p(ctx, 2, 4, out, 18, 2);
  p(ctx, 0, 6, out, 22, 5);
  p(ctx, 6, 3, blueMid, 10, 2);
  p(ctx, 3, 5, blueMid, 16, 2);
  p(ctx, 1, 7, blueMid, 20, 3);
  // Canopy ribs & specular highlight
  p(ctx, 5, 4, blueLight, 4, 2);
  p(ctx, 3, 6, blueLight, 4, 3);
  p(ctx, 10, 3, blueDark, 2, 7);
  p(ctx, 15, 5, blueDark, 2, 5);
  p(ctx, 1, 9, blueDark, 20, 1);

  // Wooden shaft & curved J-handle
  p(ctx, 10, 10, out, 2, 12);
  p(ctx, 10, 11, wood, 1, 10);
  p(ctx, 8, 21, out, 4, 3);
  p(ctx, 8, 20, out, 2, 2);
  p(ctx, 9, 21, wood, 2, 2);

  return c;
}

/** 18x16 16-bit Pixel-Art Dog Sprite (Capitu, Megan & Illa Maria) */
export function createDogSprite(dogId: 'capitu' | 'megan' | 'illa_maria', dir: 'left' | 'right'): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(18, 16);
  const out = '#251a1d';
  const isLeft = dir === 'left';
  const fx = (x: number, w = 1) => (isLeft ? 18 - x - w : x);

  if (dogId === 'capitu') {
    const greyDark = '#3f4550';
    const greyMid = '#6b7280';
    const greyLight = '#9ca3af';
    const white = '#f3f4f6';
    const cream = '#d8dce2';
    const ear = '#2b2f38';

    p(ctx, fx(2, 2), 6, out, 2, 3);
    p(ctx, fx(2, 1), 6, greyMid, 1, 2);

    p(ctx, fx(3, 9), 7, out, 9, 6);
    p(ctx, fx(4, 7), 8, greyMid, 7, 4);
    p(ctx, fx(5, 5), 8, greyLight, 5, 1);
    p(ctx, fx(4, 2), 9, greyDark, 2, 3);
    p(ctx, fx(9, 2), 9, white, 2, 3);

    p(ctx, fx(4, 2), 12, out, 2, 3);
    p(ctx, fx(4, 2), 12, cream, 2, 2);
    p(ctx, fx(5, 1), 13, white, 1, 1);
    p(ctx, fx(9, 2), 12, out, 2, 3);
    p(ctx, fx(9, 2), 12, cream, 2, 2);
    p(ctx, fx(10, 1), 13, white, 1, 1);

    p(ctx, fx(9, 6), 2, out, 6, 6);
    p(ctx, fx(10, 4), 3, greyMid, 4, 4);
    p(ctx, fx(9, 2), 2, ear, 2, 4);
    p(ctx, fx(10, 1), 3, greyDark, 1, 2);
    p(ctx, fx(12, 2), 3, white, 2, 1);
    p(ctx, fx(13, 1), 4, '#111827', 1, 1);
    p(ctx, fx(14, 3), 5, out, 3, 4);
    p(ctx, fx(14, 2), 5, white, 2, 3);
    p(ctx, fx(13, 2), 7, cream, 2, 2);
    p(ctx, fx(16, 1), 5, '#111827', 1, 1);
  } else if (dogId === 'megan') {
    const tanDark = '#9a602c';
    const tanMid = '#c88a4b';
    const tanLight = '#e4b278';
    const black = '#23262f';
    const charcoal = '#373c48';
    const redBow = '#dc2626';
    const redBright = '#f87171';

    p(ctx, fx(1, 3), 7, out, 3, 3);
    p(ctx, fx(2, 2), 7, charcoal, 2, 2);

    p(ctx, fx(3, 9), 8, out, 9, 5);
    p(ctx, fx(4, 7), 8, black, 7, 3);
    p(ctx, fx(5, 5), 8, charcoal, 5, 1);
    p(ctx, fx(5, 5), 11, tanMid, 5, 1);
    p(ctx, fx(9, 2), 9, tanLight, 2, 3);

    p(ctx, fx(4, 2), 12, out, 2, 3);
    p(ctx, fx(4, 2), 12, tanMid, 2, 2);
    p(ctx, fx(5, 1), 13, tanLight, 1, 1);
    p(ctx, fx(9, 2), 12, out, 2, 3);
    p(ctx, fx(9, 2), 12, tanMid, 2, 2);
    p(ctx, fx(10, 1), 13, tanLight, 1, 1);

    p(ctx, fx(9, 7), 3, out, 7, 6);
    p(ctx, fx(10, 5), 4, tanMid, 5, 4);
    p(ctx, fx(11, 3), 4, tanLight, 3, 2);
    p(ctx, fx(10, 2), 6, tanDark, 2, 2);
    p(ctx, fx(13, 1), 5, '#111827', 1, 1);
    p(ctx, fx(15, 1), 6, '#111827', 1, 1);
    p(ctx, fx(12, 3), 7, tanLight, 3, 2);
    p(ctx, fx(11, 3), 2, redBow, 3, 2);
    p(ctx, fx(12, 1), 2, redBright, 1, 1);
  } else {
    // Illa Maria: Super fluffy cream-champagne & soft apricot Pomeranian (cloud-like chest & curled tail)
    const coatApricot = '#e8c282';
    const coatCream = '#f5dfb2';
    const fluffWhite = '#fffdf7';
    const fluffWarm = '#f8f0dc';

    // Big fluffy white-cream curled tail over the back
    p(ctx, fx(1, 5), 3, out, 5, 5);
    p(ctx, fx(2, 4), 4, fluffWarm, 4, 4);
    p(ctx, fx(2, 3), 4, fluffWhite, 3, 3);

    // Extra-fluffy round cloud body (apricot saddle + huge cream-white chest ruff)
    p(ctx, fx(3, 10), 6, out, 10, 7);
    p(ctx, fx(4, 8), 7, coatCream, 8, 5);
    p(ctx, fx(5, 5), 7, coatApricot, 5, 2);
    p(ctx, fx(8, 5), 7, fluffWhite, 5, 5);
    p(ctx, fx(9, 4), 8, fluffWarm, 4, 4);

    // Cute cream-white paws
    p(ctx, fx(5, 2), 12, out, 2, 3);
    p(ctx, fx(5, 2), 12, fluffWarm, 2, 2);
    p(ctx, fx(10, 2), 12, out, 2, 3);
    p(ctx, fx(10, 2), 12, fluffWarm, 2, 2);

    // Fluffy round head + tiny rounded cream ears + happy pink tongue
    p(ctx, fx(9, 7), 2, out, 7, 6);
    p(ctx, fx(10, 2), 1, fluffWhite, 2, 2);
    p(ctx, fx(13, 2), 1, fluffWhite, 2, 2);
    p(ctx, fx(10, 5), 3, coatCream, 5, 4);
    p(ctx, fx(11, 4), 3, coatApricot, 4, 2);
    p(ctx, fx(13, 3), 5, fluffWhite, 3, 3);
    // Bright dark eyes, black nose & happy pink tongue!
    p(ctx, fx(13, 1), 4, '#111827', 1, 1);
    p(ctx, fx(15, 1), 5, '#111827', 1, 1);
    p(ctx, fx(14, 1), 7, '#f472b6', 1, 1);
  }

  // Christmas Santa coat & tiny Santa hat for all 3 dogs (Capitu, Megan & Illa Maria)
  if (CHRISTMAS_THEME) {
    // Festive red Santa coat with white trim on back
    p(ctx, fx(5, 6), 8, '#dc2626', 6, 3);
    p(ctx, fx(5, 6), 10, '#f8fafc', 6, 1);
    p(ctx, fx(10, 1), 8, '#facc15', 1, 2); // tiny gold buckle
    // Tiny red Santa hat with white brim & pom-pom
    const hx = dogId === 'capitu' ? 10 : dogId === 'megan' ? 10 : 10;
    const hy = dogId === 'capitu' ? 1 : dogId === 'megan' ? 1 : 0;
    p(ctx, fx(hx, 5), hy + 1, '#f8fafc', 5, 1);
    p(ctx, fx(hx, 4), hy, '#dc2626', 4, 1);
    p(ctx, fx(hx + 1, 2), Math.max(0, hy - 1), '#dc2626', 2, 1);
    p(ctx, fx(hx - 1, 2), hy, '#f8fafc', 2, 1);
  }

  return c;
}

/** 32x32 RPG Portrait for Capitu, Megan, Serrano, Illa Maria & Emma */
export function createDogPortraitSprite(
  dogId: 'capitu' | 'megan' | 'serrano' | 'illa_maria' | 'emma'
): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(32, 32);

  p(ctx, 0, 0, RAMP.wood[1], 32, 32);
  p(ctx, 1, 1, RAMP.plaster[2], 30, 30);
  p(ctx, 2, 2, RAMP.plaster[3], 28, 28);

  if (dogId === 'capitu') {
    const greyDark = '#3f4550';
    const greyMid = '#6b7280';
    const greyLight = '#9ca3af';
    const white = '#f3f4f6';
    const cream = '#d8dce2';
    const ear = '#232730';

    p(ctx, 7, 22, greyDark, 18, 8);
    p(ctx, 8, 23, greyMid, 16, 7);
    p(ctx, 11, 22, cream, 10, 8);
    p(ctx, 12, 23, white, 8, 7);

    p(ctx, 5, 7, ear, 5, 8);
    p(ctx, 6, 8, greyDark, 3, 5);
    p(ctx, 22, 7, ear, 5, 8);
    p(ctx, 23, 8, greyDark, 3, 5);

    p(ctx, 9, 6, greyDark, 14, 15);
    p(ctx, 10, 7, greyMid, 12, 12);
    p(ctx, 12, 8, greyLight, 8, 4);

    p(ctx, 9, 10, white, 5, 2);
    p(ctx, 18, 10, white, 5, 2);
    p(ctx, 10, 11, cream, 4, 1);
    p(ctx, 18, 11, cream, 4, 1);

    p(ctx, 11, 12, '#111827', 2, 2);
    p(ctx, 19, 12, '#111827', 2, 2);
    p(ctx, 11, 12, '#ffffff', 1, 1);
    p(ctx, 19, 12, '#ffffff', 1, 1);

    p(ctx, 9, 15, cream, 14, 7);
    p(ctx, 10, 15, white, 12, 6);
    p(ctx, 11, 21, white, 10, 2);
    p(ctx, 14, 15, '#111827', 4, 2);
    p(ctx, 15, 15, '#4b5563', 1, 1);
    p(ctx, 15, 18, '#6b3e2e', 2, 1);
  } else if (dogId === 'megan') {
    const tanDark = '#8d5524';
    const tanMid = '#c88a4b';
    const tanLight = '#e4b278';
    const black = '#23262f';
    const charcoal = '#373c48';
    const redBow = '#dc2626';
    const redBright = '#f87171';

    p(ctx, 7, 23, black, 18, 7);
    p(ctx, 8, 24, charcoal, 16, 6);
    p(ctx, 11, 22, tanMid, 10, 8);
    p(ctx, 12, 23, tanLight, 8, 7);

    p(ctx, 6, 9, tanDark, 4, 11);
    p(ctx, 7, 10, tanMid, 3, 9);
    p(ctx, 22, 9, tanDark, 4, 11);
    p(ctx, 22, 10, tanMid, 3, 9);

    p(ctx, 9, 7, tanDark, 14, 14);
    p(ctx, 10, 8, tanMid, 12, 12);
    p(ctx, 12, 9, tanLight, 8, 5);

    p(ctx, 13, 6, tanLight, 6, 3);
    p(ctx, 11, 4, redBow, 4, 3);
    p(ctx, 17, 4, redBow, 4, 3);
    p(ctx, 15, 5, '#991b1b', 2, 2);
    p(ctx, 12, 5, redBright, 2, 1);
    p(ctx, 18, 5, redBright, 2, 1);

    p(ctx, 12, 12, '#111827', 2, 2);
    p(ctx, 18, 12, '#111827', 2, 2);
    p(ctx, 12, 12, '#ffffff', 1, 1);
    p(ctx, 18, 12, '#ffffff', 1, 1);

    p(ctx, 12, 15, tanLight, 8, 5);
    p(ctx, 14, 15, '#111827', 4, 2);
    p(ctx, 15, 17, '#3e2226', 2, 1);
  } else if (dogId === 'serrano') {
    // Serrano: Noble chestnut horse with dark mane & white blaze on forehead
    const coatDark = '#5c2c16';
    const coatMid = '#8b4513';
    const coatLight = '#b5652c';
    const mane = '#231510';
    const blaze = '#f5ebe0';

    // Neck & chest
    p(ctx, 8, 19, coatDark, 15, 11);
    p(ctx, 9, 20, coatMid, 13, 10);
    p(ctx, 13, 21, coatLight, 5, 8);
    // Dark flowing mane along left side of neck
    p(ctx, 6, 9, mane, 4, 15);

    // Horse ears
    p(ctx, 9, 4, coatDark, 3, 4);
    p(ctx, 19, 4, coatDark, 3, 4);
    p(ctx, 10, 5, coatLight, 1, 2);
    p(ctx, 20, 5, coatLight, 1, 2);

    // Horse head & long muzzle
    p(ctx, 10, 7, coatDark, 12, 12);
    p(ctx, 11, 8, coatMid, 10, 10);
    p(ctx, 12, 17, coatDark, 8, 7);
    p(ctx, 13, 18, coatMid, 6, 5);

    // White blaze down the forehead
    p(ctx, 15, 8, blaze, 2, 9);

    // Expressive dark eyes & nostrils
    p(ctx, 12, 11, '#111827', 2, 2);
    p(ctx, 18, 11, '#111827', 2, 2);
    p(ctx, 12, 11, '#ffffff', 1, 1);
    p(ctx, 18, 11, '#ffffff', 1, 1);
    p(ctx, 13, 20, '#1f1410', 2, 2);
    p(ctx, 17, 20, '#1f1410', 2, 2);
  } else if (dogId === 'illa_maria') {
    // Illa Maria: Super fluffy cream-champagne & soft apricot Pomeranian portrait
    const coatApricot = '#e5bc78';
    const coatCream = '#f4dfb4';
    const fluffWarm = '#f8f0dc';
    const fluffWhite = '#fffdf7';

    // Huge fluffy cream-white chest ruff
    p(ctx, 5, 20, coatCream, 22, 10);
    p(ctx, 6, 21, fluffWarm, 20, 9);
    p(ctx, 8, 20, fluffWhite, 16, 10);

    // Small rounded cream Pomeranian ears peeking out of the fluff
    p(ctx, 8, 5, coatCream, 4, 4);
    p(ctx, 9, 6, fluffWhite, 2, 2);
    p(ctx, 20, 5, coatCream, 4, 4);
    p(ctx, 21, 6, fluffWhite, 2, 2);

    // Big cloud-like round head with soft apricot crown & cream cheeks
    p(ctx, 6, 8, coatCream, 20, 14);
    p(ctx, 7, 9, fluffWarm, 18, 12);
    p(ctx, 9, 8, coatApricot, 14, 5);
    p(ctx, 8, 12, fluffWhite, 16, 8);

    // Bright round dark eyes with sparkle
    p(ctx, 11, 13, '#111827', 2, 2);
    p(ctx, 19, 13, '#111827', 2, 2);
    p(ctx, 11, 13, '#ffffff', 1, 1);
    p(ctx, 19, 13, '#ffffff', 1, 1);

    // Short white muzzle, cute black nose & happy little pink tongue!
    p(ctx, 13, 15, fluffWhite, 6, 5);
    p(ctx, 15, 15, '#111827', 2, 2);
    p(ctx, 14, 18, '#3e2226', 4, 1);
    p(ctx, 15, 19, '#f472b6', 2, 2);
  } else if (dogId === 'emma') {
    // Emma: Sleek black cat with bright yellow eyes!
    const black = '#141419';
    const charcoal = '#252630';
    const highlight = '#3b3d4a';
    const eyeYellow = '#facc15';
    const eyeGlow = '#fef08a';

    // Shoulders & chest
    p(ctx, 8, 21, black, 16, 9);
    p(ctx, 9, 22, charcoal, 14, 8);
    p(ctx, 13, 22, highlight, 6, 6);

    // Pointed triangular cat ears
    p(ctx, 8, 4, black, 4, 6);
    p(ctx, 9, 6, '#be185d', 2, 2);
    p(ctx, 20, 4, black, 4, 6);
    p(ctx, 21, 6, '#be185d', 2, 2);

    // Round cat head
    p(ctx, 8, 8, black, 16, 13);
    p(ctx, 9, 9, charcoal, 14, 11);
    p(ctx, 11, 9, highlight, 8, 3);

    // Striking bright yellow cat eyes with vertical dark pupils
    p(ctx, 10, 13, eyeYellow, 4, 3);
    p(ctx, 18, 13, eyeYellow, 4, 3);
    p(ctx, 11, 13, eyeGlow, 1, 1);
    p(ctx, 19, 13, eyeGlow, 1, 1);
    p(ctx, 12, 13, '#09090b', 1, 3);
    p(ctx, 20, 13, '#09090b', 1, 3);

    // Cute tiny pink nose & cat whiskers
    p(ctx, 15, 16, '#f472b6', 2, 1);
    p(ctx, 14, 18, '#52525b', 4, 1);
  }

  return c;
}

/** 16x14 Curled-up Sleeping Black Cat Sprite with Yellow Eyes (Emma) */
export function createCatSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(16, 14);
  const black = '#111116';
  const charcoal = '#23242e';
  const highlight = '#383a47';

  // Curled-up sleeping body & tail wrapped around
  p(ctx, 2, 6, black, 12, 7);
  p(ctx, 3, 7, charcoal, 10, 5);
  p(ctx, 4, 7, highlight, 6, 2);
  p(ctx, 1, 9, black, 3, 3); // curled tail tip

  // Cat head resting in front + pointed ears + bright yellow eyes
  p(ctx, 7, 3, black, 7, 6);
  p(ctx, 7, 1, black, 2, 3);
  p(ctx, 12, 1, black, 2, 3);
  p(ctx, 8, 4, charcoal, 5, 4);
  // Yellow eyes peeking
  p(ctx, 9, 5, '#facc15', 1, 1);
  p(ctx, 12, 5, '#facc15', 1, 1);
  // Tiny pink nose
  p(ctx, 10, 7, '#f472b6', 2, 1);

  if (CHRISTMAS_THEME) {
    // Festive red collar scarf + tiny Santa hat with white pom-pom for Emma
    p(ctx, 6, 9, '#dc2626', 6, 2);
    p(ctx, 9, 10, '#facc15', 2, 1);
    p(ctx, 7, 2, '#f8fafc', 7, 1);
    p(ctx, 8, 1, '#dc2626', 5, 1);
    p(ctx, 9, 0, '#dc2626', 3, 1);
    p(ctx, 12, 0, '#f8fafc', 2, 2);
  }

  return c;
}

/** 26x20 16-bit Pixel-Art Horse Sprite (Serrano) */
export function createHorseSprite(dir: 'left' | 'right'): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(26, 20);
  const out = '#251a1d';
  const coatDark = '#5c2c16';
  const coatMid = '#8b4513';
  const coatLight = '#b5652c';
  const mane = '#1f1410';
  const hoof = '#18181b';
  const isLeft = dir === 'left';
  const fx = (x: number, w = 1) => (isLeft ? 26 - x - w : x);

  // Flowing dark tail
  p(ctx, fx(2, 3), 8, out, 3, 6);
  p(ctx, fx(2, 2), 9, mane, 2, 5);

  // Sturdy horse body
  p(ctx, fx(5, 13), 7, out, 13, 8);
  p(ctx, fx(6, 11), 8, coatMid, 11, 6);
  p(ctx, fx(7, 9), 8, coatLight, 9, 2);
  p(ctx, fx(6, 3), 10, coatDark, 3, 4);

  // Four legs & hooves
  p(ctx, fx(6, 2), 14, out, 2, 6);
  p(ctx, fx(6, 2), 14, coatDark, 2, 4);
  p(ctx, fx(6, 2), 18, hoof, 2, 2);

  p(ctx, fx(9, 2), 14, out, 2, 6);
  p(ctx, fx(9, 2), 14, coatMid, 2, 4);
  p(ctx, fx(9, 2), 18, hoof, 2, 2);

  p(ctx, fx(14, 2), 14, out, 2, 6);
  p(ctx, fx(14, 2), 14, coatDark, 2, 4);
  p(ctx, fx(14, 2), 18, hoof, 2, 2);

  p(ctx, fx(16, 2), 14, out, 2, 6);
  p(ctx, fx(16, 2), 14, coatMid, 2, 4);
  p(ctx, fx(16, 2), 18, hoof, 2, 2);

  // Neck & mane
  p(ctx, fx(15, 5), 3, out, 5, 6);
  p(ctx, fx(16, 4), 4, coatMid, 4, 5);
  p(ctx, fx(15, 2), 3, mane, 2, 5);

  // Head, ears, white blaze & muzzle
  p(ctx, fx(18, 7), 1, out, 7, 6);
  p(ctx, fx(18, 2), 0, coatDark, 2, 2);
  p(ctx, fx(19, 5), 2, coatMid, 5, 4);
  p(ctx, fx(22, 3), 4, coatDark, 3, 3);
  p(ctx, fx(21, 1), 2, '#f5ebe0', 1, 2);
  p(ctx, fx(20, 1), 3, '#111827', 1, 1);

  if (CHRISTMAS_THEME) {
    // Reindeer antlers on Serrano!
    p(ctx, fx(19, 1), 0, '#78350f', 1, 2);
    p(ctx, fx(21, 1), 0, '#78350f', 1, 2);
    p(ctx, fx(18, 3), 0, '#d97706', 3, 1);
    // Glowing red Rudolph nose!
    p(ctx, fx(24, 2), 4, '#ef4444', 2, 2);
    p(ctx, fx(24, 1), 4, '#fca5a5', 1, 1);
    // Festive red & gold reindeer harness/blanket
    p(ctx, fx(8, 6), 8, '#dc2626', 6, 5);
    p(ctx, fx(8, 6), 12, '#facc15', 6, 1);
    p(ctx, fx(8, 6), 8, '#f8fafc', 6, 1);
    p(ctx, fx(17, 2), 6, '#dc2626', 2, 4);
    p(ctx, fx(18, 1), 8, '#facc15', 1, 1); // golden jingle bell
  }

  return c;
}

/** 44x22 Silver Pickup Truck Sprite (Ford Ranger Prata) */
export function createPickupTruckSprite(): HTMLCanvasElement {
  if (CHRISTMAS_THEME) {
    // Festive Santa's Sleigh (Trenó do Papai Noel) replacing Claudir's pickup truck for Christmas!
    const [c, ctx] = createPixelCanvas(44, 22);
    const out = '#3e2226';
    const redDark = '#991b1b';
    const redMid = '#dc2626';
    const redLight = '#ef4444';
    const goldDark = '#b45309';
    const gold = '#facc15';
    const goldLight = '#fef08a';

    // Ground shadow
    p(ctx, 2, 18, 'rgba(0,0,0,0.28)', 40, 3);

    // Golden curved sleigh runners
    p(ctx, 2, 17, goldDark, 38, 2);
    p(ctx, 3, 17, gold, 36, 1);
    p(ctx, 38, 13, gold, 3, 5);
    p(ctx, 36, 12, goldLight, 3, 2);
    p(ctx, 10, 14, goldDark, 2, 4);
    p(ctx, 29, 14, goldDark, 2, 4);

    // Piles of wrapped Christmas gifts in the back
    p(ctx, 7, 3, '#166534', 8, 7);
    p(ctx, 10, 3, gold, 2, 7);
    p(ctx, 7, 6, gold, 8, 1);

    p(ctx, 16, 4, '#2563eb', 7, 6);
    p(ctx, 19, 4, '#f8fafc', 1, 6);
    p(ctx, 16, 7, '#f8fafc', 7, 1);

    p(ctx, 11, 1, '#a855f7', 5, 4);
    p(ctx, 13, 1, '#fef08a', 1, 4);

    // Velvet red sleigh body
    p(ctx, 3, 7, out, 35, 9);
    p(ctx, 4, 8, redDark, 33, 7);
    p(ctx, 4, 8, redMid, 32, 5);
    p(ctx, 5, 9, redLight, 26, 2);
    // High curved backrest & front dashboard
    p(ctx, 2, 4, out, 5, 6);
    p(ctx, 3, 5, redMid, 3, 5);
    p(ctx, 32, 5, out, 7, 5);
    p(ctx, 33, 6, redMid, 5, 4);
    // Gold trim along the sleigh edge
    p(ctx, 3, 8, gold, 34, 1);
    p(ctx, 4, 14, gold, 32, 1);
    // Front lantern glow
    p(ctx, 39, 9, '#fef08a', 2, 2);

    return c;
  }

  const [c, ctx] = createPixelCanvas(44, 22);
  const out = '#1e293b';
  const silverDark = '#64748b';
  const silverMid = '#94a3b8';
  const silverLight = '#cbd5e1';
  const silverShine = '#f1f5f9';
  const glass = '#38bdf8';
  const glassDark = '#0284c7';

  // Ground shadow
  p(ctx, 2, 18, 'rgba(0,0,0,0.28)', 40, 3);

  // Cab roof & windshield
  p(ctx, 15, 2, out, 15, 7);
  p(ctx, 16, 3, silverLight, 13, 2);
  p(ctx, 17, 3, silverShine, 8, 1);
  // Side & front windows
  p(ctx, 17, 5, glassDark, 5, 4);
  p(ctx, 23, 5, glass, 6, 4);
  p(ctx, 24, 5, '#bae6fd', 2, 2);

  // Truck bed (left) + cab + hood (right)
  p(ctx, 2, 8, out, 40, 10);
  p(ctx, 3, 9, silverDark, 12, 8); // pickup bed side
  p(ctx, 3, 9, silverLight, 12, 2); // bed top rail
  p(ctx, 4, 10, '#334155', 10, 1); // bed liner rim
  p(ctx, 15, 9, silverMid, 26, 8); // cab & hood
  p(ctx, 16, 9, silverLight, 24, 3);
  p(ctx, 31, 9, silverShine, 8, 2); // hood highlight

  // Chrome front grille & headlight + taillight
  p(ctx, 40, 11, '#e2e8f0', 2, 4);
  p(ctx, 40, 10, '#fef08a', 2, 2);
  p(ctx, 2, 10, '#ef4444', 1, 3);

  // Bumpers
  p(ctx, 1, 15, '#334155', 3, 2);
  p(ctx, 40, 15, '#334155', 3, 2);

  // Rugged pickup wheels & silver alloy rims
  for (const wx of [7, 31]) {
    p(ctx, wx, 15, '#111827', 6, 6);
    p(ctx, wx + 1, 16, '#1f2937', 4, 4);
    p(ctx, wx + 2, 17, silverLight, 2, 2);
  }

  return c;
}

/** 16x16 Mechanic Workshop Props: electric motor with copper coils, red toolbox, stacked tires */
export function createWorkshopPropSprite(kind: 'motor' | 'toolbox' | 'tires'): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(16, 16);
  const out = '#1e293b';

  if (kind === 'motor') {
    // Electric motor being rewound (steel housing + copper winding coils + shaft)
    p(ctx, 2, 4, out, 11, 9);
    p(ctx, 3, 5, '#64748b', 9, 7);
    p(ctx, 4, 5, '#94a3b8', 7, 2);
    // Cooling fins & exposed copper windings
    p(ctx, 5, 6, '#b45309', 5, 5);
    p(ctx, 6, 7, '#d97706', 3, 3);
    p(ctx, 6, 7, '#fbbf24', 2, 1);
    // Steel drive shaft & mounting feet
    p(ctx, 13, 7, '#cbd5e1', 2, 2);
    p(ctx, 3, 12, '#334155', 2, 2);
    p(ctx, 10, 12, '#334155', 2, 2);
  } else if (kind === 'toolbox') {
    // Classic red mechanic toolbox
    p(ctx, 6, 2, out, 4, 2);
    p(ctx, 2, 4, out, 12, 9);
    p(ctx, 3, 5, '#dc2626', 10, 7);
    p(ctx, 3, 5, '#f87171', 10, 2);
    p(ctx, 3, 8, '#991b1b', 10, 1);
    p(ctx, 7, 7, '#e2e8f0', 2, 2);
  } else {
    // Stacked rubber tires
    p(ctx, 2, 8, out, 12, 6);
    p(ctx, 3, 9, '#1f2937', 10, 4);
    p(ctx, 5, 10, '#4b5563', 6, 1);
    p(ctx, 2, 3, out, 12, 6);
    p(ctx, 3, 4, '#27272a', 10, 4);
    p(ctx, 5, 5, '#52525b', 6, 1);
  }

  return c;
}

/** 32x24 Modern Flatscreen TV with GTA 6 Vice City Sunset Scene */
export function createGta6TvSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(32, 24);
  const out = '#0f172a';

  // Wooden TV stand / console table below
  p(ctx, 2, 18, '#3e2226', 28, 6);
  p(ctx, 3, 19, '#7c4d34', 26, 4);
  p(ctx, 3, 19, '#9c6344', 26, 1);

  // Sleek black flatscreen TV bezel & stand neck
  p(ctx, 13, 16, out, 6, 3);
  p(ctx, 2, 1, out, 28, 16);
  p(ctx, 3, 2, '#1e293b', 26, 14);

  // GTA 6 Vice City Neon Sunset Screen (24x12)
  p(ctx, 4, 3, '#7e22ce', 24, 3); // purple dusk sky
  p(ctx, 4, 6, '#ec4899', 24, 3); // hot pink Vice City sunset
  p(ctx, 4, 9, '#fb923c', 24, 2); // warm orange horizon
  // Neon sun
  p(ctx, 13, 7, '#fde047', 5, 3);
  // Ocean & beach strip
  p(ctx, 4, 11, '#1d4ed8', 24, 2);
  p(ctx, 4, 13, '#334155', 24, 2); // coastal boulevard road
  p(ctx, 5, 14, '#fef08a', 2, 1); // road stripe
  p(ctx, 11, 14, '#fef08a', 2, 1);
  p(ctx, 18, 14, '#fef08a', 2, 1);

  // Palm tree silhouettes on left & right
  p(ctx, 6, 6, '#1e1b4b', 1, 6);
  p(ctx, 4, 5, '#1e1b4b', 5, 1);
  p(ctx, 5, 4, '#1e1b4b', 3, 1);
  p(ctx, 24, 5, '#1e1b4b', 1, 7);
  p(ctx, 22, 4, '#1e1b4b', 5, 1);

  // Sports car on the boulevard (hot magenta/cyan Vice City vibe)
  p(ctx, 13, 12, '#f43f5e', 6, 2);
  p(ctx, 14, 11, '#fda4af', 3, 1);
  p(ctx, 14, 14, '#0f172a', 1, 1);
  p(ctx, 17, 14, '#0f172a', 1, 1);

  // Tiny glowing "VI" badge in top-right of screen
  p(ctx, 22, 4, '#f9a8d4', 1, 3);
  p(ctx, 23, 6, '#f9a8d4', 1, 1);
  p(ctx, 24, 4, '#f9a8d4', 1, 3);
  p(ctx, 26, 4, '#67e8f9', 1, 3);

  return c;
}

/** 16x16 PlayStation 5 Vertical Console + DualSense Controller */
export function createPs5Sprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(16, 16);
  const out = '#1e293b';

  // Base stand
  p(ctx, 4, 13, out, 8, 2);

  // Iconic PS5 curved white faceplates + black glossy core + blue LED strip
  p(ctx, 5, 2, out, 6, 12);
  p(ctx, 5, 2, '#f8fafc', 2, 11); // left white wing
  p(ctx, 9, 2, '#e2e8f0', 2, 11); // right white wing
  p(ctx, 7, 3, '#0f172a', 2, 10); // glossy black center
  p(ctx, 7, 3, '#38bdf8', 1, 5); // glowing blue LED strip!
  p(ctx, 9, 3, '#38bdf8', 1, 5);

  // Mini DualSense controller sitting next to the console
  p(ctx, 11, 11, out, 5, 4);
  p(ctx, 12, 11, '#f8fafc', 3, 2);
  p(ctx, 12, 13, '#0f172a', 1, 2);
  p(ctx, 14, 13, '#0f172a', 1, 2);
  p(ctx, 13, 12, '#38bdf8', 1, 1);

  return c;
}

/** 18x20 Art Atelier Props: Ceramic Pottery, Painting Easel, Harry Potter & One Piece Decor */
export function createAtelierPropSprite(
  kind: 'pottery' | 'easel' | 'harry_potter' | 'one_piece'
): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(18, 20);
  const out = '#3e2226';

  if (kind === 'pottery') {
    // Wooden display pedestal + handmade terracotta & turquoise ceramic vases
    p(ctx, 2, 12, out, 14, 7);
    p(ctx, 3, 13, '#8b5a3c', 12, 5);
    p(ctx, 3, 13, '#ab6527', 12, 1);
    // Tall terracotta amphora vase
    p(ctx, 4, 5, out, 5, 8);
    p(ctx, 5, 6, '#c2410c', 3, 6);
    p(ctx, 5, 6, '#fb923c', 1, 4);
    p(ctx, 5, 4, '#9a3412', 3, 2);
    // Glazed turquoise ceramic bowl/sculpture
    p(ctx, 10, 7, out, 5, 6);
    p(ctx, 11, 8, '#0d9488', 3, 4);
    p(ctx, 11, 8, '#5eead4', 1, 2);
  } else if (kind === 'easel') {
    // Wooden painting easel with colorful sunset canvas
    p(ctx, 8, 1, '#7c4d34', 2, 18);
    p(ctx, 4, 11, '#7c4d34', 2, 8);
    p(ctx, 12, 11, '#7c4d34', 2, 8);
    p(ctx, 3, 3, out, 12, 10);
    p(ctx, 4, 4, '#fef3c7', 10, 8);
    // Painted artwork on canvas (sky, sun, hills, flowers)
    p(ctx, 4, 4, '#38bdf8', 10, 4);
    p(ctx, 10, 5, '#fde047', 2, 2);
    p(ctx, 4, 8, '#4ade80', 10, 4);
    p(ctx, 6, 9, '#ec4899', 2, 2);
    p(ctx, 10, 10, '#f43f5e', 2, 1);
    // Paint tray ledge
    p(ctx, 3, 13, '#5c3324', 12, 2);
  } else if (kind === 'harry_potter') {
    // Display table with Gryffindor red/gold scarf, wand, round glasses & golden lightning
    p(ctx, 2, 11, out, 14, 8);
    p(ctx, 3, 12, '#7c4d34', 12, 6);
    p(ctx, 3, 12, '#9c6344', 12, 1);
    // Striped Gryffindor scarf
    p(ctx, 4, 8, '#b91c1c', 10, 3);
    p(ctx, 6, 8, '#eab308', 2, 3);
    p(ctx, 10, 8, '#eab308', 2, 3);
    // Magic wand & round glasses + lightning bolt charm
    p(ctx, 4, 5, '#451a03', 6, 1);
    p(ctx, 10, 4, '#fde047', 2, 2); // spark!
    p(ctx, 11, 6, '#1e293b', 2, 2);
    p(ctx, 14, 6, '#1e293b', 2, 2);
    p(ctx, 13, 6, '#1e293b', 1, 1);
  } else {
    // One Piece Straw Hat (Mugiwara) + Mini Pirate Flag on wooden stand
    p(ctx, 2, 11, out, 14, 8);
    p(ctx, 3, 12, '#7c4d34', 12, 6);
    p(ctx, 3, 12, '#9c6344', 12, 1);
    // Iconic Straw Hat with red ribbon
    p(ctx, 4, 9, out, 10, 2);
    p(ctx, 5, 9, '#facc15', 8, 1);
    p(ctx, 6, 5, out, 6, 4);
    p(ctx, 7, 6, '#fde047', 4, 2);
    p(ctx, 6, 8, '#dc2626', 6, 1);
    // Mini Jolly Roger flag beside the hat
    p(ctx, 14, 3, '#3e2226', 1, 9);
    p(ctx, 11, 3, '#0f172a', 4, 4);
    p(ctx, 12, 4, '#f8fafc', 2, 2);
  }

  return c;
}

/** 32x18 Detailed Pixel-Art Sedan/Hatchback Car (matching Ranger pickup style) */
export function createParkedCarSprite(bodyDark: string, bodyMid: string, bodyLight: string): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(32, 18);
  const out = '#1e293b';
  const glass = '#38bdf8';
  const glassDark = '#0284c7';

  // Ground shadow
  p(ctx, 2, 15, 'rgba(0,0,0,0.28)', 28, 3);

  // Cabin roof & angled windows
  p(ctx, 8, 2, out, 15, 6);
  p(ctx, 9, 3, bodyLight, 13, 2);
  p(ctx, 9, 5, glassDark, 6, 3);
  p(ctx, 16, 5, glass, 6, 3);
  p(ctx, 17, 5, '#bae6fd', 2, 2);

  // Main car body (trunk, doors & hood)
  p(ctx, 2, 7, out, 28, 8);
  p(ctx, 3, 8, bodyMid, 26, 6);
  p(ctx, 3, 8, bodyLight, 26, 2);
  p(ctx, 3, 12, bodyDark, 26, 2);

  // Headlights, taillights & chrome bumpers
  p(ctx, 28, 9, '#fef08a', 2, 2);
  p(ctx, 2, 9, '#ef4444', 1, 3);
  p(ctx, 1, 13, '#334155', 3, 2);
  p(ctx, 28, 13, '#334155', 3, 2);

  // Wheels & alloy rims
  for (const wx of [6, 21]) {
    p(ctx, wx, 12, '#111827', 5, 5);
    p(ctx, wx + 1, 13, '#1f2937', 3, 3);
    p(ctx, wx + 2, 14, '#cbd5e1', 1, 1);
  }

  return c;
}

/** 20x14 Cozy Pixel-Art Dog Bed Sprite */
export function createDogBedSprite(variant: 'blue' | 'rose'): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(20, 14);
  const out = '#3e2226';
  const rimDark = variant === 'blue' ? '#334155' : '#9f1239';
  const rimMid = variant === 'blue' ? '#475569' : '#e11d48';
  const rimLight = variant === 'blue' ? '#64748b' : '#fb7185';
  const cushion = variant === 'blue' ? '#e2e8f0' : '#ffe4e6';
  const cushionShade = variant === 'blue' ? '#cbd5e1' : '#fecdd3';

  p(ctx, 1, 2, out, 18, 11);
  p(ctx, 2, 3, rimDark, 16, 9);
  p(ctx, 2, 3, rimMid, 16, 7);
  p(ctx, 3, 3, rimLight, 14, 2);
  p(ctx, 6, 10, rimMid, 8, 2);

  p(ctx, 4, 5, cushionShade, 12, 6);
  p(ctx, 5, 5, cushion, 10, 5);
  p(ctx, 6, 6, '#ffffff', 4, 2);

  return c;
}

/** 22x28 Wooden Wardrobe Sprite for NPC Houses */
export function createWardrobeSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(22, 28);
  const out = '#3e2226';
  const woodDark = '#6b3e2e';
  const woodMid = '#8c5339';
  const woodLight = '#ab6527';
  const knob = '#fae078';

  p(ctx, 1, 1, out, 20, 26);
  p(ctx, 2, 2, woodDark, 18, 24);
  // Top cornice
  p(ctx, 1, 1, out, 20, 3);
  p(ctx, 2, 2, woodLight, 18, 2);
  // Left & right doors
  p(ctx, 3, 5, woodMid, 7, 17);
  p(ctx, 12, 5, woodMid, 7, 17);
  p(ctx, 4, 6, woodLight, 5, 2);
  p(ctx, 13, 6, woodLight, 5, 2);
  // Center seam & brass knobs
  p(ctx, 10, 5, out, 2, 17);
  p(ctx, 8, 12, knob, 2, 2);
  p(ctx, 12, 12, knob, 2, 2);
  // Bottom drawer
  p(ctx, 3, 23, woodMid, 16, 2);
  p(ctx, 10, 23, knob, 2, 1);

  return c;
}

/** 30x34 Tailor Shop Fitting Room / Wardrobe Booth Sprite */
export function createFittingRoomSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(30, 34);
  const out = '#3e2226';
  const woodDark = '#6b3e2e';
  const woodLight = '#cf9359';
  const curtainDark = '#8b2938';
  const curtainMid = '#bf3f4d';
  const curtainLight = '#eb7a6c';
  const mirror = '#bde4f4';

  // Outer booth frame
  p(ctx, 1, 1, out, 28, 32);
  p(ctx, 2, 2, woodDark, 26, 30);
  p(ctx, 2, 2, woodLight, 26, 3);
  // Interior dark + mirror on left
  p(ctx, 4, 6, '#2a1d24', 22, 25);
  p(ctx, 6, 8, '#5f5a75', 8, 18);
  p(ctx, 7, 9, mirror, 6, 16);
  p(ctx, 8, 10, '#ffffff', 2, 6);
  // Hanger + dress inside
  p(ctx, 18, 9, '#fae078', 4, 1);
  p(ctx, 17, 11, '#5da0c9', 6, 10);
  p(ctx, 16, 16, '#5da0c9', 8, 6);
  // Draped crimson curtain on right side
  p(ctx, 19, 6, curtainDark, 7, 25);
  p(ctx, 20, 6, curtainMid, 5, 24);
  p(ctx, 21, 7, curtainLight, 2, 22);
  p(ctx, 18, 17, '#fae078', 3, 2);
  // Top rod
  p(ctx, 3, 5, '#e2e8f0', 24, 1);

  return c;
}

/** 40x52 Decorated Christmas Tree Sprite with Snow, Ornaments, Star & Gifts */
export function createChristmasTreeSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(40, 52);
  const out = '#1e2136';
  const pineDark = '#14532d';
  const pineMid = '#166534';
  const pineLight = '#22c55e';
  const snow = '#f8fafc';
  const snowShade = '#cbd5e1';

  // Trunk
  p(ctx, 16, 40, '#3e2226', 8, 9);
  p(ctx, 17, 40, '#6b3e2e', 6, 8);

  // Tier 3 (bottom)
  p(ctx, 4, 30, out, 32, 12);
  p(ctx, 6, 31, pineDark, 28, 10);
  p(ctx, 7, 31, pineMid, 26, 7);
  p(ctx, 8, 39, snowShade, 24, 2);
  p(ctx, 7, 38, snow, 8, 2);
  p(ctx, 25, 38, snow, 8, 2);

  // Tier 2 (middle)
  p(ctx, 8, 20, out, 24, 12);
  p(ctx, 10, 21, pineDark, 20, 10);
  p(ctx, 11, 21, pineMid, 18, 7);
  p(ctx, 10, 28, snow, 7, 2);
  p(ctx, 23, 28, snow, 7, 2);

  // Tier 1 (top)
  p(ctx, 12, 10, out, 16, 12);
  p(ctx, 14, 11, pineDark, 12, 10);
  p(ctx, 15, 11, pineMid, 10, 7);
  p(ctx, 16, 11, pineLight, 4, 3);
  p(ctx, 14, 18, snow, 5, 2);
  p(ctx, 21, 18, snow, 5, 2);

  // Glowing golden star on top
  p(ctx, 18, 2, '#f59e0b', 4, 8);
  p(ctx, 16, 4, '#f59e0b', 8, 4);
  p(ctx, 18, 3, '#fef08a', 4, 6);
  p(ctx, 17, 5, '#fef08a', 6, 2);

  // Red, gold & cyan ornaments
  const ornaments: Array<[number, number, string]> = [
    [16, 15, '#ef4444'],
    [22, 16, '#fde047'],
    [13, 24, '#38bdf8'],
    [20, 23, '#ef4444'],
    [25, 25, '#fde047'],
    [10, 34, '#ef4444'],
    [17, 35, '#fde047'],
    [23, 33, '#38bdf8'],
    [28, 35, '#ef4444'],
  ];
  for (const [ox, oy, col] of ornaments) {
    p(ctx, ox, oy, col, 3, 3);
    p(ctx, ox, oy, '#ffffff', 1, 1);
  }

  // Wrapped presents under the tree
  p(ctx, 6, 42, '#3e2226', 9, 8);
  p(ctx, 7, 43, '#dc2626', 7, 6);
  p(ctx, 10, 43, '#fde047', 1, 6);
  p(ctx, 7, 45, '#fde047', 7, 1);

  p(ctx, 25, 43, '#3e2226', 9, 7);
  p(ctx, 26, 44, '#2563eb', 7, 5);
  p(ctx, 29, 44, '#ffffff', 1, 5);
  p(ctx, 26, 46, '#ffffff', 7, 1);

  return c;
}

/** 64x92 Delicate High-Detail Giant Public Christmas Tree Sprite (native 1:1 pixels) */
export function createGiantChristmasTreeSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(64, 92);
  const cx = 32;
  const out = '#0f2419';
  const pineDeep = '#0f3d21';
  const pineDark = '#14532d';
  const pineMid = '#166534';
  const pineLight = '#22c55e';
  const pineHi = '#4ade80';
  const snow = '#f8fafc';
  const snowShade = '#cbd5e1';

  // Soft ground shadow beneath the tree & gifts
  p(ctx, 12, 82, '#0f241944', 40, 6);
  p(ctx, 16, 80, '#0f241955', 32, 2);
  p(ctx, 16, 88, '#0f241933', 32, 2);

  // Textured wooden trunk
  p(ctx, cx - 4, 71, '#3e2226', 8, 13);
  p(ctx, cx - 3, 71, '#6b3e2e', 6, 12);
  p(ctx, cx - 2, 72, '#8c5a3c', 2, 10);
  p(ctx, cx + 1, 74, '#4a2920', 1, 8);

  // Helper to draw a delicately tapered serrated pine bough tier
  const drawTier = (topY: number, height: number, topHalfW: number, botHalfW: number) => {
    for (let dy = 0; dy < height; dy++) {
      const t = height > 1 ? dy / (height - 1) : 1;
      const baseHalf = Math.round(topHalfW + (botHalfW - topHalfW) * t);
      const isBottom = dy === height - 1;
      const isNearBottom = dy >= height - 2;
      const y = topY + dy;

      // Subtle outer dark outline
      p(ctx, cx - baseHalf - 1, y, out, (baseHalf + 1) * 2, 1);

      // Serrated dark-green body
      p(ctx, cx - baseHalf, y, isBottom ? out : pineDeep, baseHalf * 2, 1);

      if (!isBottom) {
        // Layered mid pine tone
        const midHalf = Math.max(1, baseHalf - 1);
        p(ctx, cx - midHalf, y, pineDark, midHalf * 2, 1);

        // Lighter lit crown section slightly offset to top-left
        if (midHalf >= 2) {
          p(ctx, cx - midHalf + 1, y, pineMid, Math.max(1, midHalf * 2 - 3), 1);
        }
        if (dy < height - 3 && midHalf >= 3) {
          p(ctx, cx - midHalf + 2, y, pineLight, Math.max(1, Math.floor(midHalf * 0.75)), 1);
        }
        if (dy < 3 && midHalf >= 4) {
          p(ctx, cx - midHalf + 2, y, pineHi, Math.max(1, Math.floor(midHalf * 0.35)), 1);
        }

        // Delicate needle notches along the lower edge for organic feathery look
        if (isNearBottom) {
          for (let nx = -baseHalf + 2; nx < baseHalf - 1; nx += 4) {
            p(ctx, cx + nx, y, pineDeep, 1, 1);
          }
          // Soft snow dust on alternating branch tips
          for (let sx = -baseHalf + 1; sx < baseHalf - 2; sx += 5) {
            p(ctx, cx + sx, y - 1, snow, 2, 1);
            p(ctx, cx + sx, y, snowShade, 2, 1);
          }
          p(ctx, cx - baseHalf, y - 1, snow, 2, 1);
          p(ctx, cx + baseHalf - 2, y - 1, snow, 2, 1);
        }
      }
    }
  };

  // 5 finely tapered conical tiers (bottom to top so upper tiers overlap cleanly)
  drawTier(59, 15, 16, 26); // Tier 5 (wide lush base)
  drawTier(47, 14, 12, 22); // Tier 4
  drawTier(35, 14, 8, 17);  // Tier 3
  drawTier(24, 13, 5, 13);  // Tier 2
  drawTier(14, 12, 1, 9);   // Tier 1 (delicate spire)

  // Curved golden tinsel garlands draped across each tier
  const drawGarland = (yStart: number, halfW: number, sag: number, color: string, hi: string) => {
    for (let x = -halfW; x <= halfW; x++) {
      const norm = x / Math.max(1, halfW);
      const gy = Math.round(yStart + (1 - norm * norm) * sag);
      p(ctx, cx + x, gy, color, 1, 1);
      if (Math.abs(x) % 3 === 0) {
        p(ctx, cx + x, gy, hi, 1, 1);
      }
    }
  };
  drawGarland(21, 7, 2, '#d97706', '#fef08a');
  drawGarland(31, 10, 3, '#d97706', '#fef08a');
  drawGarland(42, 14, 3, '#d97706', '#fef08a');
  drawGarland(53, 18, 4, '#d97706', '#fef08a');
  drawGarland(65, 22, 4, '#d97706', '#fef08a');

  // Delicate 2x2 glossy ornaments
  const ornaments: Array<[number, number, string]> = [
    [cx - 3, 20, '#ef4444'],
    [cx + 3, 21, '#fde047'],
    [cx - 7, 29, '#38bdf8'],
    [cx + 1, 28, '#ec4899'],
    [cx + 7, 30, '#ef4444'],
    [cx - 11, 40, '#fde047'],
    [cx - 4, 39, '#ef4444'],
    [cx + 4, 41, '#38bdf8'],
    [cx + 11, 40, '#fde047'],
    [cx - 14, 51, '#ec4899'],
    [cx - 6, 52, '#38bdf8'],
    [cx + 2, 50, '#ef4444'],
    [cx + 10, 52, '#fde047'],
    [cx + 15, 53, '#38bdf8'],
    [cx - 18, 64, '#ef4444'],
    [cx - 10, 66, '#fde047'],
    [cx - 2, 63, '#38bdf8'],
    [cx + 6, 65, '#ec4899'],
    [cx + 14, 64, '#ef4444'],
    [cx + 19, 67, '#fde047'],
  ];
  for (const [ox, oy, col] of ornaments) {
    p(ctx, ox, oy, col, 2, 2);
    p(ctx, ox, oy, '#ffffff', 1, 1);
  }

  // Tiny warm fairy lights scattered across the pine
  const lights: Array<[number, number]> = [
    [cx, 17],
    [cx - 4, 24],
    [cx + 5, 25],
    [cx - 9, 34],
    [cx + 8, 35],
    [cx - 1, 36],
    [cx - 13, 45],
    [cx - 2, 46],
    [cx + 9, 46],
    [cx - 16, 58],
    [cx - 7, 57],
    [cx + 5, 58],
    [cx + 14, 59],
    [cx - 20, 70],
    [cx - 6, 70],
    [cx + 9, 70],
    [cx + 20, 69],
  ];
  for (const [lx, ly] of lights) {
    p(ctx, lx, ly, '#fef9c3', 1, 1);
  }

  // Detailed golden Star of Bethlehem at the crown with soft glow
  p(ctx, cx - 1, 3, '#fde04766', 2, 11);
  p(ctx, cx - 5, 7, '#fde04766', 10, 3);
  p(ctx, cx - 1, 4, '#f59e0b', 2, 9);
  p(ctx, cx - 4, 7, '#f59e0b', 8, 2);
  p(ctx, cx - 2, 6, '#f59e0b', 4, 4);
  p(ctx, cx - 1, 5, '#fef08a', 2, 6);
  p(ctx, cx - 3, 7, '#fef08a', 6, 2);
  p(ctx, cx, 7, '#ffffff', 1, 1);

  // 4 cozy wrapped presents tucked delicately around the trunk
  // Gift 1 (far left - crimson & gold)
  p(ctx, 13, 76, '#3e2226', 9, 9);
  p(ctx, 14, 77, '#dc2626', 7, 7);
  p(ctx, 17, 77, '#fde047', 1, 7);
  p(ctx, 14, 80, '#fde047', 7, 1);
  p(ctx, 16, 75, '#fde047', 3, 1);

  // Gift 2 (inner left - royal blue & white)
  p(ctx, 21, 79, '#1e2136', 8, 7);
  p(ctx, 22, 80, '#2563eb', 6, 5);
  p(ctx, 24, 80, '#ffffff', 1, 5);
  p(ctx, 22, 82, '#ffffff', 6, 1);
  p(ctx, 23, 78, '#ffffff', 3, 1);

  // Gift 3 (inner right - emerald & red)
  p(ctx, 35, 79, '#1e2136', 8, 7);
  p(ctx, 36, 80, '#16a34a', 6, 5);
  p(ctx, 38, 80, '#ef4444', 1, 5);
  p(ctx, 36, 82, '#ef4444', 6, 1);
  p(ctx, 37, 78, '#ef4444', 3, 1);

  // Gift 4 (far right - purple & gold)
  p(ctx, 42, 76, '#2a1d24', 9, 9);
  p(ctx, 43, 77, '#9333ea', 7, 7);
  p(ctx, 46, 77, '#fde047', 1, 7);
  p(ctx, 43, 80, '#fde047', 7, 1);
  p(ctx, 45, 75, '#fde047', 3, 1);

  return c;
}

/** 22x28 Cozy Pixel-Art Snowman Sprite */
export function createSnowmanSprite(): HTMLCanvasElement {
  const [c, ctx] = createPixelCanvas(22, 28);
  const out = '#334155';
  const snow = '#f8fafc';
  const shade = '#cbd5e1';

  // Bottom snowball
  p(ctx, 4, 15, out, 14, 12);
  p(ctx, 5, 16, shade, 12, 10);
  p(ctx, 5, 16, snow, 10, 8);
  // Coal buttons
  p(ctx, 10, 18, '#0f172a', 2, 2);
  p(ctx, 10, 22, '#0f172a', 2, 2);

  // Stick arms
  p(ctx, 1, 16, '#6b3e2e', 3, 2);
  p(ctx, 18, 16, '#6b3e2e', 3, 2);

  // Head snowball
  p(ctx, 6, 7, out, 10, 9);
  p(ctx, 7, 8, shade, 8, 7);
  p(ctx, 7, 8, snow, 7, 6);
  // Eyes & carrot nose
  p(ctx, 9, 10, '#0f172a', 1, 2);
  p(ctx, 13, 10, '#0f172a', 1, 2);
  p(ctx, 11, 11, '#f97316', 4, 2);

  // Red scarf
  p(ctx, 6, 15, '#dc2626', 10, 2);
  p(ctx, 13, 17, '#b91c1c', 2, 4);

  // Top hat with red band
  p(ctx, 5, 6, '#0f172a', 12, 2);
  p(ctx, 7, 1, '#0f172a', 8, 5);
  p(ctx, 7, 5, '#dc2626', 8, 1);

  return c;
}
