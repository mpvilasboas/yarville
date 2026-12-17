import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  DoorOpen,
  Sparkles,
} from 'lucide-react';
import type { Language } from '../i18n/translations';

interface TutorialOverlayProps {
  lang: Language;
  phase: 'intro' | 'post_intro';
  onDismiss: () => void;
}

type TargetId = 'profile' | 'civic' | 'hotbar' | 'bag' | 'map' | 'suggestion' | 'help';

interface TourStep {
  target: TargetId;
  titlePt: string;
  titleEn: string;
  descPt: string;
  descEn: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    target: 'profile',
    titlePt: '1. Seu Perfil ("Aldeão")',
    titleEn: '1. Your Profile ("Villager")',
    descPt:
      'Clique aqui no seu perfil para personalizar seu visual e trocar de roupa, chapéu, óculos e casaco sempre que quiser!',
    descEn:
      'Click your profile here to customize your look and change outfits, hats, glasses, and coats anytime!',
  },
  {
    target: 'civic',
    titlePt: '2. Lista Cívica (Missões)',
    titleEn: '2. Civic Checklist (Missions)',
    descPt:
      'Aqui ficam todas as tarefas do capítulo! Seu primeiro objetivo é ir até a Fazenda do Prefeito Matt (noroeste) para liberar as missões.',
    descEn:
      'All chapter tasks appear here! Your first goal is to visit Mayor Matt’s Farm (northwest) to unlock the missions.',
  },
  {
    target: 'hotbar',
    titlePt: '3. Trocar Item na Mão (1, 2, 3)',
    titleEn: '3. Switch Held Item (1, 2, 3)',
    descPt:
      'Clique nos quadrados ou aperte 1, 2 ou 3 para trocar o que você está segurando na mão (ferramentas, chave, café, etc.).',
    descEn:
      'Click the slots or press 1, 2, or 3 to switch what you are holding in your hand (tools, key, coffee, etc.).',
  },
  {
    target: 'bag',
    titlePt: '4. Mochila Completa (Tecla I)',
    titleEn: '4. Full Backpack (Key I)',
    descPt:
      'Aperte a letra I no teclado (ou clique no ícone da Mochila) para abrir seu inventário, equipar itens na barra, comer comidas e ver presentes!',
    descEn:
      'Press I on your keyboard (or click the Backpack icon) to open your full inventory, assign hotbar slots, eat food, and view gifts!',
  },
  {
    target: 'map',
    titlePt: '5. Mapa da Cidade (Tecla M)',
    titleEn: '5. City Map (Key M)',
    descPt:
      'Aperte M ou clique aqui para abrir o Mapa completo de Yarville e localizar casas, lojas, fazendas e onde você está!',
    descEn:
      'Press M or click here to open the full Yarville Map and locate houses, shops, farms, and your current position!',
  },
  {
    target: 'suggestion',
    titlePt: '6. Enviar Sugestão',
    titleEn: '6. Send Suggestion',
    descPt:
      'Teve uma ideia legal ou achou algo para melhorar? Clique aqui para mandar sua sugestão direto para o criador do jogo!',
    descEn:
      'Have a cool idea or spotted something to improve? Click here to send feedback straight to the developer!',
  },
  {
    target: 'help',
    titlePt: '7. Comandos e Dicas (?)',
    titleEn: '7. Controls & Tips (?)',
    descPt:
      'Sempre que tiver dúvida sobre controles, teclas ou mecânicas da cidade, clique aqui no "?" para consultar!',
    descEn:
      'Whenever you need a reminder on controls, shortcuts, or town mechanics, click "?" here anytime!',
  },
];

