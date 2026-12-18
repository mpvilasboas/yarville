import {
  FURNITURE_CATALOG,
  TILE_SIZE,
  WALL_HEIGHT_TILES,
  getRotatedSize,
} from '../data/catalog';
import type {
  AvatarAppearance,
  EmoteType,
  FloorStyleId,
  FurnitureDefinition,
  Rotation,
  WallStyleId,
} from '../types/game';

/**
 * Optional external sprite overrides placed in `public/assets/`.
 * If you drop a PNG pack (e.g. LimeZu Modern Interiors 16x16) into `public/assets/`,
 * register its path here to override the procedural pixel art automatically.
 */
export const EXTERNAL_ASSET_OVERRIDES: Record<string, string> = {
  // Example:
  // 'furniture_sofa_cozy_r0': '/assets/furniture/sofa_cozy_down.png',
};

const thumbnailCache: Record<string, string> = {};
const canvasCache: Record<string, HTMLCanvasElement> = {};

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [canvas, ctx];
}

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

function shadeColor(hex: string, percent: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, Math.max(0, ((num >> 16) & 0xff) + Math.round(2.55 * percent)));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + Math.round(2.55 * percent)));
  const b = Math.min(255, Math.max(0, (num & 0xff) + Math.round(2.55 * percent)));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

const OUTLINE = '#1e1628';

export class AssetRegistry {
  static getFurnitureTextureKey(itemId: string, rotation: Rotation): string {
    return `furniture_${itemId}_r${rotation}`;
  }

  static getThumbnail(itemId: string, rotation: Rotation = 0): string {
    const key = this.getFurnitureTextureKey(itemId, rotation);
    if (thumbnailCache[key]) return thumbnailCache[key];
    const item = FURNITURE_CATALOG.find((i) => i.id === itemId);
    if (!item) return '';
    const canvas = this.drawFurnitureCanvas(item, rotation);
    const url = canvas.toDataURL();
    thumbnailCache[key] = url;
    return url;
  }

  static drawFloorCanvas(style: FloorStyleId): HTMLCanvasElement {
    const [canvas, ctx] = createCanvas(TILE_SIZE, TILE_SIZE);
    if (style === 'madeira_clara' || style === 'madeira_escura') {
      const base = style === 'madeira_clara' ? '#d9a066' : '#7a4b31';
      const dark = style === 'madeira_clara' ? '#b87f47' : '#54311e';
      const light = style === 'madeira_clara' ? '#e8b982' : '#945d3f';
      px(ctx, 0, 0, 16, 16, base);
      // Horizontal plank seams
      px(ctx, 0, 0, 16, 1, dark);
      px(ctx, 0, 8, 16, 1, dark);
      // Vertical plank joints
      px(ctx, 7, 1, 1, 7, dark);
      px(ctx, 15, 9, 1, 7, dark);
      // Highlights & grain
      px(ctx, 1, 1, 6, 1, light);
      px(ctx, 8, 1, 8, 1, light);
      px(ctx, 0, 9, 15, 1, light);
      px(ctx, 3, 4, 2, 1, dark);
      px(ctx, 11, 12, 3, 1, dark);
    } else if (style === 'xadrez_retro') {
      const c1 = '#efe6d5';
      const c2 = '#3a3347';
      px(ctx, 0, 0, 8, 8, c1);
      px(ctx, 8, 0, 8, 8, c2);
      px(ctx, 0, 8, 8, 8, c2);
      px(ctx, 8, 8, 8, 8, c1);
      // Subtle tile bevel
      px(ctx, 0, 0, 8, 1, '#fffaf0');
      px(ctx, 8, 8, 8, 1, '#fffaf0');
      px(ctx, 8, 0, 8, 1, '#4f4661');
      px(ctx, 0, 8, 8, 1, '#4f4661');
    } else {
      // marmore
      px(ctx, 0, 0, 16, 16, '#e8edf2');
      px(ctx, 0, 0, 16, 1, '#f7fafc');
      px(ctx, 0, 0, 1, 16, '#f7fafc');
      px(ctx, 0, 15, 16, 1, '#c2ccd6');
      px(ctx, 15, 0, 1, 16, '#c2ccd6');
      // Marble veins
      px(ctx, 3, 4, 4, 1, '#cfd9e3');
      px(ctx, 6, 5, 3, 1, '#cfd9e3');
      px(ctx, 10, 11, 3, 1, '#cfd9e3');
    }
    return canvas;
  }

