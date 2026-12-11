import { useState } from 'react';
import type { DialogueBeat } from '../data/dialogues';
import { type Language, TEXT } from '../i18n/translations';
import type { PlayerGender } from '../types/game';
import { PortraitCanvas } from './PortraitCanvas';

interface CutsceneModalProps {
  lang: Language;
  beats: DialogueBeat[];
  playerName: string;
  playerGender?: PlayerGender;
  onComplete: () => void;
}

export function CutsceneModal({
  lang,
  beats,
  playerName,
  playerGender = 'male',
  onComplete,
}: CutsceneModalProps) {
  const [index, setIndex] = useState(0);
  const [closingReply, setClosingReply] = useState<string | null>(null);
  const current = beats[index];
  if (!current) return null;

  const t = TEXT[lang];
  const isFem = playerGender === 'female';
  const formatText = (raw: string) =>
    raw
      .replaceAll('{playerName}', playerName || (lang === 'pt-BR' ? 'Cidadão' : 'Villager'))
      .replaceAll('{sucessor}', isFem ? 'minha sucessora' : 'meu sucessor')
      .replaceAll('{encarregado}', isFem ? 'encarregada' : 'encarregado')
      .replaceAll('{cidadao}', isFem ? 'uma verdadeira cidadã' : 'um verdadeiro cidadão')
      .replaceAll('{prefeito}', isFem ? 'prefeita' : 'prefeito')
      .replaceAll('{bemvindo}', isFem ? 'Bem-vinda' : 'Bem-vindo');
  const isLast = index + 1 >= beats.length;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#1e2136]/55 p-6">
      <div className="pixel-panel w-full max-w-2xl p-4 flex gap-4 items-center">
        <PortraitCanvas npcId={closingReply ? 'matt' : current.speakerId} size={88} />

        <div className="flex-1 flex flex-col gap-2 min-w-0">
          <div className="flex items-baseline justify-between border-b-2 border-[#cf9359] pb-1">
            <span className="font-pixel-title font-bold text-sm text-[#3e2226]">
              {closingReply ? (lang === 'pt-BR' ? 'Prefeito Matt' : 'Mayor Matt') : current.speakerName}
            </span>
            <span className="font-pixel-body text-base text-[#6b3e2e]">
              {closingReply ? (lang === 'pt-BR' ? 'Prefeito de Yarville' : 'Mayor of Yarville') : current.speakerTitle}
            </span>
          </div>

          <p className="font-pixel-body text-xl leading-snug text-[#3e2226]">
            &ldquo;{closingReply ? formatText(closingReply) : formatText(current.text)}&rdquo;
          </p>

          {closingReply ? (
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={onComplete}
                className="pixel-btn px-4 py-1.5 text-xs font-bold cursor-pointer"
              >
                {t.startChapter1}
              </button>
            </div>
          ) : current.choices ? (
            <div className="flex items-center gap-3 pt-1">
              {current.choices.map((ch, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setClosingReply(ch.replyText)}
                  className="pixel-btn px-5 py-1.5 text-xs font-bold cursor-pointer"
                >
                  {ch.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-between pt-1">
              <span className="text-[10px] font-bold text-[#6b3e2e]">
                {index + 1} / {beats.length}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (isLast) {
                    onComplete();
                  } else {
                    setIndex((i) => i + 1);
                  }
                }}
                className="pixel-btn px-4 py-1.5 text-xs font-bold cursor-pointer"
              >
                {t.next}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
