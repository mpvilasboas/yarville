import { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import type { Language } from '../i18n/translations';
import { createChickenSprite } from '../phaser/PixelArtAtlas';
import { audioService } from '../services/audioService';

interface FarmMinigameModalProps {
  lang: Language;
  mode: 'milk' | 'egg';
  onComplete: () => void;
  onClose: () => void;
}

const CANVAS_W = 400;
const CANVAS_H = 340;
const GREEN_DOT_X = 290;
const GREEN_DOT_Y = 298;

export function FarmMinigameModal({ lang, mode, onComplete, onClose }: FarmMinigameModalProps) {
  const isPt = lang === 'pt-BR';
  const [milkSqueezes, setMilkSqueezes] = useState(0);
  const [eggStep, setEggStep] = useState<'confirm' | 'play'>('confirm');
  const [eggStatus, setEggStatus] = useState<'rolling' | 'miss' | 'caught'>('rolling');
  const [finished, setFinished] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const eggStateRef = useRef<{
    t: number;
    eggX: number;
    eggY: number;
    onFinalRail: boolean;
    status: 'rolling' | 'miss' | 'caught';
    missTimer: number;
  }>({
    t: 0,
    eggX: 110,
    eggY: 60,
    onFinalRail: false,
    status: 'rolling',
    missTimer: 0,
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

  const handleCatchEggAttempt = useCallback(() => {
    if (finished || mode !== 'egg' || eggStep !== 'play') return;
    const st = eggStateRef.current;
    if (st.status !== 'rolling') return;

    if (st.onFinalRail && Math.abs(st.eggX - GREEN_DOT_X) <= 26) {
      st.status = 'caught';
      setEggStatus('caught');
      setFinished(true);
      audioService.playEggSound();
      window.setTimeout(() => {
        onComplete();
      }, 360);
    } else {
      st.status = 'miss';
      st.missTimer = 0.65;
      setEggStatus('miss');
      audioService.playKeyClickSound(true);
    }
  }, [eggStep, finished, mode, onComplete]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (mode === 'milk' && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        handleMilkSqueeze();
        return;
      }
      if (mode === 'egg') {
        if (eggStep === 'confirm' && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          setEggStep('play');
          return;
        }
        if (eggStep === 'play' && e.key === ' ') {
          e.preventDefault();
          handleCatchEggAttempt();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [eggStep, handleCatchEggAttempt, handleMilkSqueeze, mode, onClose]);

  useEffect(() => {
    if (mode !== 'egg' || eggStep !== 'play') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const chickenR = createChickenSprite('right');
    const chickenL = createChickenSprite('left');

    // Cascade wooden planks: [x1, y1, x2, y2]
    const planks: Array<[number, number, number, number]> = [
      [70, 96, 305, 126],
      [330, 148, 95, 178],
      [70, 200, 305, 230],
      [330, 252, 110, 280],
    ];
    const RAIL_X1 = 80;
    const RAIL_X2 = 345;
    const RAIL_Y = 306;

    // Reset egg state on start
    eggStateRef.current = {
      t: 0,
      eggX: 112,
      eggY: 62,
      onFinalRail: false,
      status: 'rolling',
      missTimer: 0,
    };
    setEggStatus('rolling');

    let rafId = 0;
    let last = performance.now();

    const computeEggPos = (t: number) => {
      if (t < 0.25) {
        const u = t / 0.25;
        return { x: 112, y: 60 + u * 30, onFinal: false };
      }
      const pTime = t - 0.25;
      const plankDur = 0.65;
      const plankIdx = Math.floor(pTime / plankDur);
      if (plankIdx < planks.length) {
        const u = (pTime % plankDur) / plankDur;
        const [x1, y1, x2, y2] = planks[plankIdx];
        const x = x1 + (x2 - x1) * u;
        const y = y1 + (y2 - y1) * u - 8;
        return { x, y, onFinal: false };
      }
      const rTime = pTime - planks.length * plankDur;
      const u = Math.min(1.05, rTime / 1.0);
      const x = 110 + (RAIL_X2 - 110) * u;
      return { x, y: RAIL_Y - 8, onFinal: true };
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const st = eggStateRef.current;

      if (st.status === 'rolling') {
        st.t += dt;
        const pos = computeEggPos(st.t);
        st.eggX = pos.x;
        st.eggY = pos.y;
        st.onFinalRail = pos.onFinal;
        if (pos.onFinal && pos.x >= RAIL_X2) {
          st.status = 'miss';
          st.missTimer = 0.65;
          setEggStatus('miss');
          audioService.playKeyClickSound(true);
        }
      } else if (st.status === 'miss') {
        st.missTimer -= dt;
        if (st.missTimer <= 0) {
          st.t = 0;
          st.eggX = 112;
          st.eggY = 62;
          st.onFinalRail = false;
          st.status = 'rolling';
          setEggStatus('rolling');
        }
      }

      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#e7d6b5';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      ctx.fillStyle = '#dcc59a';
      for (let y = 0; y < CANVAS_H; y += 28) {
        ctx.fillRect(0, y, CANVAS_W, 2);
      }

      // Top wooden roost / cocho where chickens sit
      ctx.fillStyle = '#6b3e2e';
      ctx.fillRect(45, 58, 310, 18);
      ctx.fillStyle = '#ab6527';
      ctx.fillRect(49, 60, 302, 10);
      for (const nx of [112, 200, 288]) {
        ctx.fillStyle = '#e8c766';
        ctx.fillRect(nx - 22, 50, 44, 12);
        ctx.fillStyle = '#cf9359';
        ctx.fillRect(nx - 20, 58, 40, 4);
      }
      ctx.drawImage(chickenR, 112 - 20, 20, 40, 40);
      ctx.drawImage(chickenL, 200 - 20, 20, 40, 40);
      ctx.drawImage(chickenL, 288 - 20, 20, 40, 40);

      // Wooden Cascade Planks (Cascata de Madeira)
      for (const [x1, y1, x2, y2] of planks) {
        ctx.strokeStyle = '#3e2226';
        ctx.lineWidth = 14;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        ctx.strokeStyle = '#ab6527';
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      // Final Catch Rail at bottom
      ctx.fillStyle = '#3e2226';
      ctx.fillRect(RAIL_X1, RAIL_Y - 2, RAIL_X2 - RAIL_X1, 14);
      ctx.fillStyle = '#8c5339';
      ctx.fillRect(RAIL_X1 + 2, RAIL_Y, RAIL_X2 - RAIL_X1 - 4, 9);

      // Green Target Dot (Pontinho Verde)
      const pulse = 1 + Math.sin(now * 0.008) * 0.15;
      const inZone = st.onFinalRail && Math.abs(st.eggX - GREEN_DOT_X) <= 26;
      ctx.fillStyle = inZone ? 'rgba(34, 197, 94, 0.45)' : 'rgba(34, 197, 94, 0.22)';
      ctx.beginPath();
      ctx.arc(GREEN_DOT_X, GREEN_DOT_Y, 20 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.arc(GREEN_DOT_X, GREEN_DOT_Y, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.arc(GREEN_DOT_X, GREEN_DOT_Y, 7, 0, Math.PI * 2);
      ctx.fill();

      // Draw Egg
      if (st.status !== 'miss') {
        ctx.save();
        ctx.translate(st.eggX, st.eggY);
        ctx.fillStyle = '#3e2226';
        ctx.beginPath();
        ctx.ellipse(0, 0, 10, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = st.status === 'caught' ? '#fae078' : '#fdfbf7';
        ctx.beginPath();
        ctx.ellipse(0, 0, 8, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(-2, -3, 2.5, 3.5, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = '#d64545';
        ctx.font = 'bold 16px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('Ops!', st.eggX, st.eggY - 8);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [eggStep, mode]);

  const milkPct = Math.round((milkSqueezes / MILK_TARGET) * 100);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#1e2136]/65 p-4"
      onClick={onClose}
    >
      <div
        className="pixel-panel w-full max-w-md p-4 flex flex-col gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-2 border-[#cf9359] pb-2">
          <div className="flex items-center gap-2">
            <span className="text-lg">{mode === 'milk' ? '🥛' : '🥚'}</span>
            <h2 className="font-pixel-title font-bold text-xs text-[#3e2226]">
              {mode === 'milk'
                ? isPt
                  ? 'Ordenha da Fazenda'
                  : 'Farm Milking'
                : isPt
                ? 'Coleta de Ovos'
                : 'Egg Collection'}
            </h2>
          </div>
          <button onClick={onClose} className="pixel-btn p-1.5 cursor-pointer">
            <X className="w-4 h-4" />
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
                onClick={() => setEggStep('play')}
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
          <div className="flex flex-col items-center gap-2.5">
            <p className="font-pixel-body text-sm text-[#6b3e2e] text-center">
              {isPt
                ? 'Aperte Espaço (ou toque abaixo) exatamente quando o ovo passar no pontinho verde!'
                : 'Press Space (or tap below) right when the egg passes the green dot!'}
            </p>
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              onClick={handleCatchEggAttempt}
              className="w-full max-w-[380px] border-2 border-[#3e2226] cursor-pointer"
              style={{ imageRendering: 'pixelated' }}
            />
            <div className="w-full flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#6b3e2e]">
                {eggStatus === 'caught'
                  ? isPt
                    ? '🥚 Ovo colhido!'
                    : '🥚 Egg collected!'
                  : eggStatus === 'miss'
                  ? isPt
                    ? 'Quase! Tente no pontinho verde!'
                    : 'Almost! Aim for the green dot!'
                  : isPt
                  ? 'Fique de olho no pontinho verde...'
                  : 'Watch the green dot...'}
              </span>
              <button
                type="button"
                onClick={handleCatchEggAttempt}
                disabled={finished}
                className="pixel-btn px-4 py-2 text-xs font-bold cursor-pointer bg-[#fae078] shrink-0"
              >
                {isPt ? '[Espaço] Pegar Ovo!' : '[Space] Catch Egg!'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