  static drawWallCanvas(style: WallStyleId): HTMLCanvasElement {
    const h = TILE_SIZE * WALL_HEIGHT_TILES; // 48px
    const [canvas, ctx] = createCanvas(TILE_SIZE, h);

    // Top wall cap (0..7)
    px(ctx, 0, 0, 16, 6, '#3b2b42');
    px(ctx, 0, 6, 16, 2, '#241929');

    if (style === 'tijolinho') {
      px(ctx, 0, 8, 16, 30, '#a85139');
      // Mortar lines
      for (let y = 11; y < 38; y += 5) {
        px(ctx, 0, y, 16, 1, '#d4bba7');
        const offset = (y % 10 === 1) ? 4 : 12;
        px(ctx, offset, y - 4, 1, 4, '#d4bba7');
      }
      // Brick highlights
      px(ctx, 1, 9, 4, 1, '#c7694f');
      px(ctx, 9, 14, 5, 1, '#c7694f');
    } else {
      const colors: Record<Exclude<WallStyleId, 'tijolinho'>, [string, string]> = {
        creme: ['#f3e5c8', '#e3d0ab'],
        azul_pastel: ['#b8d8eb', '#a1c8e0'],
        verde_salvia: ['#b7d1b0', '#9ec096'],
      };
      const [main, stripe] = colors[style];
      px(ctx, 0, 8, 16, 30, main);
      // Subtle vertical wallpaper stripes
      px(ctx, 3, 8, 2, 30, stripe);
      px(ctx, 11, 8, 2, 30, stripe);
    }

    // Wooden wainscoting / baseboard (38..47)
    px(ctx, 0, 38, 16, 2, '#9c6844');
    px(ctx, 0, 40, 16, 6, '#75492d');
    px(ctx, 0, 46, 16, 2, '#472a18');
    px(ctx, 7, 40, 2, 6, '#5c3720');

    return canvas;
  }

  static drawWindowCanvas(): HTMLCanvasElement {
    const [canvas, ctx] = createCanvas(32, 32);
    // Outer wooden frame
    px(ctx, 2, 2, 28, 26, OUTLINE);
    px(ctx, 3, 3, 26, 24, '#8c5a3c');
    px(ctx, 4, 4, 24, 22, '#694028');
    // Glass panes (cozy sky blue + clouds)
    px(ctx, 5, 5, 10, 9, '#8fd3ff');
    px(ctx, 17, 5, 10, 9, '#8fd3ff');
    px(ctx, 5, 16, 10, 8, '#75bde8');
    px(ctx, 17, 16, 10, 8, '#75bde8');
    // Sunbeam / glass shine
    px(ctx, 6, 6, 3, 3, '#dff4ff');
    px(ctx, 18, 6, 3, 3, '#dff4ff');
    px(ctx, 9, 8, 2, 5, '#b8e6ff');
    px(ctx, 21, 8, 2, 5, '#b8e6ff');
    // Sill
    px(ctx, 1, 26, 30, 4, OUTLINE);
    px(ctx, 2, 27, 28, 2, '#b07852');
    return canvas;
  }

