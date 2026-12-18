import { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import type { Language } from '../i18n/translations';
import { createChickenSprite, createNestSprite } from '../phaser/PixelArtAtlas';
import { audioService } from '../services/audioService';

interface FarmMinigameModalProps {
  lang: Language;
  mode: 'milk' | 'egg';
  onComplete: () => void;
  onClose: () => void;
}

const CANVAS_W = 460;
const CANVAS_H = 380;
const GREEN_DOT_X = 328;
const GREEN_DOT_Y = 326;
const EGGS_TARGET = 6;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

export function FarmMinigameModal({ lang, mode, onComplete, onClose }: FarmMinigameModalProps) {
  const isPt = lang === 'pt-BR';
  const [milkSqueezes, setMilkSqueezes] = useState(0);
  const [eggStep, setEggStep] = useState<'confirm' | 'play'>('confirm');
  const [eggsCaught, setEggsCaught] = useState(0);
  const [eggStatus, setEggStatus] = useState<'rolling' | 'miss' | 'caught'>('rolling');
  const [finished, setFinished] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<{
    t: number;
    eggX: number;
    eggY: number;
    eggRot: number;
    onFinalRail: boolean;
    chickenIdx: number;
    caughtCount: number;
    status: 'rolling' | 'miss' | 'pause';
    pauseTimer: number;
    lastPlankIdx: number;
    particles: Particle[];
    floats: FloatingText[];
  }>({
    t: 0,
    eggX: 112,
    eggY: 64,
    eggRot: 0,
    onFinalRail: false,
    chickenIdx: 0,
    caughtCount: 0,
    status: 'rolling',
    pauseTimer: 0,
    lastPlankIdx: -1,
    particles: [],
    floats: [],
  });

  const MILK_TARGET = 4;

  const handleMilkSqueeze = useCallback(() => {
    if (finished || mode !== 'milk') return;
    audioService.playMilkSound();
    setMilkSqueezes((prev) => {
      const next = Math.min(MILK_TARGET, prev + 1);
      if (next >= MILK_TARGET) {
        setFinished(true);
        window.setTimeout(() => {
          onComplete();
        }, 260);
      }
      return next;
    });
  }, [finished, mode, onComplete]);

  const spawnBurst = (x: number, y: number, colors: string[], count: number) => {
    const g = gameRef.current;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 25 + Math.random() * 55;
      g.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
        color: colors[i % colors.length],
        size: 3 + Math.floor(Math.random() * 3),
      });
    }
  };

  const handleCatchEggAttempt = useCallback(() => {
    if (finished || mode !== 'egg' || eggStep !== 'play') return;
    const g = gameRef.current;
    if (g.status !== 'rolling') return;

    if (g.onFinalRail && Math.abs(g.eggX - GREEN_DOT_X) <= 38) {
      audioService.playEggSound();
      const nextCaught = g.caughtCount + 1;
      g.caughtCount = nextCaught;
      setEggsCaught(nextCaught);
      setEggStatus('caught');
      spawnBurst(GREEN_DOT_X, GREEN_DOT_Y - 6, ['#fae078', '#4ade80', '#ffffff', '#f59e0b'], 14);
      g.floats.push({
        x: GREEN_DOT_X,
        y: GREEN_DOT_Y - 24,
        text: `+1 (${nextCaught}/${EGGS_TARGET})`,
        color: '#15803d',
        life: 0.9,
      });

      if (nextCaught >= EGGS_TARGET) {
        g.status = 'pause';
        g.pauseTimer = 99;
        setFinished(true);
        window.setTimeout(() => {
          onComplete();
        }, 420);
      } else {
        g.status = 'pause';
        g.pauseTimer = 0.35;
      }
    } else {
      g.status = 'miss';
      g.pauseTimer = 0.55;
      setEggStatus('miss');
      audioService.playKeyClickSound(true);
      spawnBurst(g.eggX, g.eggY, ['#d64545', '#fdfbf7', '#cf9359'], 8);
      g.floats.push({
        x: g.eggX,
        y: g.eggY - 14,
        text: 'Ops!',
        color: '#b91c1c',
        life: 0.65,
      });
    }
  }, [eggStep, finished, mode, onComplete]);

  useEffect(() => {
    if (eggStep === 'play' && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, [eggStep]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
        return;
      }
      const isSpace = e.code === 'Space' || e.key === ' ';
      if (mode === 'milk' && (isSpace || e.key === 'Enter')) {
        e.preventDefault();
        e.stopPropagation();
        handleMilkSqueeze();
        return;
      }
      if (mode === 'egg') {
        if (eggStep === 'confirm' && (e.key === 'Enter' || isSpace)) {
          e.preventDefault();
          e.stopPropagation();
          setEggStep('play');
          return;
        }
        if (eggStep === 'play' && isSpace) {
          e.preventDefault();
          e.stopPropagation();
          handleCatchEggAttempt();
        }
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [eggStep, handleCatchEggAttempt, handleMilkSqueeze, mode, onClose]);

  useEffect(() => {
    if (mode !== 'egg' || eggStep !== 'play') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const chickenR = createChickenSprite('right');
    const chickenL = createChickenSprite('left');
    const nestImg = createNestSprite(true);

    // 4 detailed wooden cascade ramps + final bottom chute
    const planks: Array<[number, number, number, number]> = [
      [78, 108, 355, 142],
      [372, 166, 95, 200],
      [78, 224, 355, 258],
      [372, 280, 128, 308],
    ];
    const RAIL_X1 = 96;
    const RAIL_X2 = 382;
    const RAIL_Y = 334;
    const CHICKEN_XS = [115, 230, 345];

    gameRef.current = {
      t: 0,
      eggX: CHICKEN_XS[0],
      eggY: 64,
      eggRot: 0,
      onFinalRail: false,
      chickenIdx: 0,
      caughtCount: 0,
      status: 'rolling',
      pauseTimer: 0,
      lastPlankIdx: -1,
      particles: [],
      floats: [],
    };
    setEggsCaught(0);
    setEggStatus('rolling');

    let rafId = 0;
    let last = performance.now();

    const computeEggPos = (t: number, startX: number) => {
      // 0..0.32: fall from chicken nest to plank 1
      if (t < 0.32) {
        const u = t / 0.32;
        const x = startX + (96 - startX) * u;
        const y = 62 + u * u * 38;
        return { x, y, onFinal: false, plankIdx: -1, dir: 1 };
      }
      const pTime = t - 0.32;
      const plankDur = 0.62;
      const plankIdx = Math.floor(pTime / plankDur);
      if (plankIdx < planks.length) {
        const u = (pTime % plankDur) / plankDur;
        const [x1, y1, x2, y2] = planks[plankIdx];
        const bounce = u < 0.2 ? Math.sin((u / 0.2) * Math.PI) * 5 : 0;
        const x = x1 + (x2 - x1) * u;
        const y = y1 + (y2 - y1) * u - 9 - bounce;
        return { x, y, onFinal: false, plankIdx, dir: x2 >= x1 ? 1 : -1 };
      }
      const rTime = pTime - planks.length * plankDur;
      // Friendly, readable speed along the final catch rail (1.38s)
      const u = Math.min(1.06, rTime / 1.38);
      const bounce = u < 0.14 ? Math.sin((u / 0.14) * Math.PI) * 4 : 0;
      const x = 128 + (RAIL_X2 - 128) * u;
      return { x, y: RAIL_Y - 9 - bounce, onFinal: true, plankIdx: 4, dir: 1 };
    };

    const drawWoodPlank = (x1: number, y1: number, x2: number, y2: number) => {
      // Vertical support brackets anchored to the barn posts
      ctx.fillStyle = '#4a281d';
      ctx.fillRect(x1 - 5, y1, 10, 26);
      ctx.fillRect(x2 - 5, y2, 10, 26);
      ctx.fillStyle = '#6b3e2e';
      ctx.fillRect(x1 - 3, y1 + 2, 6, 22);
      ctx.fillRect(x2 - 3, y2 + 2, 6, 22);

      // Lower shadow lip of the wooden track
      ctx.strokeStyle = '#3e2226';
      ctx.lineWidth = 20;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1 + 3);
      ctx.lineTo(x2, y2 + 3);
      ctx.stroke();

      // Main warm plank body
      ctx.strokeStyle = '#9a582b';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Back guard rail lip so it looks like a real U-channel track
      ctx.strokeStyle = '#cf9359';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x1, y1 - 4);
      ctx.lineTo(x2, y2 - 4);
      ctx.stroke();

      // Wood grain dashes along the plank
      ctx.strokeStyle = '#753f1e';
      ctx.lineWidth = 1.5;
      for (const frac of [0.22, 0.5, 0.78]) {
        const gx = x1 + (x2 - x1) * frac;
        const gy = y1 + (y2 - y1) * frac;
        ctx.beginPath();
        ctx.moveTo(gx - 10, gy + 1);
        ctx.lineTo(gx + 10, gy + 1);
        ctx.stroke();
      }

      // Golden straw cushion tuft at the drop-in side
      ctx.fillStyle = '#e8c766';
      ctx.fillRect(x1 - 10, y1 - 8, 16, 4);
      ctx.fillStyle = '#d4a843';
      ctx.fillRect(x1 - 8, y1 - 6, 12, 3);

      // Metal corner bolts
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(x1 - 2, y1 - 1, 4, 4);
      ctx.fillRect(x2 - 2, y2 - 1, 4, 4);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const g = gameRef.current;

      if (g.status === 'rolling') {
        g.t += dt;
        const startX = CHICKEN_XS[g.chickenIdx];
        const pos = computeEggPos(g.t, startX);
        if (pos.plankIdx !== g.lastPlankIdx && pos.plankIdx >= 0) {
          g.lastPlankIdx = pos.plankIdx;
          spawnBurst(pos.x, pos.y + 8, ['#f5eedc', '#e8c766', '#cf9359'], 5);
        }
        g.eggX = pos.x;
        g.eggY = pos.y;
        g.eggRot += dt * 7 * pos.dir;
        g.onFinalRail = pos.onFinal;
        if (pos.onFinal && pos.x >= RAIL_X2) {
          g.status = 'miss';
          g.pauseTimer = 0.55;
          setEggStatus('miss');
          audioService.playKeyClickSound(true);
          spawnBurst(g.eggX, g.eggY, ['#d64545', '#fdfbf7'], 8);
        }
      } else if (g.status === 'miss' || g.status === 'pause') {
        if (g.caughtCount < EGGS_TARGET) {
          g.pauseTimer -= dt;
          if (g.pauseTimer <= 0) {
            g.chickenIdx = (g.chickenIdx + 1) % CHICKEN_XS.length;
            g.t = 0;
            g.eggX = CHICKEN_XS[g.chickenIdx];
            g.eggY = 62;
            g.eggRot = 0;
            g.onFinalRail = false;
            g.lastPlankIdx = -1;
            g.status = 'rolling';
            setEggStatus('rolling');
          }
        }
      }

      // Update particles & floating text
      g.particles = g.particles.filter((pt) => {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 120 * dt;
        pt.life -= dt;
        return pt.life > 0;
      });
      g.floats = g.floats.filter((fl) => {
        fl.y -= 26 * dt;
        fl.life -= dt;
        return fl.life > 0;
      });

      // 1. Cozy Wooden Barn Interior Background
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#d9be94';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Horizontal barn wall boards with subtle shading
      for (let y = 0; y < CANVAS_H; y += 26) {
        ctx.fillStyle = y % 52 === 0 ? '#cfa976' : '#d9be94';
        ctx.fillRect(0, y, CANVAS_W, 24);
        ctx.fillStyle = '#b68952';
        ctx.fillRect(0, y + 24, CANVAS_W, 2);
      }

      // Vertical wooden support posts on left and right
      ctx.fillStyle = '#6b3e2e';
      ctx.fillRect(0, 0, 26, CANVAS_H);
      ctx.fillRect(CANVAS_W - 26, 0, 26, CANVAS_H);
      ctx.fillStyle = '#8c5339';
      ctx.fillRect(4, 0, 16, CANVAS_H);
      ctx.fillRect(CANVAS_W - 20, 0, 16, CANVAS_H);

      // Warm barn window light ray from top-left
      const sunGrad = ctx.createLinearGradient(40, 0, 320, 300);
      sunGrad.addColorStop(0, 'rgba(255, 244, 196, 0.28)');
      sunGrad.addColorStop(1, 'rgba(255, 244, 196, 0)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(26, 0, CANVAS_W - 52, CANVAS_H);

      // 2. Top Wooden Roost / Cocho with 3 Chickens in Nests
      ctx.fillStyle = '#3e2226';
      ctx.fillRect(52, 58, 356, 20);
      ctx.fillStyle = '#8c5339';
      ctx.fillRect(55, 61, 350, 14);
      ctx.fillStyle = '#cf9359';
      ctx.fillRect(55, 61, 350, 4);

      CHICKEN_XS.forEach((cx, idx) => {
        ctx.drawImage(nestImg, cx - 22, 42, 44, 24);
        const bob = g.status === 'rolling' && g.chickenIdx === idx && g.t < 0.22 ? -3 : Math.sin(now * 0.003 + idx) * 1.2;
        const cSpr = idx === 0 ? chickenR : chickenL;
        ctx.drawImage(cSpr, cx - 22, 16 + bob, 44, 44);
      });

      // 3. Wooden Cascade Ramps
      for (const [x1, y1, x2, y2] of planks) {
        drawWoodPlank(x1, y1, x2, y2);
      }

      // 4. Bottom Catch Rail with Wooden Ties & Woven Basket
      // Wooden ties/supports under the rail
      for (let tx = RAIL_X1 + 14; tx < RAIL_X2 - 10; tx += 34) {
        ctx.fillStyle = '#3e2226';
        ctx.fillRect(tx, RAIL_Y + 10, 10, 18);
        ctx.fillStyle = '#6b3e2e';
        ctx.fillRect(tx + 2, RAIL_Y + 11, 6, 15);
      }
      ctx.fillStyle = '#3e2226';
      ctx.fillRect(RAIL_X1, RAIL_Y - 4, RAIL_X2 - RAIL_X1, 18);
      ctx.fillStyle = '#8c5339';
      ctx.fillRect(RAIL_X1 + 2, RAIL_Y - 2, RAIL_X2 - RAIL_X1 - 4, 13);
      ctx.fillStyle = '#cf9359';
      ctx.fillRect(RAIL_X1 + 2, RAIL_Y - 2, RAIL_X2 - RAIL_X1 - 4, 4);
      // Metal track rivets
      ctx.fillStyle = '#cbd5e1';
      for (let rx = RAIL_X1 + 12; rx < RAIL_X2 - 10; rx += 46) {
        ctx.fillRect(rx, RAIL_Y + 4, 3, 3);
      }

      // Cozy woven egg basket at the right end of the rail
      const bx = RAIL_X2 + 18;
      const by = RAIL_Y - 12;
      ctx.fillStyle = '#3e2226';
      ctx.fillRect(bx - 22, by, 44, 30);
      ctx.fillStyle = '#ab6527';
      ctx.fillRect(bx - 19, by + 3, 38, 24);
      ctx.fillStyle = '#cf9359';
      ctx.fillRect(bx - 21, by + 2, 42, 6);
      // Draw caught eggs peeking out of the basket
      for (let i = 0; i < g.caughtCount; i++) {
        const ex = bx - 12 + (i % 3) * 11;
        const ey = by + (i >= 3 ? -3 : 2);
        ctx.fillStyle = '#fdfbf7';
        ctx.beginPath();
        ctx.ellipse(ex, ey, 5, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#3e2226';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // 5. Glowing Green Target Zone & Dot (Pontinho Verde)
      const pulse = 1 + Math.sin(now * 0.008) * 0.14;
      const inZone = g.status === 'rolling' && g.onFinalRail && Math.abs(g.eggX - GREEN_DOT_X) <= 38;
      // Visible green sweet-spot pad on the rail
      ctx.fillStyle = inZone ? 'rgba(74, 222, 128, 0.55)' : 'rgba(34, 197, 94, 0.28)';
      ctx.fillRect(GREEN_DOT_X - 34, RAIL_Y - 3, 68, 15);
      ctx.fillStyle = inZone ? 'rgba(34, 197, 94, 0.5)' : 'rgba(34, 197, 94, 0.24)';
      ctx.beginPath();
      ctx.arc(GREEN_DOT_X, GREEN_DOT_Y, 24 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#14532d';
      ctx.beginPath();
      ctx.arc(GREEN_DOT_X, GREEN_DOT_Y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = inZone ? '#86efac' : '#22c55e';
      ctx.beginPath();
      ctx.arc(GREEN_DOT_X, GREEN_DOT_Y, 8, 0, Math.PI * 2);
      ctx.fill();

      // 6. Rolling Shaded Egg with Soft Shadow
      if (g.status === 'rolling') {
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.beginPath();
        ctx.ellipse(g.eggX, g.eggY + 10, 8, 3, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(g.eggX, g.eggY);
        ctx.rotate(g.eggRot);
        ctx.fillStyle = '#3e2226';
        ctx.beginPath();
        ctx.ellipse(0, 0, 10, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f5eedc';
        ctx.beginPath();
        ctx.ellipse(0, 0, 8, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(-2, -3, 3, 4.5, -0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 7. Particles & Floating Text
      for (const pt of g.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
      }
      ctx.globalAlpha = 1;
      for (const fl of g.floats) {
        ctx.globalAlpha = Math.min(1, fl.life * 1.5);
        ctx.font = 'bold 16px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(fl.text, fl.x + 1, fl.y + 1);
        ctx.fillStyle = fl.color;
        ctx.fillText(fl.text, fl.x, fl.y);
      }
      ctx.globalAlpha = 1;

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [eggStep, mode]);

  const milkPct = Math.round((milkSqueezes / MILK_TARGET) * 100);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#1e2136]/65 p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="pixel-panel w-full max-w-lg max-h-[96dvh] p-2.5 sm:p-4 flex flex-col gap-2 sm:gap-3 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 border-b-2 border-[#cf9359] pb-1.5 sm:pb-2 shrink-0">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <span className="text-base sm:text-lg">{mode === 'milk' ? '🥛' : '🥚'}</span>
            <h2 className="font-pixel-title font-bold text-[10px] sm:text-xs text-[#3e2226] truncate">
              {mode === 'milk'
                ? isPt
                  ? 'Ordenha da Fazenda'
                  : 'Farm Milking'
                : isPt
                ? 'Coleta de Ovos'
                : 'Egg Collection'}
            </h2>
          </div>
          {mode === 'egg' && eggStep === 'play' && (
            <div className="bg-[#fae078] border-2 border-[#3e2226] px-2 py-0.5 text-[10px] sm:text-xs font-bold text-[#3e2226] shrink-0">
              {isPt ? `Ovos: ${eggsCaught}/${EGGS_TARGET}` : `Eggs: ${eggsCaught}/${EGGS_TARGET}`}
            </div>
          )}
          <button onClick={onClose} className="pixel-btn p-1 sm:p-1.5 cursor-pointer shrink-0">
            <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>

        {mode === 'milk' ? (
          <div className="flex flex-col items-center gap-3 py-2">
            <p className="font-pixel-body text-sm text-[#6b3e2e] text-center">
              {isPt
                ? 'Clique no botão (ou aperte Espaço) para encher o balde de leite fresco!'
                : 'Click the button (or press Space) to fill the bucket with fresh milk!'}
            </p>
            <div className="relative w-28 h-28 border-4 border-[#3e2226] bg-[#d8dee9] overflow-hidden flex items-end justify-center">
              <div
                className="w-full bg-[#fdfbf7] border-t-4 border-[#e5e9f0] transition-all duration-150"
                style={{ height: `${milkPct}%` }}
              />
              <span className="absolute inset-0 flex items-center justify-center font-pixel-title text-sm font-bold text-[#3e2226]">
                {milkPct}%
              </span>
            </div>
            <button
              type="button"
              onClick={handleMilkSqueeze}
              disabled={finished}
              className="pixel-btn px-5 py-2.5 text-xs font-bold cursor-pointer bg-[#fae078] flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {finished
                  ? isPt
                    ? 'Balde cheio!'
                    : 'Bucket full!'
                  : isPt
                  ? `Ordenhar (${milkSqueezes}/${MILK_TARGET})`
                  : `Milk Cow (${milkSqueezes}/${MILK_TARGET})`}
              </span>
            </button>
          </div>
        ) : eggStep === 'confirm' ? (
          <div className="flex flex-col items-center gap-4 py-3">
            <div className="text-4xl">🐔🥚</div>
            <p className="font-pixel-title text-xs text-[#3e2226] text-center leading-relaxed">
              {isPt
                ? 'Deseja colher os ovos da galinha?'
                : 'Would you like to collect the chicken eggs?'}
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  setEggStep('play');
                }}
                className="pixel-btn px-5 py-2 text-xs font-bold cursor-pointer bg-[#92c956]"
              >
                {isPt ? 'Sim' : 'Yes'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="pixel-btn px-5 py-2 text-xs font-bold cursor-pointer"
              >
                {isPt ? 'Não' : 'No'}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1.5 sm:gap-2.5 min-h-0 flex-1 overflow-hidden">
            <div className="w-full flex items-center justify-between gap-2 bg-[#cf9359]/25 border-2 border-[#6b3e2e] px-2.5 py-1 shrink-0">
              <span className="font-pixel-body text-[10px] sm:text-xs text-[#3e2226] leading-tight">
                {isPt
                  ? 'Toque / Espaço no pontinho verde!'
                  : 'Tap / Space on the green dot!'}
              </span>
              <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
                {Array.from({ length: EGGS_TARGET }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`w-4 h-4 sm:w-5 sm:h-5 border border-[#3e2226] flex items-center justify-center text-[10px] sm:text-xs ${
                      idx < eggsCaught ? 'bg-[#92c956]' : 'bg-[#f5eedc] opacity-50'
                    }`}
                  >
                    🥚
                  </span>
                ))}
              </div>
            </div>
            <div className="w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden">
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                onClick={handleCatchEggAttempt}
                className="max-w-full max-h-[54dvh] sm:max-h-[60dvh] h-auto w-auto border-2 border-[#3e2226] cursor-pointer touch-manipulation"
                style={{ imageRendering: 'pixelated', aspectRatio: `${CANVAS_W} / ${CANVAS_H}` }}
              />
            </div>
            <div className="w-full flex items-center justify-between gap-2 shrink-0">
              <span className="text-[10px] sm:text-xs font-bold text-[#6b3e2e] leading-tight">
                {finished
                  ? isPt
                    ? '🎉 Todos os 6 ovos colhidos!'
                    : '🎉 All 6 eggs collected!'
                  : eggStatus === 'caught'
                  ? isPt
                    ? `🥚 Pegou! Faltam ${EGGS_TARGET - eggsCaught}...`
                    : `🥚 Caught! ${EGGS_TARGET - eggsCaught} left...`
                  : eggStatus === 'miss'
                  ? isPt
                    ? 'Quase! Aperte no pontinho verde!'
                    : 'Almost! Aim for the green dot!'
                  : isPt
                  ? 'Fique de olho no pontinho verde...'
                  : 'Watch the green dot...'}
              </span>
              <button
                type="button"
                onClick={handleCatchEggAttempt}
                disabled={finished}
                className="pixel-btn px-3 sm:px-4 py-1.5 sm:py-2 text-[10px] sm:text-xs font-bold cursor-pointer bg-[#fae078] shrink-0 touch-manipulation"
              >
                {isPt ? 'Pegar Ovo!' : 'Catch Egg!'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
