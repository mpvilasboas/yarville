import { useCallback, useEffect, useRef, useState } from 'react';
import { Fish, Waves, X } from 'lucide-react';
import type { Language } from '../i18n/translations';

interface FishingModalProps {
  lang: Language;
  fishCaught: number;
  onCatchFish: (fishName: string, value: number) => void;
  onClose: () => void;
}

type CatchZone = 'red' | 'yellow' | 'light_green' | 'dark_green';

function evaluatePosition(pos: number): {
  zone: CatchZone;
  pt: string;
  en: string;
  value: number;
} {
  const distFromCenter = Math.abs(pos - 50);
  if (distFromCenter <= 4.5) {
    return { zone: 'dark_green', pt: 'Salmão', en: 'Salmon', value: 80 };
  }
  if (distFromCenter <= 13) {
    return { zone: 'light_green', pt: 'Carpa', en: 'Carp', value: 20 };
  }
  if (distFromCenter <= 28) {
    return { zone: 'yellow', pt: 'Sardinha', en: 'Sardine', value: 5 };
  }
  return { zone: 'red', pt: 'Nada', en: 'Nothing', value: 0 };
}

export function FishingModal({ lang, fishCaught, onCatchFish, onClose }: FishingModalProps) {
  const [phase, setPhase] = useState<'ready' | 'waiting' | 'minigame'>('ready');
  const [cursorPos, setCursorPos] = useState(0);
  const [lastResult, setLastResult] = useState<{
    zone: CatchZone;
    text: string;
  } | null>(null);

  const cursorRef = useRef(0);
  const dirRef = useRef(1);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    lastTimeRef.current = null;
  }, []);

  useEffect(() => {
    if (phase !== 'minigame') {
      stopLoop();
      return;
    }

    cursorRef.current = 4;
    dirRef.current = 1;
    setCursorPos(4);

    const tick = (now: number) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = now;
      }
      const dt = Math.min(0.05, (now - lastTimeRef.current) / 1000);
      lastTimeRef.current = now;

      // Speed in % per second
      let next = cursorRef.current + dirRef.current * 145 * dt;
      if (next >= 100) {
        next = 100;
        dirRef.current = -1;
      } else if (next <= 0) {
        next = 0;
        dirRef.current = 1;
      }
      cursorRef.current = next;
      setCursorPos(next);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return stopLoop;
  }, [phase, stopLoop]);

  const handleCast = () => {
    setLastResult(null);
    setPhase('waiting');
    window.setTimeout(() => {
      setPhase('minigame');
    }, 850);
  };

  const handleStrike = useCallback(() => {
    if (phase !== 'minigame') return;
    stopLoop();
    const res = evaluatePosition(cursorRef.current);
    const name = lang === 'pt-BR' ? res.pt : res.en;
    if (res.value > 0) {
      setLastResult({
        zone: res.zone,
        text:
          lang === 'pt-BR'
            ? `Pescou ${name}! (+$${res.value})`
            : `Caught ${name}! (+$${res.value})`,
      });
      onCatchFish(name, res.value);
    } else {
      setLastResult({
        zone: 'red',
        text:
          lang === 'pt-BR'
            ? 'Zona vermelha! O peixe escapou.'
            : 'Red zone! The fish got away.',
      });
    }
    setPhase('ready');
  }, [lang, onCatchFish, phase, stopLoop]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if ((e.key === ' ' || e.key === 'Enter') && phase === 'minigame') {
        e.preventDefault();
        handleStrike();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleStrike, onClose, phase]);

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
            <Fish className="w-5 h-5 text-[#2b4570]" />
            <h3 className="font-pixel-title font-bold text-xs text-[#3e2226]">
              {lang === 'pt-BR' ? 'Pesca no Lago Espelho' : 'Mirror Lake Fishing'}
            </h3>
          </div>
          <button onClick={onClose} className="pixel-btn p-1.5 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-[#5da0c9]/30 border-2 border-[#2b4570] p-4 flex flex-col items-center gap-3 text-center">
          <Waves className="w-8 h-8 text-[#2b4570]" />
          <p className="font-pixel-body text-base text-[#3e2226]">
            {phase === 'ready' &&
              (lang === 'pt-BR'
                ? 'Lance a linha e clique no ponto verde quando a barra passar!'
                : 'Cast your line and click when the marker hits the green zone!')}
            {phase === 'waiting' &&
              (lang === 'pt-BR'
                ? 'Observando a boia na água...'
                : 'Watching the bobber on the water...')}
            {phase === 'minigame' &&
              (lang === 'pt-BR'
                ? 'AGORA! Clique na barra ou aperte Espaço no verde!'
                : 'NOW! Click the bar or press Space on the green!')}
          </p>

          {/* Horizontal Stardew-style Timing Bar */}
          <div
            onClick={phase === 'minigame' ? handleStrike : undefined}
            className={`relative w-full h-9 border-2 border-[#3e2226] overflow-hidden select-none ${
              phase === 'minigame' ? 'cursor-pointer' : 'opacity-80'
            }`}
            style={{
              background:
                'linear-gradient(to right, #d64545 0%, #d64545 22%, #f0c441 22%, #f0c441 37%, #8fd158 37%, #8fd158 45.5%, #1e7a3c 45.5%, #1e7a3c 54.5%, #8fd158 54.5%, #8fd158 63%, #f0c441 63%, #f0c441 78%, #d64545 78%, #d64545 100%)',
            }}
          >
            {/* Moving indicator */}
            <div
              className="absolute top-0 bottom-0 w-2 bg-[#fffdf5] border-x-2 border-[#1e2136] shadow"
              style={{ left: `calc(${cursorPos}% - 4px)` }}
            />
          </div>

          <div className="w-full grid grid-cols-4 gap-1 text-[10px] font-bold">
            <div className="bg-[#d64545]/25 border border-[#d64545] py-1 px-1 text-[#7a1c1c]">
              {lang === 'pt-BR' ? 'Vermelho: Nada' : 'Red: Nothing'}
            </div>
            <div className="bg-[#f0c441]/35 border border-[#b58916] py-1 px-1 text-[#6b4d06]">
              {lang === 'pt-BR' ? 'Amarelo: Sardinha $5' : 'Yellow: Sardine $5'}
            </div>
            <div className="bg-[#8fd158]/35 border border-[#4e8f26] py-1 px-1 text-[#245212]">
              {lang === 'pt-BR' ? 'Verde Claro: Carpa $20' : 'Lt Green: Carp $20'}
            </div>
            <div className="bg-[#1e7a3c]/30 border border-[#145429] py-1 px-1 text-[#104722]">
              {lang === 'pt-BR' ? 'Verde Escuro: Salmão $80' : 'Dk Green: Salmon $80'}
            </div>
          </div>

          {lastResult && (
            <div
              className={`text-xs font-bold px-3 py-1.5 border-2 ${
                lastResult.zone === 'red'
                  ? 'bg-[#d64545]/20 border-[#d64545] text-[#7a1c1c]'
                  : lastResult.zone === 'yellow'
                  ? 'bg-[#f0c441]/30 border-[#b58916] text-[#6b4d06]'
                  : 'bg-[#92c956]/40 border-[#295e3a] text-[#295e3a]'
              }`}
            >
              {lastResult.text}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-[#6b3e2e]">
            {lang === 'pt-BR' ? `Total Pescado: ${fishCaught}` : `Total Caught: ${fishCaught}`}
          </span>
          {phase === 'ready' && (
            <button onClick={handleCast} className="pixel-btn px-4 py-1.5 text-xs font-bold cursor-pointer">
              {lang === 'pt-BR' ? 'Lançar Linha' : 'Cast Line'}
            </button>
          )}
          {phase === 'waiting' && (
            <button disabled className="px-4 py-1.5 text-xs font-bold bg-[#cfc5cd] border-2 border-[#3e2226]">
              {lang === 'pt-BR' ? 'Aguardando...' : 'Waiting...'}
            </button>
          )}
          {phase === 'minigame' && (
            <button onClick={handleStrike} className="pixel-btn px-4 py-1.5 text-xs font-bold cursor-pointer bg-[#92c956]">
              {lang === 'pt-BR' ? 'Fisgar!' : 'Hook!'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