  static drawEmoteCanvas(emote: EmoteType): HTMLCanvasElement {
    const [canvas, ctx] = createCanvas(16, 16);
    if (emote === 'heart') {
      const c = '#e84a5f';
      const h = '#ff8a98';
      px(ctx, 3, 4, 4, 4, c);
      px(ctx, 9, 4, 4, 4, c);
      px(ctx, 2, 5, 12, 4, c);
      px(ctx, 3, 9, 10, 2, c);
      px(ctx, 5, 11, 6, 2, c);
      px(ctx, 7, 13, 2, 1, c);
      px(ctx, 4, 5, 2, 2, h);
    } else if (emote === 'music') {
      const c = '#63c5da';
      px(ctx, 6, 3, 7, 2, c);
      px(ctx, 6, 3, 2, 9, c);
      px(ctx, 11, 3, 2, 8, c);
      px(ctx, 3, 10, 4, 3, c);
      px(ctx, 9, 9, 4, 3, c);
    } else if (emote === 'coffee') {
      px(ctx, 4, 6, 8, 7, '#f5efe6');
      px(ctx, 12, 7, 2, 4, '#f5efe6');
      px(ctx, 5, 6, 6, 2, '#6f4e37');
      px(ctx, 3, 13, 10, 1, '#d4c4b0');
      // Steam
      px(ctx, 6, 3, 1, 2, '#ffffff');
      px(ctx, 9, 2, 1, 3, '#ffffff');
    } else {
      // wave hand
      px(ctx, 5, 5, 6, 7, '#f4c29f');
      px(ctx, 5, 3, 1, 3, '#f4c29f');
      px(ctx, 7, 2, 1, 4, '#f4c29f');
      px(ctx, 9, 3, 1, 3, '#f4c29f');
      px(ctx, 11, 6, 2, 3, '#f4c29f');
      px(ctx, 3, 4, 1, 2, '#ffe066');
      px(ctx, 13, 4, 1, 2, '#ffe066');
    }
    return canvas;
  }

  static drawFurnitureCanvas(
    item: FurnitureDefinition,
    rotation: Rotation
  ): HTMLCanvasElement {
    const { width, height } = getRotatedSize(item, rotation);
    const visualTilesH = Math.max(height, item.visualHeightTiles ?? height);
    const w = width * TILE_SIZE;
    const h = Math.ceil(visualTilesH * TILE_SIZE);
    const [canvas, ctx] = createCanvas(w, h);
    const footTop = h - height * TILE_SIZE;

    // Soft floor shadow for solid items
    if (item.layer === 'solid') {
      ctx.fillStyle = 'rgba(18, 12, 28, 0.25)';
      ctx.fillRect(1, h - 4, w - 2, 4);
    }

    switch (item.id) {
      case 'sofa_cozy':
        this.drawSofa(ctx, w, h, footTop, rotation);
        break;
      case 'cadeira_madeira':
        this.drawChair(ctx, w, h, rotation);
        break;
      case 'poltrona_puff':
        this.drawPuff(ctx, w, h);
        break;
      case 'mesa_madeira':
        this.drawTable(ctx, w, h, false);
        break;
      case 'mesinha_centro':
        this.drawTable(ctx, w, h, true);
        break;
      case 'estante_livros':
        this.drawBookshelf(ctx, w, h, rotation);
        break;
      case 'planta_vaso':
        this.drawPlant(ctx, w, h);
        break;
      case 'cacto_fofo':
        this.drawCactus(ctx, w, h);
        break;
      case 'tapete_cozy':
        this.drawPersaRug(ctx, w, h);
        break;
      case 'tapete_redondo':
        this.drawPastelRug(ctx, w, h);
        break;
      case 'abajur_chao':
        this.drawFloorLamp(ctx, w, h);
        break;
      case 'vela_suporte':
        this.drawCandelabra(ctx, w, h);
        break;
      case 'lareira_aconchegante':
        this.drawFireplace(ctx, w, h);
        break;
      case 'tv_retro':
        this.drawRetroTV(ctx, w, h, rotation);
        break;
      case 'pc_setup':
        this.drawPCSetup(ctx, w, h, rotation);
        break;
      case 'vitrola_vinil':
        this.drawTurntable(ctx, w, h);
        break;
      default:
        px(ctx, 1, 1, w - 2, h - 2, '#9b5de5');
    }

    return canvas;
  }

