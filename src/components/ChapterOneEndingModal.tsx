import { Award, Camera, CheckCircle2, Heart, Sparkles } from 'lucide-react';
import type { Language } from '../i18n/translations';

const DONATION_URL =
  import.meta.env.VITE_DONATION_URL || 'https://link.mercadopago.com.br/yarville';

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1e2136]/80 p-3 sm:p-4 sm:backdrop-blur-xs overflow-y-auto">
      <div className="pixel-panel w-full max-w-xl p-4 sm:p-6 text-center flex flex-col items-center gap-2.5 sm:gap-4 max-h-[94dvh] overflow-y-auto touch-pan-y overscroll-contain my-auto">
        <div className="flex items-center gap-2 rounded-full border-2 border-[#3e2226] bg-[#fef08a] px-3 py-0.5 sm:py-1 text-[10px] sm:text-xs font-bold text-[#713f12]">
          <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          <span>{isPt ? 'YARVILLE · v1.0 CONCLUÍDA' : 'YARVILLE · v1.0 COMPLETE'}</span>
        </div>

        <Award className="h-8 w-8 sm:h-12 sm:w-12 text-[#b45309] shrink-0" />

        <h2 className="font-pixel-title text-lg sm:text-2xl font-bold text-[#3e2226]">
          {isPt ? 'Fim do Capítulo 1!' : 'End of Chapter 1!'}
        </h2>

        <p className="font-pixel-body text-sm sm:text-base leading-snug sm:leading-relaxed text-[#5c3627]">
          {isPt
            ? `Parabéns, ${playerName}! Você concluiu todas as missões do Capítulo 1, conquistou os moradores de Yarville e provou seu valor para o Prefeito Matt e a Primeira-Dama Well.`
            : `Congratulations, ${playerName}! You completed every Chapter 1 mission, won over Yarville's residents, and proved your worth to Mayor Matt and First Lady Well.`}
        </p>

        <div className="grid w-full grid-cols-3 gap-2 rounded-lg border-2 border-[#3e2226] bg-[#f8ecd1] p-2 sm:p-3 text-xs font-bold text-[#3e2226]">
          <div>
            <div className="text-[9px] sm:text-[10px] text-[#6b3e2e]">{isPt ? 'DIA' : 'DAY'}</div>
            <div className="text-sm sm:text-base">{day}</div>
          </div>
          <div>
            <div className="text-[9px] sm:text-[10px] text-[#6b3e2e]">{isPt ? 'MOEDAS' : 'COINS'}</div>
            <div className="text-sm sm:text-base">${coins}</div>
          </div>
          <div>
            <div className="text-[9px] sm:text-[10px] text-[#6b3e2e]">{isPt ? 'REPUTAÇÃO' : 'REPUTATION'}</div>
            <div className="text-sm sm:text-base">{reputation}</div>
          </div>
        </div>

        <div className="w-full rounded-lg border-2 border-[#3e2226]/40 bg-[#f4e4c1] p-2.5 sm:p-3 text-left text-[11px] sm:text-xs text-[#4a2b1d] flex flex-col gap-1.5 sm:gap-2">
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

        <div className="w-full rounded-lg border-2 border-[#b45309]/50 bg-[#fef3c7] p-2.5 sm:p-3 text-left text-[11px] sm:text-xs text-[#4a2b1d] flex flex-col gap-2">
          <div className="flex items-start gap-2">
            <Heart className="h-4 w-4 shrink-0 text-[#c13584] mt-0.5" />
            <span>
              {isPt
                ? 'Se você gostou do jogo e deseja ver mais, ajude o desenvolvedor com uma doação simbólica para que os capítulos 2, 3 e 4 sejam desenvolvidos mais rápidos.'
                : 'If you enjoyed the game and want to see more, support the developer with a symbolic donation so Chapters 2, 3, and 4 can be developed faster.'}
            </span>
          </div>
          {DONATION_URL && (
            <a
              href={DONATION_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="pixel-btn py-2 px-3 flex items-center justify-center gap-1.5 text-xs font-bold cursor-pointer bg-[#fae078]"
            >
              <Heart className="h-3.5 w-3.5 text-[#c13584]" />
              <span>{isPt ? 'Fazer Doação Simbólica' : 'Support Developer'}</span>
            </a>
          )}
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="pixel-btn w-full py-2.5 sm:py-3 text-xs sm:text-sm font-bold cursor-pointer"
        >
          {isPt ? 'Continuar Explorando Yarville' : 'Continue Exploring Yarville'}
        </button>
      </div>
    </div>
  );
}
