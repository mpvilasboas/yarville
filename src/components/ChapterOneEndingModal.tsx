import { Award, Camera, CheckCircle2, Sparkles } from 'lucide-react';
import type { Language } from '../i18n/translations';

interface ChapterOneEndingModalProps {
  lang: Language;
  playerName: string;
  day: number;
  coins: number;
  reputation: number;
  onContinue: () => void;
}

export function ChapterOneEndingModal({
  lang,
  playerName,
  day,
  coins,
  reputation,
  onContinue,
}: ChapterOneEndingModalProps) {
  const isPt = lang === 'pt-BR';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1e2136]/80 p-4 backdrop-blur-xs">
      <div className="pixel-panel w-full max-w-lg p-6 text-center flex flex-col items-center gap-4">
        <div className="flex items-center gap-2 rounded-full border-2 border-[#3e2226] bg-[#fef08a] px-3 py-1 text-xs font-bold text-[#713f12]">
          <Sparkles className="h-4 w-4" />
          <span>{isPt ? 'YARVILLE · v1.0 CONCLUÍDA' : 'YARVILLE · v1.0 COMPLETE'}</span>
        </div>

        <Award className="h-12 w-12 text-[#b45309]" />

        <h2 className="font-pixel-title text-2xl font-bold text-[#3e2226]">
          {isPt ? 'Fim do Capítulo 1!' : 'End of Chapter 1!'}
        </h2>

        <p className="font-pixel-body text-base leading-relaxed text-[#5c3627]">
          {isPt
            ? `Parabéns, ${playerName}! Você concluiu todas as missões do Capítulo 1, conquistou os moradores de Yarville e provou seu valor para o Prefeito Matt e a Primeira-Dama Well.`
            : `Congratulations, ${playerName}! You completed every Chapter 1 mission, won over Yarville's residents, and proved your worth to Mayor Matt and First Lady Well.`}
        </p>

        <div className="grid w-full grid-cols-3 gap-2 rounded-lg border-2 border-[#3e2226] bg-[#f8ecd1] p-3 text-xs font-bold text-[#3e2226]">
          <div>
            <div className="text-[10px] text-[#6b3e2e]">{isPt ? 'DIA' : 'DAY'}</div>
            <div className="text-base">{day}</div>
          </div>
          <div>
            <div className="text-[10px] text-[#6b3e2e]">{isPt ? 'MOEDAS' : 'COINS'}</div>
            <div className="text-base">${coins}</div>
          </div>
          <div>
            <div className="text-[10px] text-[#6b3e2e]">{isPt ? 'REPUTAÇÃO' : 'REPUTATION'}</div>
            <div className="text-base">{reputation}</div>
          </div>
        </div>

        <div className="w-full rounded-lg border-2 border-[#3e2226]/40 bg-[#f4e4c1] p-3 text-left text-xs text-[#4a2b1d] flex flex-col gap-2">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#295e3a] mt-0.5" />
            <span>
              {isPt
                ? 'Muito obrigado por ter jogado o Capítulo 1 de Yarville! Não esqueça de seguir o Instagram de Yarville para saber quando as próximas missões e o Capítulo 2 estarão disponíveis!'
                : 'Thank you so much for playing Chapter 1 of Yarville! Don’t forget to follow Yarville on Instagram to know when the next missions and Chapter 2 are available!'}
            </span>
          </div>
          <a
            href="https://www.instagram.com/yarville_"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 font-bold text-[#6b3e2e] pl-6 underline hover:text-[#3e2226]"
          >
            <Camera className="h-3.5 w-3.5 text-[#c13584]" />
            <span>Instagram: @yarville_</span>
          </a>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="pixel-btn w-full py-3 text-sm font-bold cursor-pointer"
        >
          {isPt ? 'Continuar Explorando Yarville' : 'Continue Exploring Yarville'}
        </button>
      </div>
    </div>
  );
}
