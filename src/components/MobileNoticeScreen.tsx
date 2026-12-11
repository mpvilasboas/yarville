import { Camera, Globe, Smartphone } from 'lucide-react';
import type { Language } from '../i18n/translations';

interface MobileNoticeScreenProps {
  lang: Language;
  onToggleLanguage: () => void;
}

export function MobileNoticeScreen({ lang, onToggleLanguage }: MobileNoticeScreenProps) {
  const isPt = lang === 'pt-BR';

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#1e2136]/80 p-5 backdrop-blur-xs">
      <div className="pixel-panel w-full max-w-sm p-6 flex flex-col items-center gap-4 text-center">
        <button
          type="button"
          onClick={onToggleLanguage}
          className="pixel-btn self-end px-2.5 py-1 flex items-center gap-1.5 text-[11px] font-bold cursor-pointer"
        >
          <Globe className="w-3.5 h-3.5" />
          <span>{isPt ? 'PT-BR' : 'EN'}</span>
        </button>

        <h1 className="font-pixel-title text-3xl font-bold tracking-wider text-[#3e2226] drop-shadow-[2px_2px_0_#cf9359]">
          YARVILLE
        </h1>

        <div className="rounded-full border-2 border-[#3e2226] bg-[#fef08a] p-3">
          <Smartphone className="h-8 w-8 text-[#5a3d28]" />
        </div>

        <h2 className="font-sans text-base font-bold text-[#3e2226]">
          {isPt ? 'Em breve no celular!' : 'Coming soon to mobile!'}
        </h2>

        <p className="font-sans text-sm leading-relaxed text-[#5c3627]">
          {isPt
            ? 'O jogo ainda não está disponível para celular, mas estamos trabalhando o mais rápido possível para implementar isso! Enquanto isso, jogue pelo computador em yarville.com.'
            : "Yarville isn't available on mobile yet, but we're working as fast as possible to bring it to phones! In the meantime, play on a computer at yarville.com."}
        </p>

        <a
          href="https://www.instagram.com/yarville_"
          target="_blank"
          rel="noopener noreferrer"
          className="pixel-btn w-full py-2.5 px-4 flex items-center justify-center gap-2 text-xs font-bold cursor-pointer"
        >
          <Camera className="w-4 h-4 text-[#c13584]" />
          <span>
            {isPt ? 'Acompanhar novidades no @yarville_' : 'Follow updates on @yarville_'}
          </span>
        </a>
      </div>
    </div>
  );
}
