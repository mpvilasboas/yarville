import { useEffect, useRef, useState } from 'react';
import { Coins, Heart, Smile, X, Zap } from 'lucide-react';
import { FOOD_CATALOG, GIFT_CATALOG } from '../data/catalog';
import { getCatalogItemText, type Language, TEXT } from '../i18n/translations';
import { type HotbarItemId, createCharacterSprite } from '../phaser/PixelArtAtlas';
import type { AvatarAppearance } from '../types/game';
import { ITEM_LABELS_BY_LANG, PixelItemIcon } from './InventoryBar';

interface InventoryModalProps {
  lang: Language;
  avatar: AvatarAppearance;
  coins: number;
  energy: number;
  shiftsCompleted: number;
  bikeOwned?: boolean;
  hasFishingRod?: boolean;
  hasScythe?: boolean;
  hasAxe?: boolean;
  itemCounts: Partial<Record<HotbarItemId, number>>;
  foodInventory?: Record<string, number>;
  giftsInventory?: Record<string, number>;
  hotbarSlots: Array<HotbarItemId | null>;
  onUpdateHotbar: (nextSlots: Array<HotbarItemId | null>) => void;
  onConsumeFood?: (foodId: string) => void;
  onClose: () => void;
}

export function InventoryModal({
  lang,
  avatar,
  coins,
  energy,
  shiftsCompleted,
  bikeOwned,
  hasFishingRod,
  hasScythe,
  hasAxe,
  itemCounts,
  foodInventory,
  giftsInventory,
  hotbarSlots,
  onUpdateHotbar,
  onConsumeFood,
  onClose,
}: InventoryModalProps) {
  const [selectedBagItem, setSelectedBagItem] = useState<HotbarItemId | null>(null);
  const charRef = useRef<HTMLCanvasElement>(null);
  const t = TEXT[lang];
  const labels = ITEM_LABELS_BY_LANG[lang];

  useEffect(() => {
    const c = charRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, c.width, c.height);
    const spr = createCharacterSprite(avatar, 'down', 0);
    ctx.drawImage(spr, 0, 0, c.width, c.height);
  }, [avatar]);

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [onClose]);

  const ownedItems: HotbarItemId[] = ['apt_key', 'espresso', 'city_map'];
  if (hasFishingRod) ownedItems.push('fishing_rod');
  if (hasScythe) ownedItems.push('scythe');
  if (hasAxe) ownedItems.push('axe');
  if ((itemCounts.egg ?? 0) > 0) ownedItems.push('egg');
  if ((itemCounts.milk ?? 0) > 0) ownedItems.push('milk');
  if ((itemCounts.coffee_bean ?? 0) > 0) ownedItems.push('coffee_bean');
  if ((itemCounts.wood ?? 0) > 0) ownedItems.push('wood');
  if ((itemCounts.fish ?? 0) > 0) ownedItems.push('fish');
  if ((itemCounts.gift_box ?? 0) > 0) ownedItems.push('gift_box');
  if (bikeOwned) ownedItems.push('bike_bell');

  const handleAssignSlot = (slotIdx: number) => {
    const next = [...hotbarSlots];
    if (selectedBagItem) {
      const prevIdx = next.indexOf(selectedBagItem);
      if (prevIdx !== -1) next[prevIdx] = null;
      next[slotIdx] = selectedBagItem;
      onUpdateHotbar(next);
      setSelectedBagItem(null);
    } else if (next[slotIdx]) {
      next[slotIdx] = null;
      onUpdateHotbar(next);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#1e2136]/65 p-4"
      onClick={onClose}
    >
      <div
        className="pixel-panel w-full max-w-lg max-h-[90dvh] overflow-y-auto p-4 flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-2 border-[#cf9359] pb-2">
          <h2 className="font-pixel-title font-bold text-sm text-[#3e2226]">
            {t.inventoryTitle}
          </h2>
          <button onClick={onClose} className="pixel-btn p-1.5 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-4 bg-[#cf9359]/25 border-2 border-[#6b3e2e] p-3">
          <div className="pixel-slot w-16 h-24 flex items-center justify-center shrink-0">
            <canvas
              ref={charRef}
              width={48}
              height={96}
              style={{ imageRendering: 'pixelated' }}
            />
          </div>
          <div className="flex flex-col gap-1 text-xs">
            <div className="font-bold text-sm text-[#3e2226]">{avatar.name}</div>
            <div className="flex items-center gap-1.5 font-bold text-[#ab6527]">
              <Coins className="w-3.5 h-3.5" />
              <span>${coins}</span>
            </div>
            <div className="font-pixel-body text-base text-[#6b3e2e]">
              HP: 100% · EN: {energy}% · {t.shifts}: {shiftsCompleted}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="text-xs font-bold text-[#3e2226]">
            {t.yourObjects} {selectedBagItem ? `— ${t.pickSlotFor} ${labels[selectedBagItem]}` : `— ${t.clickToEquip}`}
          </div>
          <div className="grid grid-cols-5 gap-2">
            {ownedItems.map((itemId) => {
              const isSelected = selectedBagItem === itemId;
              return (
                <button
                  key={itemId}
                  type="button"
                  onClick={() => setSelectedBagItem(isSelected ? null : itemId)}
                  className={`p-2 flex flex-col items-center gap-1 cursor-pointer ${
                    isSelected ? 'pixel-slot-active' : 'pixel-slot'
                  }`}
                >
                  <div className="relative">
                    <PixelItemIcon itemId={itemId} size={32} />
                    {(itemCounts[itemId] ?? 0) > 0 && (
                      <span className="absolute -bottom-1 -right-1 text-[9px] font-bold bg-[#fae078] border border-[#3e2226] px-1 leading-tight">
                        {itemCounts[itemId]}
                      </span>
                    )}
                  </div>
                  <span className="text-[9px] font-bold text-center leading-tight text-[#3e2226]">
                    {labels[itemId]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-1.5 border-t-2 border-[#cf9359] pt-3">
          <div className="text-[11px] font-bold text-[#6b3e2e]">
            {lang === 'pt-BR' ? 'Comidas na Mochila (clique para consumir)' : 'Food in Bag (click to eat)'}
          </div>
          {(() => {
            const ownedFoods = FOOD_CATALOG.filter((f) => (foodInventory?.[f.id] ?? 0) > 0);
            if (ownedFoods.length === 0) {
              return (
                <div className="text-[11px] text-[#6b3e2e]/80 italic">
                  {lang === 'pt-BR'
                    ? 'Nenhuma comida no inventário. Compre no Mercado!'
                    : 'No food in your inventory. Buy some at the Market!'}
                </div>
              );
            }
            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {ownedFoods.map((food) => {
                  const qty = foodInventory?.[food.id] ?? 0;
                  const txt = getCatalogItemText(food.id, lang, food.name, food.description);
                  const energyGain = Math.max(food.healthRestore, food.hungerRestore);
                  return (
                    <div
                      key={food.id}
                      className="flex items-center justify-between gap-2 border-2 border-[#6b3e2e] bg-[#cf9359]/20 px-2.5 py-1.5"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-lg shrink-0">{food.emoji}</span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#3e2226] truncate">
                            {txt.name} <span className="text-[#ab6527]">x{qty}</span>
                          </div>
                          <div className="flex items-center gap-0.5 text-[10px] font-bold text-[#295e3a]">
                            <Zap className="w-3 h-3" />
                            <span>+{energyGain}% {lang === 'pt-BR' ? 'Energia' : 'Energy'}</span>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onConsumeFood?.(food.id)}
                        className="pixel-btn px-2.5 py-1 text-[11px] font-bold shrink-0 cursor-pointer"
                      >
                        {lang === 'pt-BR' ? 'Comer' : 'Eat'}
                      </button>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </div>

        <div className="flex flex-col gap-1.5 border-t-2 border-[#cf9359] pt-3">
          <div className="text-[11px] font-bold text-[#6b3e2e]">
            {lang === 'pt-BR' ? 'Presentes na Mochila (entregue conversando com NPCs)' : 'Gifts in Bag (give when talking to NPCs)'}
          </div>
          {(() => {
            const ownedGifts = GIFT_CATALOG.filter((g) => (giftsInventory?.[g.id] ?? 0) > 0);
            if (ownedGifts.length === 0) {
              return (
                <div className="text-[11px] text-[#6b3e2e]/80 italic">
                  {lang === 'pt-BR'
                    ? 'Nenhum presente no inventário. Compre no Mercado!'
                    : 'No gifts in your inventory. Buy some at the Market!'}
                </div>
              );
            }
            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {ownedGifts.map((gift) => {
                  const qty = giftsInventory?.[gift.id] ?? 0;
                  const txt = getCatalogItemText(gift.id, lang, gift.name, gift.description);
                  return (
                    <div
                      key={gift.id}
                      className="flex items-center justify-between gap-2 border-2 border-[#6b3e2e] bg-[#cf9359]/20 px-2.5 py-1.5"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-lg shrink-0">{gift.emoji}</span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#3e2226] truncate">
                            {txt.name} <span className="text-[#ab6527]">x{qty}</span>
                          </div>
                          <div className="flex items-center gap-2 text-[10px] font-bold">
                            <span className="flex items-center gap-0.5 text-[#2b4570]">
                              <Smile className="w-3 h-3" /> +{gift.friendshipGain}
                            </span>
                            {gift.romanceGain > 0 && (
                              <span className="flex items-center gap-0.5 text-[#7a333d]">
                                <Heart className="w-3 h-3" /> +{gift.romanceGain}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </div>

        <div className="flex flex-col gap-1.5 border-t-2 border-[#cf9359] pt-3">
          <div className="text-[11px] font-bold text-[#6b3e2e]">{t.hotbarAssign}</div>
          <div className="flex items-center gap-2">
            {hotbarSlots.map((itemId, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleAssignSlot(idx)}
                className={`relative w-12 h-12 flex items-center justify-center cursor-pointer ${
                  selectedBagItem ? 'pixel-slot-active' : 'pixel-slot'
                }`}
              >
                <span className="absolute top-0.5 left-1 text-[9px] font-bold text-[#3e2226]">
                  {idx + 1}
                </span>
                {itemId && <PixelItemIcon itemId={itemId} size={30} />}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
