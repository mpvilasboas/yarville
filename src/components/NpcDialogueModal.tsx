import { useEffect } from 'react';
import { Briefcase, CheckCircle2, Gift, Heart, Lock, Mail, MessageSquare, Smile, X, Zap } from 'lucide-react';
import { GIFT_CATALOG } from '../data/catalog';
import { getCatalogItemText, type Language, TEXT } from '../i18n/translations';
import type { DialogueState } from '../types/game';
import { PortraitCanvas } from './PortraitCanvas';

interface NpcDialogueModalProps {
  lang: Language;
  dialogue: DialogueState;
  giftsInventory: Record<string, number>;
  onCompleteQuest?: () => void;
  onGetHired?: () => void;
  onGetHiredOffice?: () => void;
  onStartMailQuest?: () => void;
  onDeliverMail?: () => void;
  onAcceptMayorChallenge?: () => void;
  onSellWood?: () => void;
  onDeliverEggs?: () => void;
  onPet?: () => void;
  onTalk?: () => void;
  onFlirt?: () => void;
  onGiveGift: (giftId: string) => void;
  onClose: () => void;
}

export function NpcDialogueModal({
  lang,
  dialogue,
  giftsInventory,
  onCompleteQuest,
  onGetHired,
  onGetHiredOffice,
  onStartMailQuest,
  onDeliverMail,
  onAcceptMayorChallenge,
  onSellWood,
  onDeliverEggs,
  onPet,
  onTalk,
  onFlirt,
  onGiveGift,
  onClose,
}: NpcDialogueModalProps) {
  const t = TEXT[lang];

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const ownedGifts = GIFT_CATALOG.filter((g) => (giftsInventory[g.id] ?? 0) > 0);

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-[#1e2136]/55 p-6"
      onClick={onClose}
    >
      <div
        className="pixel-panel w-full max-w-2xl p-4 flex flex-col gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b-2 border-[#cf9359] pb-2.5">
          <div>
            <h3 className="font-pixel-title font-bold text-sm text-[#3e2226]">
              {dialogue.npcName}
            </h3>
            <p className="font-pixel-body text-base text-[#6b3e2e]">{dialogue.npcRole}</p>
          </div>

          <div className="flex items-center gap-3">
            {!dialogue.petId && (
            <div className="flex flex-col gap-1 min-w-[150px] bg-[#cf9359]/30 px-2.5 py-1.5 border-2 border-[#6b3e2e]">
              <div className="flex flex-col gap-0.5">
                <div className="flex justify-between items-center text-[10px] font-bold text-[#295e3a]">
                  <span className="flex items-center gap-1">
                    <Smile className="w-3 h-3" />
                    <span>{t.friendship}</span>
                  </span>
                  <span>{Math.min(100, dialogue.relation.friendship)}%</span>
                </div>
                <div className="w-full h-2 bg-[#3e2226] p-0.5">
                  <div
                    className="h-full bg-[#5ba24c]"
                    style={{ width: `${Math.min(100, Math.max(0, dialogue.relation.friendship))}%` }}
                  />
                </div>
              </div>
              {dialogue.romanceable && (
                <div className="flex flex-col gap-0.5">
                  <div className="flex justify-between items-center text-[10px] font-bold text-[#852844]">
                    <span className="flex items-center gap-1">
                      <Heart className="w-3 h-3" />
                      <span>{t.romance}</span>
                    </span>
                    <span>{Math.min(100, dialogue.relation.romance)}%</span>
                  </div>
                  <div className="w-full h-2 bg-[#3e2226] p-0.5">
                    <div
                      className="h-full bg-[#eb7a6c]"
                      style={{ width: `${Math.min(100, Math.max(0, dialogue.relation.romance))}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
            )}
            <button onClick={onClose} className="pixel-btn p-1.5 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <PortraitCanvas npcId={dialogue.npcId} petId={dialogue.petId} size={72} />
          <p className="font-pixel-body text-xl leading-snug text-[#3e2226] flex-1">
            &ldquo;{dialogue.text}&rdquo;
          </p>
        </div>

        {dialogue.questOffer && (
          <div className="bg-[#cf9359]/30 border-2 border-[#6b3e2e] p-2.5 text-xs">
            <div className="font-bold text-[#3e2226] mb-0.5">
              {t.mission}: {dialogue.questOffer.title}
            </div>
            <div className="font-pixel-body text-base text-[#6b3e2e]">
              {dialogue.questOffer.objectiveText}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {dialogue.canGetHired && onGetHired && (
            <button
              onClick={onGetHired}
              className="pixel-btn px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>{t.takeCoffeeJob}</span>
            </button>
          )}

          {dialogue.canGetHiredOffice && onGetHiredOffice && (
            <button
              onClick={onGetHiredOffice}
              className="pixel-btn px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer bg-[#5da0c9] text-white"
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>
                {lang === 'pt-BR'
                  ? 'Aceitar Trabalho de Segurança'
                  : 'Accept City Security Job'}
              </span>
            </button>
          )}

          {dialogue.canDeliverMail && onDeliverMail && (
            <button
              onClick={onDeliverMail}
              className="pixel-btn px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer bg-[#f5cc2e]"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{lang === 'pt-BR' ? 'Entregar Carta' : 'Deliver Letter'}</span>
            </button>
          )}

          {dialogue.canStartMailQuest && onStartMailQuest && (
            <button
              onClick={onStartMailQuest}
              className="pixel-btn px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer bg-[#f5cc2e]"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>
                {lang === 'pt-BR'
                  ? 'Aceitar Missão dos Correios (+$200)'
                  : 'Start Mail Quest (+$200)'}
              </span>
            </button>
          )}

          {dialogue.canSellWood && onSellWood && (
            <button
              onClick={onSellWood}
              disabled={(dialogue.woodCount ?? 0) <= 0}
              className={`px-3 py-1.5 text-xs font-bold border-2 border-[#3e2226] flex items-center gap-1.5 ${
                (dialogue.woodCount ?? 0) > 0
                  ? 'pixel-btn cursor-pointer bg-[#92c956]'
                  : 'bg-[#e6dcc8] text-[#8c7a6b] cursor-not-allowed'
              }`}
            >
              <span>
                {(dialogue.woodCount ?? 0) > 0
                  ? lang === 'pt-BR'
                    ? `Vender ${dialogue.woodCount} Madeira(s) (+$${(dialogue.woodCount ?? 0) * 5})`
                    : `Sell ${dialogue.woodCount} Logs (+$${(dialogue.woodCount ?? 0) * 5})`
                  : lang === 'pt-BR'
                  ? 'Vender Madeiras (Sem madeiras no inventário)'
                  : 'Sell Logs (No logs in inventory)'}
              </span>
            </button>
          )}

          {dialogue.canDeliverEggs && onDeliverEggs && (
            <button
              onClick={onDeliverEggs}
              disabled={(dialogue.eggsCount ?? 0) < 6}
              className={`px-3 py-1.5 text-xs font-bold border-2 border-[#3e2226] flex items-center gap-1.5 ${
                (dialogue.eggsCount ?? 0) >= 6
                  ? 'pixel-btn cursor-pointer bg-[#92c956]'
                  : 'bg-[#e6dcc8] text-[#8c7a6b] cursor-not-allowed'
              }`}
            >
              <span>
                {(dialogue.eggsCount ?? 0) >= 6
                  ? lang === 'pt-BR'
                    ? 'Entregar 6 Ovos para a Primeira-Dama (+$100)'
                    : 'Deliver 6 Eggs to First Lady (+$100)'
                  : lang === 'pt-BR'
                  ? `Entregar Todos os Ovos (${dialogue.eggsCount ?? 0}/6)`
                  : `Deliver All Eggs (${dialogue.eggsCount ?? 0}/6)`}
              </span>
            </button>
          )}

          {dialogue.canAcceptMayorChallenge && onAcceptMayorChallenge && (
            <button
              onClick={onAcceptMayorChallenge}
              className="pixel-btn px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer bg-[#92c956]"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>
                {lang === 'pt-BR'
                  ? 'Aceitar Desafio de Prefeito'
                  : 'Accept Mayoral Challenge'}
              </span>
            </button>
          )}

          {(dialogue.canGetHired ||
            dialogue.canGetHiredOffice ||
            dialogue.canStartMailQuest ||
            dialogue.canAcceptMayorChallenge) && (
            <button
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-bold border-2 border-[#3e2226] bg-[#e6dcc8] text-[#3e2226] hover:bg-[#d8cbb2] cursor-pointer"
            >
              {lang === 'pt-BR' ? 'Agora não' : 'Not Now'}
            </button>
          )}

          {dialogue.canCompleteQuest && onCompleteQuest && (
            <button
              onClick={onCompleteQuest}
              className="pixel-btn px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{t.completeMission}</span>
            </button>
          )}

          {dialogue.petId && onPet && (
            <button
              onClick={onPet}
              className="pixel-btn px-4 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer text-[#852844]"
            >
              <Heart className="w-3.5 h-3.5 fill-current" />
              <span>{lang === 'pt-BR' ? 'Fazer carinho' : 'Pet'}</span>
            </button>
          )}

          {!dialogue.petId && onTalk && (
            <button
              onClick={onTalk}
              disabled={Boolean(dialogue.relation.talkedToday)}
              className={`px-3 py-1.5 text-xs font-bold border-2 border-[#3e2226] flex items-center gap-1.5 ${
                !dialogue.relation.talkedToday
                  ? 'pixel-btn cursor-pointer'
                  : 'bg-[#e6dcc8] text-[#8c7a6b] cursor-not-allowed'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span className="flex items-center gap-1.5">
                {dialogue.relation.talkedToday ? (
                  lang === 'pt-BR' ? (
                    'Conversou Hoje'
                  ) : (
                    'Talked Today'
                  )
                ) : (
                  <>
                    <span>{lang === 'pt-BR' ? 'Conversar' : 'Talk'}</span>
                    <span
                      className="inline-flex items-center gap-0.5 text-[#295e3a]"
                      title={lang === 'pt-BR' ? 'Aumenta Amizade' : 'Increases Friendship'}
                    >
                      +<Smile className="w-3.5 h-3.5" />
                    </span>
                    <span
                      className="inline-flex items-center gap-0.5 text-[#b56a00]"
                      title={lang === 'pt-BR' ? 'Gasta Energia' : 'Uses Energy'}
                    >
                      -<Zap className="w-3.5 h-3.5" />
                    </span>
                  </>
                )}
              </span>
            </button>
          )}

          {!dialogue.petId && dialogue.romanceable && onFlirt && (
            <button
              onClick={onFlirt}
              disabled={dialogue.relation.friendship < 50}
              className={`px-3 py-1.5 text-xs font-bold border-2 border-[#3e2226] flex items-center gap-1.5 ${
                dialogue.relation.friendship >= 50
                  ? 'pixel-btn cursor-pointer text-[#852844]'
                  : 'bg-[#e6dcc8] text-[#8c7a6b] cursor-not-allowed'
              }`}
            >
              {dialogue.relation.friendship >= 50 ? (
                <Heart className="w-3.5 h-3.5" />
              ) : (
                <Lock className="w-3.5 h-3.5" />
              )}
              <span className="flex items-center gap-1.5">
                {dialogue.relation.friendship >= 50 ? (
                  <>
                    <span>{t.flirt}</span>
                    <span
                      className="inline-flex items-center gap-0.5 text-[#852844]"
                      title={lang === 'pt-BR' ? 'Aumenta Romance' : 'Increases Romance'}
                    >
                      +<Heart className="w-3.5 h-3.5" />
                    </span>
                    <span
                      className="inline-flex items-center gap-0.5 text-[#b56a00]"
                      title={lang === 'pt-BR' ? 'Gasta Energia' : 'Uses Energy'}
                    >
                      -<Zap className="w-3.5 h-3.5" />
                    </span>
                  </>
                ) : lang === 'pt-BR' ? (
                  `${t.flirt} (50% Amizade)`
                ) : (
                  `${t.flirt} (50% Friendship)`
                )}
              </span>
            </button>
          )}

          {!dialogue.petId && !dialogue.relation.giftedToday && ownedGifts.length === 0 && (
            <button
              disabled
              className="px-3 py-1.5 text-xs font-bold border-2 border-[#3e2226] bg-[#e6dcc8] text-[#8c7a6b] flex items-center gap-1.5 cursor-not-allowed"
            >
              <Gift className="w-3.5 h-3.5" />
              <span>{lang === 'pt-BR' ? `${t.giveGift} (Sem presentes)` : `${t.giveGift} (No gifts)`}</span>
            </button>
          )}

          {!dialogue.petId && !dialogue.relation.giftedToday &&
            ownedGifts.map((gift) => {
              const gTxt = getCatalogItemText(gift.id, lang, gift.name, gift.description);
              return (
                <button
                  key={gift.id}
                  onClick={() => onGiveGift(gift.id)}
                  className="pixel-btn px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  title={`${gTxt.name}: +${gift.friendshipGain} ${lang === 'pt-BR' ? 'Amizade' : 'Friendship'}, +${gift.romanceGain} Romance`}
                >
                  <span>{gift.emoji}</span>
                  <span>
                    {gTxt.name} (x{giftsInventory[gift.id]}) · +{gift.friendshipGain}♥
                    {gift.romanceGain > 0 ? ` +${gift.romanceGain}❤` : ''}
                  </span>
                </button>
              );
            })}
        </div>
      </div>
    </div>
  );
}
