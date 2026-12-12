import { useCallback, useEffect, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import type { Language } from '../i18n/translations';
import { audioService } from '../services/audioService';

interface FarmMinigameModalProps {
  lang: Language;
  mode: 'milk' | 'egg';
  onComplete: () => void;
  onClose: () => void;
}

export function FarmMinigameModal({ lang, mode, onComplete, onClose }: FarmMinigameModalProps) {
  const isPt = lang === 'pt-BR';
  const [milkSqueezes, setMilkSqueezes] = useState(0);
  const [collectedEggs, setCollectedEggs] = useState<boolean[]>([false, false, false]);
  const [finished, setFinished] = useState(false);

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

  const handlePickEgg = useCallback(
    (idx: number) => {
      if (finished || mode !== 'egg') return;
      setCollectedEggs((prev) => {
        if (prev[idx]) return prev;
        audioService.playEggSound();
        const next = [...prev];
        next[idx] = true;
        if (next.every(Boolean)) {
          setFinished(true);
          window.setTimeout(() => {
            onComplete();
          }, 260);
        }
        return next;
      });
    },
    [finished, mode, onComplete]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (mode === 'milk') {
          handleMilkSqueeze();
        } else {
          const nextIdx = collectedEggs.findIndex((c) => !c);
          if (nextIdx !== -1) handlePickEgg(nextIdx);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [collectedEggs, handleMilkSqueeze, handlePickEgg, mode, onClose]);

  const milkPct = Math.round((milkSqueezes / MILK_TARGET) * 100);
  const eggCount = collectedEggs.filter(Boolean).length;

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
        ) : (
          <div className="flex flex-col items-center gap-3 py-2">
            <p className="font-pixel-body text-sm text-[#6b3e2e] text-center">
              {isPt
                ? 'Toque nos 3 ovos no ninho (ou aperte Espaço) para colocá-los na cesta!'
                : 'Tap all 3 eggs in the nest (or press Space) to place them in the basket!'}
            </p>
            <div className="w-full bg-[#cf9359]/35 border-2 border-[#6b3e2e] p-4 flex items-center justify-center gap-5">
              {collectedEggs.map((done, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={done || finished}
                  onClick={() => handlePickEgg(idx)}
                  className={`w-16 h-16 border-2 border-[#3e2226] flex items-center justify-center text-2xl transition-transform cursor-pointer ${
                    done
                      ? 'bg-[#92c956]/40 scale-90 opacity-60 cursor-default'
                      : 'bg-[#f5eedc] hover:scale-105 active:scale-95'
                  }`}
                >
                  {done ? '🧺' : '🥚'}
                </button>
              ))}
            </div>
            <div className="text-xs font-bold text-[#3e2226]">
              {isPt ? `Ovos coletados: ${eggCount}/3` : `Eggs collected: ${eggCount}/3`}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
