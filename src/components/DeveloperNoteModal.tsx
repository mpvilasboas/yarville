import { Camera, Sparkles } from 'lucide-react';
import type { Language } from '../i18n/translations';

interface DeveloperNoteModalProps {
  lang: Language;
  onContinue: () => void;
}

export function DeveloperNoteModal({ lang, onContinue }: DeveloperNoteModalProps) {
  const isPt = lang === 'pt-BR';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1e2136]/80 p-4 backdrop-blur-xs">
      <div className="pixel-panel w-full max-w-md p-6 text-center flex flex-col items-center gap-4">
        <div className="flex items-center gap-2 rounded-full border-2 border-[#3e2226] bg-[#fef08a] px-3 py-1 text-xs font-bold text-[#713f12]">
          <Sparkles className="h-4 w-4" />
          <span>{isPt ? 'MENSAGEM DO DESENVOLVEDOR' : 'DEVELOPER NOTE'}</span>
        </div>

        <h2 className="font-pixel-title text-xl font-bold text-[#3e2226]">
          {isPt ? 'Bem-vindo a Yarville!' : 'Welcome to Yarville!'}
        </h2>

        <p className="font-pixel-body text-base leading-relaxed text-[#4a2b1d]">
          {isPt
            ? 'Obrigado por aceitar o desafio da cidade de Yarville! Você está jogando a versão 1.0, que contém apenas o Capítulo 1 da história. Por favor, siga o Instagram de Yarville para receber updates da nossa cidade e também saber quando as próximas missões estarão disponíveis!'
            : 'Thanks for taking on the Yarville challenge! You are playing version 1.0, which includes Chapter 1 of the story. Please follow Yarville on Instagram for town updates and to find out when the next missions drop!'}
        </p>

        <a
          href="https://www.instagram.com/yarville_"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-lg border-2 border-[#3e2226]/40 bg-[#f8ecd1] px-3 py-2 text-xs font-bold text-[#6b3e2e] hover:bg-[#f3dfb6] transition"
        >
          <Camera className="h-4 w-4 text-[#c13584]" />
          <span>Instagram: @yarville_</span>
        </a>

        <button
          type="button"
          onClick={onContinue}
          className="pixel-btn w-full py-3 text-sm font-bold cursor-pointer"
        >
          {isPt ? 'Vamos Começar!' : "Let's Start!"}
        </button>
      </div>
    </div>
  );
}
