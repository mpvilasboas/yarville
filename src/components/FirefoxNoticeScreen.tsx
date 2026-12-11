import { useState } from 'react';
import { Check, Compass, Copy, Globe } from 'lucide-react';
import type { Language } from '../i18n/translations';

interface FirefoxNoticeScreenProps {
  lang: Language;
  onToggleLanguage: () => void;
  onContinueAnyway: () => void;
}

export function FirefoxNoticeScreen({
  lang,
  onToggleLanguage,
  onContinueAnyway,
}: FirefoxNoticeScreenProps) {
  const isPt = lang === 'pt-BR';
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard may be restricted in some contexts
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#1e2136]/85 p-5">
      <div className="pixel-panel w-full max-w-sm p-6 flex flex-col items-center gap-4 text-center max-h-[92dvh] overflow-y-auto">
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
          <Compass className="h-8 w-8 text-[#2b4570]" />
        </div>

        <h2 className="font-sans text-base font-bold text-[#3e2226]">
          {isPt ? 'Recomendamos o Google Chrome!' : 'Google Chrome Recommended!'}
        </h2>

        <p className="font-sans text-sm leading-relaxed text-[#5c3627]">
          {isPt
            ? 'O Firefox (Mozilla) no celular pode causar travamentos em Yarville. Para jogar com fluidez, abra o site no Google Chrome (ou Safari no iPhone).'
            : 'Firefox (Mozilla) on mobile may freeze or lag in Yarville. For the smoothest experience, please open the game in Google Chrome (or Safari on iPhone).'}
        </p>

        <button
          type="button"
          onClick={handleCopy}
          className="pixel-btn w-full py-2.5 px-4 flex items-center justify-center gap-2 text-xs font-bold cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-[#295e3a]" /> : <Copy className="w-4 h-4" />}
          <span>
            {copied
              ? isPt
                ? 'Link copiado!'
                : 'Link copied!'
              : isPt
              ? 'Copiar link para abrir no Chrome'
              : 'Copy link to open in Chrome'}
          </span>
        </button>

        <button
          type="button"
          onClick={onContinueAnyway}
          className="font-sans text-xs underline text-[#6b3e2e] hover:text-[#3e2226] cursor-pointer"
        >
          {isPt ? 'Continuar mesmo assim' : 'Continue anyway'}
        </button>
      </div>
    </div>
  );
}