export function TutorialOverlay({ lang, phase, onDismiss }: TutorialOverlayProps) {
  const isPt = lang === 'pt-BR';
  const [step, setStep] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const TOTAL_STEPS = phase === 'intro' ? 1 : TOUR_STEPS.length;

  useEffect(() => {
    setStep(0);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'post_intro') {
      setRect(null);
      return;
    }
    const targetId = TOUR_STEPS[step]?.target;
    const updateRect = () => {
      const el = document.querySelector(`[data-tutorial-target="${targetId}"]`);
      if (el) {
        setRect(el.getBoundingClientRect());
      } else {
        setRect(null);
      }
    };
    updateRect();
    window.addEventListener('resize', updateRect);
    const id = window.setInterval(updateRect, 250);
    return () => {
      window.removeEventListener('resize', updateRect);
      window.clearInterval(id);
    };
  }, [phase, step]);

  useEffect(() => {
    const openedAt = performance.now();
    const onKey = (e: KeyboardEvent) => {
      // Ignore stray key presses right as the tutorial opens
      if (performance.now() - openedAt < 380) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        onDismiss();
      } else if (e.key === 'ArrowRight' && TOTAL_STEPS > 1) {
        e.preventDefault();
        setStep((s) => Math.min(TOTAL_STEPS - 1, s + 1));
      } else if (e.key === 'ArrowLeft' && TOTAL_STEPS > 1) {
        e.preventDefault();
        setStep((s) => Math.max(0, s - 1));
      } else if (e.key === 'Enter' || e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        if (step >= TOTAL_STEPS - 1) onDismiss();
        else setStep((s) => s + 1);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [TOTAL_STEPS, onDismiss, step]);

  if (phase === 'intro') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1e2136]/75 p-3 sm:p-4">
        <div className="pixel-panel w-full max-w-lg max-h-[92dvh] overflow-y-auto p-4 sm:p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 border-b-2 border-[#cf9359] pb-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#ab6527] shrink-0" />
              <h2 className="font-pixel-title font-bold text-xs sm:text-sm text-[#3e2226]">
                {isPt ? 'Bem-vindo a Yarville!' : 'Welcome to Yarville!'}
              </h2>
            </div>
            <span className="bg-[#fae078] border-2 border-[#3e2226] px-2 py-0.5 text-[11px] font-bold text-[#3e2226] shrink-0">
              {isPt ? 'Primeiros Passos' : 'First Steps'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div className="bg-[#cf9359]/20 border-2 border-[#6b3e2e] p-3">
              <div className="font-bold text-[#3e2226] mb-1">
                🎮 {isPt ? 'Como Andar' : 'How to Move'}
              </div>
              <p className="font-pixel-body text-sm text-[#6b3e2e]">
                {isPt
                  ? 'Use WASD ou as Setas do teclado no PC (ou o Joystick na tela do celular) para caminhar pelo apartamento e pela cidade.'
                  : 'Use WASD or Arrow keys on PC (or the on-screen Joystick on mobile) to walk around.'}
              </p>
            </div>
            <div className="bg-[#cf9359]/20 border-2 border-[#6b3e2e] p-3">
              <div className="font-bold text-[#3e2226] mb-1">
                ✋ {isPt ? 'Como Interagir' : 'How to Interact'}
              </div>
              <p className="font-pixel-body text-sm text-[#6b3e2e]">
                {isPt
                  ? 'Chegue perto de portas, móveis ou pessoas e aperte ESPAÇO (ou toque em AÇÃO no celular) — ou clique direto neles!'
                  : 'Walk near doors, furniture, or people and press SPACE (or tap ACTION on mobile) — or click directly on them!'}
              </p>
            </div>
          </div>

          <div className="bg-[#fae078]/35 border-2 border-[#3e2226] p-3 flex items-center gap-3">
            <div className="w-10 h-10 bg-[#ab6527] border-2 border-[#3e2226] flex items-center justify-center shrink-0 text-[#f5eedc]">
              <DoorOpen className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-xs text-[#3e2226]">
                {isPt ? 'Tem alguém batendo na porta!' : 'Someone is knocking at the door!'}
              </div>
              <p className="font-pixel-body text-sm text-[#6b3e2e] mt-0.5">
                {isPt
                  ? 'A porta fica lá embaixo, no centro do quarto (no tapete marrom com a seta "PORTA"). Vá até lá e aperte Espaço para abrir!'
                  : 'The door is at the bottom center of your room (on the brown rug with the "DOOR" arrow). Walk there and press Space to open it!'}
              </p>
            </div>
            <ArrowDown className="w-6 h-6 text-[#7a333d] animate-bounce shrink-0" />
          </div>

          <button
            type="button"
            onClick={onDismiss}
            className="pixel-btn py-2 px-4 text-xs font-bold cursor-pointer self-end bg-[#92c956]"
          >
            {isPt ? 'Entendi! Ir até a porta →' : 'Got it! Go to the door →'}
          </button>
        </div>
      </div>
    );
  }

  // Post-intro interactive HUD spotlight tour!
  const current = TOUR_STEPS[step];
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1024;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 768;
  const cardW = Math.min(340, vw - 24);

  // Compute smart card & arrow placement relative to the highlighted HUD element
  let cardLeft = Math.round((vw - cardW) / 2);
  let cardTop = Math.round(vh / 2 - 90);
  let arrowDir: 'up' | 'down' | 'left' | 'right' = 'up';
  let arrowStyle: { left: number; top: number } | null = null;

  if (rect) {
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    if (rect.top < vh * 0.35) {
      // Top HUD element -> place card below it, arrow pointing UP
      arrowDir = 'up';
      arrowStyle = { left: Math.max(16, Math.min(vw - 44, cx - 14)), top: rect.bottom + 8 };
      cardTop = Math.min(vh - 210, rect.bottom + 42);
      cardLeft = Math.max(12, Math.min(vw - cardW - 12, cx - cardW / 2));
    } else if (rect.bottom > vh * 0.7) {
      // Bottom HUD element -> place card above it, arrow pointing DOWN
      arrowDir = 'down';
      arrowStyle = { left: Math.max(16, Math.min(vw - 44, cx - 14)), top: rect.top - 36 };
      cardTop = Math.max(12, rect.top - 220);
      cardLeft = Math.max(12, Math.min(vw - cardW - 12, cx - cardW / 2));
    } else if (rect.left < vw * 0.45) {
      // Left-side element (e.g. Civic Checklist / left hotbar) -> place card to the right, arrow pointing LEFT
      arrowDir = 'left';
      arrowStyle = { left: rect.right + 8, top: Math.max(16, Math.min(vh - 44, cy - 14)) };
      cardLeft = Math.min(vw - cardW - 12, rect.right + 42);
      cardTop = Math.max(12, Math.min(vh - 220, cy - 90));
    } else {
      // Right-side element -> place card to the left, arrow pointing RIGHT
      arrowDir = 'right';
      arrowStyle = { left: rect.left - 36, top: Math.max(16, Math.min(vh - 44, cy - 14)) };
      cardLeft = Math.max(12, rect.left - cardW - 42);
      cardTop = Math.max(12, Math.min(vh - 220, cy - 90));
    }
  }

  return (
    <div className="fixed inset-0 z-[60] bg-[#1e2136]/60">
      {/* Glowing pixel highlight box around the target HUD element */}
      {rect && (
        <div
          className="fixed pointer-events-none border-4 border-[#fae078] bg-[#fae078]/15 shadow-[0_0_24px_rgba(250,224,120,0.85)] transition-all duration-200"
          style={{
            left: Math.max(0, rect.left - 5),
            top: Math.max(0, rect.top - 5),
            width: rect.width + 10,
            height: rect.height + 10,
          }}
        />
      )}

      {/* Bouncing arrow pointing directly at the highlighted element */}
      {arrowStyle && (
        <div
          className="fixed pointer-events-none z-50 text-[#fae078] drop-shadow-[0_2px_2px_rgba(62,34,38,0.95)] animate-bounce"
          style={{ left: arrowStyle.left, top: arrowStyle.top }}
        >
          {arrowDir === 'up' && <ArrowUp className="w-7 h-7 stroke-[3]" />}
          {arrowDir === 'down' && <ArrowDown className="w-7 h-7 stroke-[3]" />}
          {arrowDir === 'left' && <ArrowLeft className="w-7 h-7 stroke-[3]" />}
          {arrowDir === 'right' && <ArrowRight className="w-7 h-7 stroke-[3]" />}
        </div>
      )}

      {/* Tooltip card */}
      <div
        className="fixed pixel-panel p-3.5 sm:p-4 flex flex-col gap-2.5 transition-all duration-200"
        style={{ left: cardLeft, top: cardTop, width: cardW }}
      >
        <div className="flex items-center justify-between gap-2 border-b-2 border-[#cf9359] pb-1.5">
          <h3 className="font-pixel-title font-bold text-xs text-[#3e2226]">
            {isPt ? current.titlePt : current.titleEn}
          </h3>
          <span className="bg-[#fae078] border border-[#3e2226] px-1.5 py-0.5 text-[10px] font-bold text-[#3e2226] shrink-0">
            {step + 1}/{TOTAL_STEPS}
          </span>
        </div>

        <p className="font-pixel-body text-sm sm:text-base text-[#6b3e2e] leading-snug">
          {isPt ? current.descPt : current.descEn}
        </p>

        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#cf9359]">
          <button
            type="button"
            onClick={onDismiss}
            className="text-[11px] font-bold text-[#6b3e2e] hover:text-[#3e2226] cursor-pointer"
          >
            {isPt ? 'Pular tutorial' : 'Skip tour'}
          </button>

          <div className="flex items-center gap-1.5">
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="pixel-btn px-2.5 py-1 text-xs font-bold cursor-pointer flex items-center gap-0.5"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>{isPt ? 'Ant.' : 'Back'}</span>
              </button>
            )}
            {step < TOTAL_STEPS - 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(TOTAL_STEPS - 1, s + 1))}
                className="pixel-btn px-3 py-1 text-xs font-bold cursor-pointer bg-[#fae078] flex items-center gap-0.5"
              >
                <span>{isPt ? 'Próximo' : 'Next'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onDismiss}
                className="pixel-btn px-3 py-1 text-xs font-bold cursor-pointer bg-[#92c956]"
              >
                {isPt ? 'Começar! →' : 'Start! →'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