  private static drawSofa(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    _footTop: number,
    rot: Rotation
  ) {
    const main = '#c95b6b';
    const dark = '#8f3644';
    const light = '#eb8492';
    const cushion = '#f2c1a2';

    if (rot === 0) {
      // Facing down
      px(ctx, 1, 2, w - 2, h - 4, OUTLINE);
      px(ctx, 2, 3, w - 4, 8, dark);
      px(ctx, 2, 3, w - 4, 3, main);
      // Seat cushions
      px(ctx, 5, 10, w - 10, h - 13, main);
      px(ctx, 6, 11, (w - 14) / 2, h - 15, light);
      px(ctx, w / 2 + 1, 11, (w - 14) / 2, h - 15, light);
      // Armrests
      px(ctx, 2, 8, 3, h - 11, main);
      px(ctx, w - 5, 8, 3, h - 11, main);
      // Throw pillow
      px(ctx, 6, 8, 4, 4, cushion);
    } else if (rot === 2) {
      // Facing up (backrest in front)
      px(ctx, 1, 2, w - 2, h - 4, OUTLINE);
      px(ctx, 2, 3, w - 4, h - 8, main);
      px(ctx, 2, 8, w - 4, h - 11, dark);
      px(ctx, 3, 9, w - 6, 2, light);
    } else {
      // Vertical (left/right)
      px(ctx, 1, 2, w - 2, h - 4, OUTLINE);
      px(ctx, 2, 3, w - 4, h - 6, main);
      const backX = rot === 1 ? 2 : w - 6;
      px(ctx, backX, 3, 4, h - 6, dark);
      px(ctx, rot === 1 ? 6 : 2, 6, w - 8, h - 12, light);
      px(ctx, rot === 1 ? 6 : 4, 7, 4, 4, cushion);
    }
  }

  private static drawChair(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    rot: Rotation
  ) {
    const wood = '#b57445';
    const dark = '#784725';
    const seat = '#e09f3e';
    px(ctx, 3, 2, w - 6, h - 4, OUTLINE);
    px(ctx, 4, 3, w - 8, h - 7, wood);
    if (rot === 0) {
      px(ctx, 4, 3, w - 8, 6, dark);
      px(ctx, 4, 9, w - 8, 6, seat);
    } else if (rot === 2) {
      px(ctx, 4, 3, w - 8, 5, seat);
      px(ctx, 4, 8, w - 8, 8, wood);
    } else {
      const bx = rot === 1 ? 4 : w - 7;
      px(ctx, bx, 3, 3, h - 8, dark);
      px(ctx, rot === 1 ? 7 : 4, 8, 5, 7, seat);
    }
    // Legs
    px(ctx, 4, h - 5, 2, 3, dark);
    px(ctx, w - 6, h - 5, 2, 3, dark);
  }

  private static drawPuff(ctx: CanvasRenderingContext2D, w: number, h: number) {
    px(ctx, 2, 4, w - 4, h - 6, OUTLINE);
    px(ctx, 3, 5, w - 6, h - 8, '#7b68ee');
    px(ctx, 4, 6, w - 8, h - 11, '#9d8df7');
    px(ctx, 6, 8, 4, 2, '#c3b8ff');
  }

  private static drawTable(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    withCoffee: boolean
  ) {
    const top = '#cf8c51';
    const topHi = '#e8aa6f';
    const edge = '#8f552b';
    px(ctx, 1, 3, w - 2, h - 6, OUTLINE);
    px(ctx, 2, 4, w - 4, h - 11, top);
    px(ctx, 3, 5, w - 6, 3, topHi);
    px(ctx, 2, h - 9, w - 4, 3, edge);
    // Legs
    px(ctx, 3, h - 6, 3, 4, edge);
    px(ctx, w - 6, h - 6, 3, 4, edge);
    if (withCoffee) {
      // Tiny mug on table
      px(ctx, Math.floor(w / 2) - 2, 6, 4, 4, '#ffffff');
      px(ctx, Math.floor(w / 2) - 1, 7, 2, 1, '#6f4e37');
    }
  }

