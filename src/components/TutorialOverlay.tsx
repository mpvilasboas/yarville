import type { Language } from '../i18n/translations';

interface TutorialOverlayProps {
  lang: Language;
  onDismiss: () => void;
}

export function TutorialOverlay({ lang, onDismiss }: TutorialOverlayProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1e2136]/75 p-4">
      <div className="pixel-panel w-full max-w-md p-5 flex flex-col gap-3">
        <h2 className="font-pixel-title font-bold text-base text-[#3e2226]">
          {lang === 'pt-BR' ? 'Bem-vindo a Yarville!' : 'Welcome to Yarville!'}
        </h2>
        <p className="font-pixel-body text-lg leading-snug text-[#6b3e2e]">
          {lang === 'pt-BR'
            ? 'Ande com WASD / Setas. Caminhe até qualquer porta para entrar ou sair automaticamente. Aperte M a qualquer momento para abrir o Mapa da Cidade.'
            : 'Walk with WASD / Arrow Keys. Walk into any door to enter or exit buildings automatically. Press M anytime to open the City Map.'}
        </p>
        <button
          onClick={onDismiss}
          className="pixel-btn py-2 px-4 text-xs font-bold cursor-pointer self-end"
        >
          {lang === 'pt-BR' ? 'Começar →' : 'Start City Life →'}
        </button>
      </div>
    </div>
  );
}
