import { useRef } from 'react';
import { Hand } from 'lucide-react';
import { EventBus, GameEvents } from '../game/EventBus';
import type { Language } from '../i18n/translations';

interface MobileControlsProps {
  lang: Language;
  interactionPrompt: string | null;
}

export function MobileControls({ lang, interactionPrompt }: MobileControlsProps) {
  const padRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const pointerIdRef = useRef<number | null>(null);

  const maxRadius = 36;

  const updateStick = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    if (knobRef.current) {
      knobRef.current.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    }
    if (dist < 5) {
      EventBus.emit(GameEvents.VIRTUAL_MOVE, { x: 0, y: 0 });
    } else {
      EventBus.emit(GameEvents.VIRTUAL_MOVE, { x: dx / maxRadius, y: dy / maxRadius });
    }
  };

  const resetStick = () => {
    pointerIdRef.current = null;
    if (knobRef.current) {
      knobRef.current.style.transform = 'translate3d(0px, 0px, 0)';
    }
    EventBus.emit(GameEvents.VIRTUAL_MOVE, { x: 0, y: 0 });
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 select-none">
      {/* Left: Virtual Analog Joystick (zero-lag ref updates) */}
      <div
        ref={padRef}
        onPointerDown={(e) => {
          e.preventDefault();
          e.currentTarget.setPointerCapture(e.pointerId);
          pointerIdRef.current = e.pointerId;
          updateStick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (pointerIdRef.current !== e.pointerId) return;
          updateStick(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (pointerIdRef.current === e.pointerId) resetStick();
        }}
        onPointerCancel={resetStick}
        className="pointer-events-auto fixed bottom-4 left-4 w-28 h-28 rounded-full bg-[#3e2226]/55 border-4 border-[#cf9359] shadow-lg flex items-center justify-center touch-none"
      >
        <div
          ref={knobRef}
          className="w-12 h-12 rounded-full bg-[#fae078] border-3 border-[#3e2226] shadow-md will-change-transform"
        />
      </div>

      {/* Right: Action / Interact Button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          EventBus.emit(GameEvents.VIRTUAL_INTERACT);
        }}
        className={`pointer-events-auto fixed bottom-5 right-5 w-16 h-16 rounded-full border-4 border-[#3e2226] shadow-lg flex flex-col items-center justify-center gap-0.5 touch-manipulation active:scale-95 ${
          interactionPrompt
            ? 'bg-[#fae078] text-[#3e2226] ring-4 ring-[#cf9359]/70'
            : 'bg-[#cf9359]/90 text-[#3e2226]'
        }`}
        aria-label={lang === 'pt-BR' ? 'Interagir' : 'Interact'}
      >
        <Hand className="w-6 h-6" />
        <span className="text-[9px] font-bold leading-none">
          {lang === 'pt-BR' ? 'AÇÃO' : 'ACT'}
        </span>
      </button>
    </div>
  );
}