  private static drawBookshelf(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    rot: Rotation
  ) {
    const wood = '#8c5230';
    const inner = '#4f2c19';
    px(ctx, 1, 1, w - 2, h - 3, OUTLINE);
    px(ctx, 2, 2, w - 4, h - 5, wood);
    if (rot !== 2) {
      px(ctx, 4, 4, w - 8, h - 10, inner);
      // Shelves
      const midY = Math.floor(h / 2);
      px(ctx, 3, midY, w - 6, 2, wood);
      // Colorful books
      const bookColors = ['#e63946', '#457b9d', '#f4a261', '#2a9d8f', '#e9c46a'];
      for (let x = 5; x < w - 7; x += 3) {
        px(ctx, x, 5, 2, midY - 6, bookColors[x % bookColors.length]);
        px(ctx, x, midY + 3, 2, h - midY - 10, bookColors[(x + 2) % bookColors.length]);
      }
    }
  }

  private static drawPlant(ctx: CanvasRenderingContext2D, w: number, h: number) {
    // Terracotta pot
    px(ctx, 4, h - 9, w - 8, 7, OUTLINE);
    px(ctx, 5, h - 8, w - 10, 5, '#c96846');
    px(ctx, 4, h - 9, w - 8, 2, '#e07e5a');
    // Lush green leaves
    px(ctx, 3, 4, 10, 10, '#2d7a47');
    px(ctx, 2, 6, 5, 5, '#46a35e');
    px(ctx, 9, 5, 5, 6, '#57c272');
    px(ctx, 6, 2, 4, 6, '#57c272');
  }

  private static drawCactus(ctx: CanvasRenderingContext2D, w: number, h: number) {
    // Pot
    px(ctx, 5, h - 7, w - 10, 5, '#d97a54');
    // Cactus body
    px(ctx, 6, 5, 4, h - 12, '#3d9956');
    px(ctx, 4, 7, 2, 4, '#3d9956');
    px(ctx, 10, 8, 2, 4, '#3d9956');
    // Pink flower
    px(ctx, 7, 3, 2, 2, '#ff6b9d');
  }

  private static drawPersaRug(ctx: CanvasRenderingContext2D, w: number, h: number) {
    px(ctx, 1, 1, w - 2, h - 2, '#8c2f39');
    px(ctx, 3, 3, w - 6, h - 6, '#e29578');
    px(ctx, 5, 5, w - 10, h - 10, '#b23a48');
    px(ctx, 7, 7, w - 14, h - 14, '#f3d5b5');
    // Fringe
    for (let y = 2; y < h - 2; y += 3) {
      px(ctx, 0, y, 1, 2, '#f5ebe0');
      px(ctx, w - 1, y, 1, 2, '#f5ebe0');
    }
  }

  private static drawPastelRug(ctx: CanvasRenderingContext2D, w: number, h: number) {
    px(ctx, 2, 2, w - 4, h - 4, '#b8c0ff');
    px(ctx, 4, 4, w - 8, h - 8, '#ffd6ff');
    px(ctx, 7, 7, w - 14, h - 14, '#fff1fa');
  }

  private static drawFloorLamp(ctx: CanvasRenderingContext2D, w: number, h: number) {
    // Base & pole
    px(ctx, Math.floor(w / 2) - 3, h - 4, 6, 3, '#4a3f55');
    px(ctx, Math.floor(w / 2) - 1, 10, 2, h - 13, '#6b5b7b');
    // Warm lampshade
    px(ctx, 3, 2, w - 6, 9, OUTLINE);
    px(ctx, 4, 3, w - 8, 7, '#ffdf73');
    px(ctx, 5, 4, w - 10, 3, '#fff3b0');
  }

