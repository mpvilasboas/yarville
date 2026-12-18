import { useEffect } from 'react';
import { HelpCircle, Keyboard, Lightbulb, X } from 'lucide-react';
import type { Language } from '../i18n/translations';

interface HelpModalProps {
  lang: Language;
  onReplayTutorial?: () => void;
  onClose: () => void;
}

export function HelpModal({ lang, onReplayTutorial, onClose }: HelpModalProps) {
  const isPt = lang === 'pt-BR';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const controls = isPt
    ? [
        { key: 'WASD / Setas', desc: 'Mover personagem (caminhe até portas para entrar/sair)' },
        { key: 'Espaço', desc: 'Interagir, colher café/ovos, limpar mesas, pescar ou acariciar galinhas' },
        { key: 'M', desc: 'Abrir o Mapa da Cidade' },
        { key: '1 - 3 / Clique', desc: 'Selecionar ferramenta ou item na barra lateral' },
        { key: 'Clique no NPC', desc: 'Conversar, entregar cartas/presentes ou flertar (50%+ amizade)' },
        { key: 'Esc', desc: 'Fechar janela atual ou abrir menu de pausa' },
      ]
    : [
        { key: 'WASD / Arrows', desc: 'Move character (walk into doors to enter or exit)' },
        { key: 'Space', desc: 'Interact, harvest coffee/eggs, clean tables, fish, or pet chickens' },
        { key: 'M', desc: 'Open the City Map' },
        { key: '1 - 3 / Click', desc: 'Select tool or item on the hotbar' },
        { key: 'Click NPC', desc: 'Talk, deliver letters/gifts, or flirt (50%+ friendship)' },
        { key: 'Esc', desc: 'Close current window or open pause menu' },
      ];

  const tips = isPt
    ? [
        'Acompanhe suas missões do Capítulo 1 no painel no canto esquerdo.',
        'Ganhe dinheiro extra colhendo café ($5), ovos ($5), limpando mesas ($2), programando ($10) ou vendendo madeira ao Rufus ($5).',
        'Durma na cama do seu apartamento para restaurar energia e avançar para o próximo dia.',
        'Supermercado e casas dos moradores fecham à noite (a partir das 18:00).',
      ]
    : [
        'Track your Chapter 1 missions in the left-side checklist panel.',
        'Earn extra coins harvesting coffee ($5), eggs ($5), cleaning tables ($2), coding ($10), or selling logs to Rufus ($5).',
        'Sleep in your apartment bed to restore energy and advance to the next day.',
        'The Supermarket and resident houses close at night (starting 18:00).',
      ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1e2136]/75 p-4"
      onClick={onClose}
    >
      <div
        className="pixel-panel w-full max-w-lg p-5 flex flex-col gap-4 max-h-[88vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-2 border-[#cf9359] pb-2.5">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[#6b3e2e]" />
            <h2 className="font-pixel-title font-bold text-sm text-[#3e2226]">
              {isPt ? 'Comandos & Dicas de Yarville' : 'Yarville Controls & Tips'}
            </h2>
          </div>
          <button onClick={onClose} className="pixel-btn p-1.5 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#3e2226]">
            <Keyboard className="w-4 h-4 text-[#6b3e2e]" />
            <span>{isPt ? 'Comandos Básicos' : 'Basic Controls'}</span>
          </div>
          <div className="flex flex-col gap-1.5">
            {controls.map((c) => (
              <div
                key={c.key}
                className="flex items-start gap-2.5 bg-[#cf9359]/20 border border-[#6b3e2e]/40 px-2.5 py-1.5 text-xs"
              >
                <span className="shrink-0 px-2 py-0.5 bg-[#fae078] border border-[#3e2226] font-bold text-[10px] text-[#3e2226]">
                  {c.key}
                </span>
                <span className="font-pixel-body text-base leading-tight text-[#3e2226]">
                  {c.desc}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#3e2226]">
            <Lightbulb className="w-4 h-4 text-[#ab6527]" />
            <span>{isPt ? 'Dicas' : 'Tips'}</span>
          </div>
          <ul className="flex flex-col gap-1.5 pl-4 list-disc text-[#6b3e2e] font-pixel-body text-base leading-snug">
            {tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          {onReplayTutorial && (
            <button
              type="button"
              onClick={onReplayTutorial}
              className="pixel-btn py-2 px-3 text-xs font-bold cursor-pointer bg-[#fae078]"
            >
              {isPt ? 'Ver Tutorial Interativo' : 'Replay Interactive Tutorial'}
            </button>
          )}
          <button
            onClick={onClose}
            className="pixel-btn py-2 px-4 text-xs font-bold cursor-pointer"
          >
            {isPt ? 'Entendi!' : 'Got it!'}
          </button>
        </div>
      </div>
    </div>
  );
}
