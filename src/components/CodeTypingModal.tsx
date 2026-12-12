import { useCallback, useEffect, useRef, useState } from 'react';
import { ShieldCheck, Terminal, X } from 'lucide-react';
import type { Language } from '../i18n/translations';
import { audioService } from '../services/audioService';

interface CodeTypingModalProps {
  lang: Language;
  officeDaysWorked: number;
  energy: number;
  initialTypedCount?: number;
  onProgressChange?: (dayIndex: number, typedCount: number) => void;
  onCompleteShift: (pay: number, energyCost: number) => void;
  onClose: () => void;
}

const CODE_SNIPPETS = [
  'const firewall = true;\nscanPorts(8080);\nreturn "SAFE";',
  'let threats = 0;\ncheckCityNet(true);\nlog("SECURE");',
  'if (alert) {\n  lockGate(true);\n}\nreturn "OK";',
  'const key = 2026;\nverifyAdmin(key);\nsaveShield();',
];

export function CodeTypingModal({
  lang,
  officeDaysWorked,
  energy,
  initialTypedCount = 0,
  onProgressChange,
  onCompleteShift,
  onClose,
}: CodeTypingModalProps) {
  const isPt = lang === 'pt-BR';
  const snippet = CODE_SNIPPETS[officeDaysWorked % CODE_SNIPPETS.length];
  const [typedCount, setTypedCount] = useState(() =>
    Math.max(0, Math.min(snippet.length - 1, initialTypedCount))
  );
  const [wrongFlash, setWrongFlash] = useState(false);
  const [wrongChar, setWrongChar] = useState<string | null>(null);
  const hiddenInputRef = useRef<HTMLInputElement>(null);

  const canWork = energy >= 20;
  const pct = Math.round((typedCount / snippet.length) * 100);

  const handleBackspace = useCallback(() => {
    if (!canWork) return;
    if (wrongChar !== null) {
      audioService.playKeyClickSound(false);
      setWrongChar(null);
      setWrongFlash(false);
    }
  }, [canWork, wrongChar]);

  const handleChar = useCallback(
    (pressed: string) => {
      if (!canWork) return;
      if (wrongChar !== null) {
        audioService.playKeyClickSound(true);
        setWrongFlash(true);
        window.setTimeout(() => setWrongFlash(false), 180);
        return;
      }
      const expected = snippet[typedCount];
      if (!expected) return;
      if (pressed === expected) {
        audioService.playKeyClickSound(false);
        const nextCount = typedCount + 1;
        setTypedCount(nextCount);
        setWrongFlash(false);
        onProgressChange?.(officeDaysWorked, nextCount >= snippet.length ? 0 : nextCount);
        if (nextCount >= snippet.length) {
          window.setTimeout(() => {
            onCompleteShift(10, 20);
          }, 180);
        }
      } else {
        audioService.playKeyClickSound(true);
        setWrongChar(pressed === '\n' ? '↵' : pressed);
        setWrongFlash(true);
      }
    },
    [canWork, officeDaysWorked, onCompleteShift, onProgressChange, snippet, typedCount, wrongChar]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (!canWork) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
        return;
      }
      if (document.activeElement === hiddenInputRef.current && e.key !== 'Enter') {
        return;
      }

      let pressed = '';
      if (e.key === 'Enter') {
        pressed = '\n';
      } else if (e.key.length === 1) {
        pressed = e.key;
      } else {
        return;
      }

      e.preventDefault();
      handleChar(pressed);
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [canWork, handleBackspace, handleChar, onClose]);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#1e2136]/70 p-4"
      onClick={onClose}
    >
      <div
        className="pixel-panel w-full max-w-xl p-5 flex flex-col gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-2 border-[#cf9359] pb-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#2b4570]" />
            <h3 className="font-pixel-title font-bold text-xs text-[#3e2226]">
              {isPt
                ? `Segurança Digital de Yarville (Dia ${Math.min(4, officeDaysWorked + 1)}/4)`
                : `Yarville Cyber Security (Day ${Math.min(4, officeDaysWorked + 1)}/4)`}
            </h3>
          </div>
          <button onClick={onClose} className="pixel-btn p-1.5 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="font-pixel-body text-base text-[#6b3e2e]">
          {isPt
            ? 'Digite exatamente o código abaixo no teclado (use Enter nas quebras de linha) para proteger a rede da cidade:'
            : 'Type the exact code below on your keyboard (press Enter for new lines) to secure the city network:'}
        </p>

        {!canWork ? (
          <div className="p-4 bg-[#d64545]/20 border-2 border-[#d64545] text-xs font-bold text-[#7a1c1c] text-center">
            {isPt
              ? 'Você está sem energia! Descanse em casa ou coma algo comprado no mercado.'
              : 'You are out of energy! Rest at home or eat something bought at the market.'}
          </div>
        ) : (
          <>
            <div
              onClick={() => hiddenInputRef.current?.focus()}
              className={`relative p-5 bg-[#121528] border-2 font-mono text-xl sm:text-2xl leading-relaxed whitespace-pre select-none transition-colors cursor-text ${
                wrongFlash ? 'border-[#eb7a6c]' : 'border-[#2b4570]'
              }`}
            >
              <input
                ref={hiddenInputRef}
                type="text"
                value=""
                onKeyDown={(e) => {
                  if (e.key === 'Backspace') {
                    e.preventDefault();
                    handleBackspace();
                  }
                }}
                onChange={(e) => {
                  const val = e.target.value;
                  if (!val) return;
                  for (const ch of val) {
                    handleChar(ch);
                  }
                }}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                className="absolute opacity-0 w-1 h-1 pointer-events-none"
                aria-label="Mobile code input"
              />
              <div className="flex items-center gap-1.5 text-[10px] text-[#5da0c9] mb-2 border-b border-[#2b4570]/50 pb-1">
                <Terminal className="w-3.5 h-3.5" />
                <span>security_patch.ts</span>
              </div>
              {snippet.split('').map((ch, idx) => {
                const isDone = idx < typedCount;
                const isCurrent = idx === typedCount;
                const displayChar = ch === '\n' ? '↵\n' : ch;
                return (
                  <span key={idx}>
                    {isCurrent && wrongChar !== null && (
                      <span className="bg-[#d64545] text-white font-bold underline">
                        {wrongChar}
                      </span>
                    )}
                    <span
                      className={
                        isDone
                          ? 'text-[#92c956]'
                          : isCurrent && wrongChar === null
                          ? 'bg-[#fae078] text-[#121528] font-bold'
                          : 'text-[#9197ae]'
                      }
                    >
                      {displayChar}
                    </span>
                  </span>
                );
              })}
            </div>

            {wrongChar !== null && (
              <div className="flex items-center justify-between gap-2 bg-[#d64545]/15 border-2 border-[#d64545] px-3 py-1.5 text-xs font-bold text-[#7a1c1c]">
                <span>
                  {isPt
                    ? 'Ops! Letra errada. Aperte Backspace para apagar e reescrever.'
                    : 'Oops! Wrong character. Press Backspace to erase and retype.'}
                </span>
                <button
                  type="button"
                  onClick={handleBackspace}
                  className="pixel-btn px-2.5 py-1 text-[11px] font-bold cursor-pointer shrink-0"
                >
                  {isPt ? '⌫ Apagar' : '⌫ Erase'}
                </button>
              </div>
            )}

            <div className="w-full h-3.5 bg-[#d9c7a6] border-2 border-[#3e2226] overflow-hidden">
              <div
                className="h-full bg-[#5da0c9] transition-all duration-100"
                style={{ width: `${pct}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs font-bold text-[#6b3e2e]">
              <span>
                {isPt ? `Progresso: ${pct}%` : `Progress: ${pct}%`}
              </span>
              <span>
                {isPt ? 'Recompensa: +$65 | -20 Energia' : 'Pay: +$65 | -20 Energy'}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