  private static drawCandelabra(ctx: CanvasRenderingContext2D, _w: number, h: number) {
    px(ctx, 5, h - 4, 6, 3, '#3c3645');
    px(ctx, 7, 8, 2, h - 11, '#5a5266');
    px(ctx, 4, 9, 8, 2, '#5a5266');
    // Candles + flames
    px(ctx, 4, 5, 2, 4, '#f5efe6');
    px(ctx, 7, 4, 2, 5, '#f5efe6');
    px(ctx, 10, 5, 2, 4, '#f5efe6');
    px(ctx, 4, 3, 2, 2, '#ff9f1c');
    px(ctx, 7, 2, 2, 2, '#ffbf69');
    px(ctx, 10, 3, 2, 2, '#ff9f1c');
  }

  private static drawRetroTV(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    rot: Rotation
  ) {
    // Stand
    px(ctx, 2, h - 10, w - 4, 8, '#6e472b');
    // TV Box
    px(ctx, 3, 3, w - 6, h - 12, OUTLINE);
    px(ctx, 4, 4, w - 8, h - 14, '#4f4659');
    if (rot !== 2) {
      px(ctx, 6, 6, w - 15, h - 18, '#63c5da');
      px(ctx, 7, 7, 3, 2, '#b8f2ff');
      // Knobs
      px(ctx, w - 8, 7, 2, 2, '#e09f3e');
      px(ctx, w - 8, 10, 2, 2, '#e09f3e');
    }
    // Antenna
    px(ctx, Math.floor(w / 2) - 3, 1, 2, 2, '#b8b8c7');
    px(ctx, Math.floor(w / 2) + 2, 1, 2, 2, '#b8b8c7');
  }

  private static drawPCSetup(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    rot: Rotation
  ) {
    // Desk
    px(ctx, 1, 10, w - 2, h - 12, '#5e463b');
    px(ctx, 2, 11, w - 4, 6, '#876657');
    // Monitor
    px(ctx, Math.floor(w / 2) - 6, 2, 12, 9, '#23202b');
    if (rot !== 2) {
      px(ctx, Math.floor(w / 2) - 5, 3, 10, 7, '#5ce1e6');
      px(ctx, Math.floor(w / 2) - 4, 4, 4, 2, '#ffffff');
    }
    // Keyboard
    px(ctx, Math.floor(w / 2) - 5, 13, 10, 3, '#d4d4e0');
  }

  static getCachedSprite(
    key: string,
    w: number,
    h: number,
    drawFn: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
  ): HTMLCanvasElement {
    if (canvasCache[key]) return canvasCache[key];
    const [canvas, ctx] = createCanvas(w, h);
    drawFn(ctx, w, h);
    canvasCache[key] = canvas;
    return canvas;
  }

  static getFurnitureCanvas(itemId: string, rotation: Rotation): HTMLCanvasElement | null {
    const key = this.getFurnitureTextureKey(itemId, rotation);
    if (canvasCache[key]) return canvasCache[key];
    const item = FURNITURE_CATALOG.find((i) => i.id === itemId);
    if (!item) return null;
    const canvas = this.drawFurnitureCanvas(item, rotation);
    canvasCache[key] = canvas;
    return canvas;
  }

  private static drawFireplace(ctx: CanvasRenderingContext2D, w: number, h: number) {
    // Stone body & wooden mantle
    px(ctx, 1, 2, w - 2, h - 3, OUTLINE);
    px(ctx, 2, 3, w - 4, h - 5, '#7c7687');
    px(ctx, 2, 6, w - 4, h - 8, '#655f70');
    px(ctx, 1, 3, w - 2, 3, '#8c5230'); // mantle
    // Hearth opening
    px(ctx, 7, h - 13, w - 14, 11, '#1e1628');
    // Fire flames
    px(ctx, 9, h - 7, w - 18, 4, '#ff6b1c');
    px(ctx, 11, h - 10, w - 22, 5, '#ffbf47');
  }

