import { useEffect } from 'react';
import { Gift, Hand, Heart, Lock, MessageSquare, Sparkles } from 'lucide-react';
import { getNpcDisplay, type Language, TEXT } from '../i18n/translations';
import type { NpcContextMenuState } from '../types/game';

interface NpcContextMenuProps {
  lang: Language;
  menu: NpcContextMenuState;
  friendship: number;
  hasGifts: boolean;
  onSelectAction: (action: 'talk' | 'wave' | 'compliment' | 'flirt' | 'gift') => void;
  onClose: () => void;
}

export function NpcContextMenu({
  lang,
  menu,
  friendship,
  hasGifts,
  onSelectAction,
  onClose,
}: NpcContextMenuProps) {
  const t = TEXT[lang];
  const canFlirt = friendship >= 50;

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const left = Math.min(menu.screenX, window.innerWidth - 224);
  const top = Math.min(menu.screenY, window.innerHeight - 240);

  return (
    <div
      className="fixed inset-0 z-30"
      onClick={onClose}
      onContextMenu={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div
        className="pixel-panel fixed w-52 py-1 flex flex-col"
        style={{ left, top }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-3 py-1.5 border-b-2 border-[#3e2226] bg-[#cf9359]">
          <div className="text-xs font-bold text-[#3e2226]">{getNpcDisplay(menu.npcId, lang).name}</div>
          <div className="font-pixel-body text-sm text-[#3e2226]">{getNpcDisplay(menu.npcId, lang).role}</div>
        </div>

        <button
          type="button"
          onClick={() => onSelectAction('talk')}
          className="px-3 py-2 text-left text-xs font-bold hover:bg-[#fae078] flex items-center gap-2 cursor-pointer"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>{t.talkMissions}</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectAction('compliment')}
          className="px-3 py-2 text-left text-xs font-bold hover:bg-[#fae078] flex items-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#295e3a]" />
          <span>{t.compliment}</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectAction('flirt')}
          className={`px-3 py-2 text-left text-xs font-bold flex items-center gap-2 ${
            canFlirt
              ? 'hover:bg-[#fae078] cursor-pointer text-[#852844]'
              : 'text-[#8c7a6b] cursor-not-allowed bg-[#e6dcc8]/60'
          }`}
        >
          {canFlirt ? <Heart className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
          <span>
            {canFlirt
              ? t.flirt
              : lang === 'pt-BR'
              ? `${t.flirt} (50% Amizade)`
              : `${t.flirt} (50% Friendship)`}
          </span>
        </button>

        <button
          type="button"
          onClick={() => hasGifts && onSelectAction('gift')}
          disabled={!hasGifts}
          className={`px-3 py-2 text-left text-xs font-bold flex items-center gap-2 ${
            hasGifts
              ? 'hover:bg-[#fae078] cursor-pointer'
              : 'text-[#8c7a6b] cursor-not-allowed bg-[#e6dcc8]/60'
          }`}
        >
          <Gift className={`w-3.5 h-3.5 ${hasGifts ? 'text-[#ab6527]' : 'text-[#8c7a6b]'}`} />
          <span>
            {hasGifts
              ? t.giveGift
              : lang === 'pt-BR'
              ? `${t.giveGift} (0)`
              : `${t.giveGift} (0)`}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectAction('wave')}
          className="px-3 py-2 text-left text-xs font-bold hover:bg-[#fae078] flex items-center gap-2 cursor-pointer"
        >
          <Hand className="w-3.5 h-3.5" />
          <span>{t.wave}</span>
        </button>
      </div>
    </div>
  );
}