  private static drawTurntable(ctx: CanvasRenderingContext2D, w: number, h: number) {
    px(ctx, 2, 6, w - 4, h - 8, '#7a4b31');
    px(ctx, 3, 7, w - 6, 7, '#a86b49');
    // Vinyl record
    px(ctx, 4, 8, 6, 5, '#1e1628');
    px(ctx, 6, 10, 2, 1, '#e84a5f');
  }

  /**
   * Draws a 48x96 spritesheet (3 cols x 4 rows of 16x24):
   * Row 0: Down (idle, walk1, walk2)
   * Row 1: Up
   * Row 2: Left
   * Row 3: Right
   */
  static drawAvatarSpriteSheet(avatar: AvatarAppearance): HTMLCanvasElement {
    const [canvas, ctx] = createCanvas(48, 96);
    const dirs: Array<'down' | 'up' | 'left' | 'right'> = [
      'down',
      'up',
      'left',
      'right',
    ];

    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 3; col++) {
        const ox = col * 16;
        const oy = row * 24;
        const bob = col === 0 ? 0 : -1;
        const legOffset = col === 1 ? -1 : col === 2 ? 1 : 0;
        this.drawAvatarFrame(ctx, ox, oy + bob, dirs[row], legOffset, avatar);
      }
    }

    return canvas;
  }

  private static drawAvatarFrame(
    ctx: CanvasRenderingContext2D,
    ox: number,
    oy: number,
    dir: 'down' | 'up' | 'left' | 'right',
    legOffset: number,
    avatar: AvatarAppearance
  ) {
    const skin = avatar.skinColor;
    const skinShadow = shadeColor(skin, -15);
    const shirt = avatar.shirtColor;
    const bodyColor = avatar.coat !== 'none' ? avatar.coatColor : shirt;
    const bodyShadow = shadeColor(bodyColor, -18);
    const pants = avatar.pantsColor;
    const shoes = avatar.shoesColor || '#2d2233';
    const hair = avatar.hairColor;
    const hairHi = shadeColor(hair, 14);

    // Shadow on ground
    ctx.fillStyle = 'rgba(18, 12, 28, 0.3)';
    ctx.fillRect(ox + 4, oy + 21, 8, 2);

    // Legs / Shoes
    if (dir === 'left' || dir === 'right') {
      px(ctx, ox + 6 + legOffset, oy + 17, 3, 4, pants);
      px(ctx, ox + 6 - legOffset, oy + 17, 3, 4, shadeColor(pants, -15));
      px(ctx, ox + 6 + legOffset, oy + 20, 3, 2, shoes);
    } else {
      px(ctx, ox + 5, oy + 17 + (legOffset > 0 ? -1 : 0), 3, 4, pants);
      px(ctx, ox + 8, oy + 17 + (legOffset < 0 ? -1 : 0), 3, 4, pants);
      px(ctx, ox + 5, oy + 20, 3, 2, shoes);
      px(ctx, ox + 8, oy + 20, 3, 2, shoes);
    }

    // Torso / Shirt + Coat layer
    px(ctx, ox + 4, oy + 11, 8, 7, OUTLINE);
    px(ctx, ox + 5, oy + 12, 6, 5, bodyColor);
    px(ctx, ox + 5, oy + 15, 6, 2, bodyShadow);
    if (avatar.coat !== 'none' && dir === 'down') {
      px(ctx, ox + 7, oy + 12, 2, 4, shirt);
      if (avatar.coat === 'sobretudo') {
        px(ctx, ox + 4, oy + 17, 8, 2, bodyShadow);
      }
    }

    // Arms
    if (dir === 'down' || dir === 'up') {
      px(ctx, ox + 3, oy + 12, 2, 4, bodyColor);
      px(ctx, ox + 11, oy + 12, 2, 4, bodyColor);
      px(ctx, ox + 3, oy + 16, 2, 1, skin);
      px(ctx, ox + 11, oy + 16, 2, 1, skin);
    } else {
      px(ctx, ox + 7, oy + 13, 3, 4, bodyShadow);
      px(ctx, ox + 7, oy + 16, 2, 2, skin);
    }

    // Head
    px(ctx, ox + 3, oy + 3, 10, 9, OUTLINE);
    px(ctx, ox + 4, oy + 4, 8, 7, skin);
    px(ctx, ox + 4, oy + 10, 8, 1, skinShadow);

    // Face (eyes + glasses)
    if (dir === 'down') {
      px(ctx, ox + 5, oy + 7, 2, 2, '#1e1628');
      px(ctx, ox + 9, oy + 7, 2, 2, '#1e1628');
      px(ctx, ox + 5, oy + 7, 1, 1, '#ffffff');
      px(ctx, ox + 9, oy + 7, 1, 1, '#ffffff');
      if (avatar.glasses !== 'none') {
        const gCol = avatar.glasses === 'quadrado' ? '#1e1628' : '#7ad7f0';
        px(ctx, ox + 4, oy + 7, 3, 2, gCol);
        px(ctx, ox + 9, oy + 7, 3, 2, gCol);
        px(ctx, ox + 7, oy + 7, 2, 1, '#1e1628');
      }
    } else if (dir === 'left') {
      px(ctx, ox + 5, oy + 7, 2, 2, '#1e1628');
      px(ctx, ox + 5, oy + 7, 1, 1, '#ffffff');
    } else if (dir === 'right') {
      px(ctx, ox + 9, oy + 7, 2, 2, '#1e1628');
      px(ctx, ox + 10, oy + 7, 1, 1, '#ffffff');
    }

    // Hair Styles
    if (dir === 'up') {
      px(ctx, ox + 4, oy + 3, 8, 8, hair);
      px(ctx, ox + 5, oy + 4, 6, 2, hairHi);
    } else {
      px(ctx, ox + 4, oy + 2, 8, 3, hair);
      px(ctx, ox + 5, oy + 3, 5, 1, hairHi);
      if (avatar.hairStyle === 'franja') {
        px(ctx, ox + 4, oy + 4, 8, 2, hair);
      } else if (avatar.hairStyle === 'longo') {
        px(ctx, ox + 3, oy + 4, 2, 7, hair);
        px(ctx, ox + 11, oy + 4, 2, 7, hair);
      } else if (avatar.hairStyle === 'moicano') {
        px(ctx, ox + 6, oy + 0, 4, 4, hair);
        px(ctx, ox + 7, oy + 1, 2, 2, hairHi);
      } else if (avatar.hairStyle === 'coque') {
        px(ctx, ox + 6, oy + 0, 4, 3, hair);
      }
    }

    // Hat layer
    if (avatar.hat === 'bone') {
      px(ctx, ox + 3, oy + 1, 10, 3, avatar.hatColor);
      if (dir === 'down') px(ctx, ox + 4, oy + 3, 8, 1, shadeColor(avatar.hatColor, -20));
    } else if (avatar.hat === 'gorro') {
      px(ctx, ox + 3, oy + 1, 10, 3, avatar.hatColor);
      px(ctx, ox + 7, oy + 0, 2, 1, '#ffffff');
    } else if (avatar.hat === 'natal') {
      // Santa hat: fluffy white brim, red conical crown, drooping tip & white pom-pom
      px(ctx, ox + 3, oy + 3, 10, 2, '#f8fafc');
      px(ctx, ox + 4, oy + 1, 8, 2, '#dc2626');
      px(ctx, ox + 5, oy + 0, 5, 1, '#ef4444');
      px(ctx, ox + 10, oy + 1, 2, 2, '#dc2626');
      px(ctx, ox + 11, oy + 3, 2, 2, '#ffffff');
    }
  }
}
