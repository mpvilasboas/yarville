import { useEffect, useState } from 'react';
import { ShoppingCart, X } from 'lucide-react';
import { CLOTHING_CATALOG, FOOD_CATALOG, GIFT_CATALOG } from '../data/catalog';
import { getCatalogItemText, type Language, TEXT } from '../i18n/translations';

export type MarketTab = 'food' | 'tools' | 'gifts' | 'upgrades' | 'outfits';

interface ShopModalProps {
  lang: Language;
  mode?: 'market' | 'tailor';
  initialTab?: MarketTab;
  coins: number;
  unlockedClothes: string[];
  bikeOwned?: boolean;
  bedUpgraded?: boolean;
  hasFishingRod?: boolean;
  hasScythe?: boolean;
  hasAxe?: boolean;
  fishToSell?: number;
  fishToSellValue?: number;
  eggsCount?: number;
  milkCount?: number;
  onBuyClothing: (clothId: string, price: number) => void;
  onBuyGift: (giftId: string, price: number) => void;
  onBuyFood?: (foodId: string, price: number) => void;
  onBuyTool?: (toolId: 'fishing_rod' | 'scythe' | 'axe', price: number) => void;
  onBuyUpgrade?: (upgradeId: 'bike' | 'bed', price: number) => void;
  onWorkStoreShift?: () => void;
  onSellFish?: () => void;
  onSellFarmProduce?: () => void;
  onClose: () => void;
}

export function ShopModal({
  lang,
  mode = 'market',
  initialTab,
  coins,
  unlockedClothes,
  bikeOwned,
  bedUpgraded,
  hasFishingRod,
  hasScythe,
  hasAxe,
  fishToSell = 0,
  fishToSellValue,
  eggsCount = 0,
  milkCount = 0,
  onBuyClothing,
  onBuyGift,
  onBuyFood,
  onBuyTool,
  onBuyUpgrade,
  onWorkStoreShift,
  onSellFish,
  onSellFarmProduce,
  onClose,
}: ShopModalProps) {
  const [activeTab, setActiveTab] = useState<MarketTab>(
    initialTab ?? (mode === 'tailor' ? 'outfits' : 'food')
  );
  const t = TEXT[lang];

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    } else {
      setActiveTab(mode === 'tailor' ? 'outfits' : 'food');
    }
  }, [initialTab, mode]);

  const TABS: Array<{ id: MarketTab; label: string }> =
    mode === 'tailor'
      ? [{ id: 'outfits', label: t.outfits }]
      : [
          { id: 'food', label: lang === 'pt-BR' ? 'Comidas' : 'Food' },
          { id: 'tools', label: lang === 'pt-BR' ? 'Ferramentas' : 'Tools' },
          { id: 'gifts', label: t.gifts },
          { id: 'upgrades', label: t.upgrades },
        ];

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const upgrades =
    lang === 'pt-BR'
      ? [
          {
            id: 'bike' as const,
            name: 'Bicicleta Urbana',
            price: 180,
            owned: Boolean(bikeOwned),
            description: 'Ande +45% mais rápido pelas ruas e calçadas da cidade.',
          },
          {
            id: 'bed' as const,
            name: 'Cama Ortopédica',
            price: 250,
            owned: Boolean(bedUpgraded),
            description: 'Melhora a cama do seu apartamento para recuperar 100% da Energia.',
          },
        ]
      : [
          {
            id: 'bike' as const,
            name: 'City Bicycle',
            price: 180,
            owned: Boolean(bikeOwned),
            description: 'Ride +45% faster across city streets and sidewalks.',
          },
          {
            id: 'bed' as const,
            name: 'Orthopedic Bed',
            price: 250,
            owned: Boolean(bedUpgraded),
            description: 'Upgrades your apartment bed for full 100% Energy recovery.',
          },
        ];

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#1e2136]/65 p-4"
      onClick={onClose}
    >
      <div
        className="pixel-panel w-full max-w-3xl max-h-[82vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b-2 border-[#3e2226] bg-[#cf9359]">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-[#3e2226]" />
            <h2 className="font-pixel-title font-bold text-sm text-[#3e2226]">
              {mode === 'tailor'
                ? lang === 'pt-BR'
                  ? 'Loja de Costura da Gina'
                  : "Gina's Sewing Shop"
                : t.cityMarket}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {mode === 'market' && (eggsCount > 0 || milkCount > 0) && onSellFarmProduce && (
              <button
                onClick={onSellFarmProduce}
                className="pixel-btn px-3 py-1.5 text-xs font-bold cursor-pointer bg-[#fae078]"
              >
                {eggsCount > 0 && milkCount > 0
                  ? lang === 'pt-BR'
                    ? `Vender Ovos e Leite (+$${eggsCount * 15 + milkCount * 25})`
                    : `Sell Eggs & Milk (+$${eggsCount * 15 + milkCount * 25})`
                  : milkCount > 0
                  ? lang === 'pt-BR'
                    ? `Vender ${milkCount} Leite(s) (+$${milkCount * 25})`
                    : `Sell ${milkCount} Milk (+$${milkCount * 25})`
                  : lang === 'pt-BR'
                  ? `Vender ${eggsCount} Ovo(s) (+$${eggsCount * 15})`
                  : `Sell ${eggsCount} Egg(s) (+$${eggsCount * 15})`}
              </button>
            )}
            {mode === 'market' && fishToSell > 0 && onSellFish && (
              <button
                onClick={onSellFish}
                className="pixel-btn px-3 py-1.5 text-xs font-bold cursor-pointer bg-[#92c956]"
              >
                {lang === 'pt-BR'
                  ? `Vender ${fishToSell} Peixe(s) (+$${fishToSellValue ?? fishToSell * 35})`
                  : `Sell ${fishToSell} Fish (+$${fishToSellValue ?? fishToSell * 35})`}
              </button>
            )}
            {mode === 'market' && onWorkStoreShift && (
              <button
                onClick={onWorkStoreShift}
                className="pixel-btn px-3 py-1.5 text-xs font-bold cursor-pointer"
              >
                {t.workCashier}
              </button>
            )}
            <div className="pixel-panel px-2.5 py-1 text-xs font-bold tabular-nums">
              ${coins}
            </div>
            <button onClick={onClose} className="pixel-btn p-1.5 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex gap-1.5 px-4 py-2.5 border-b-2 border-[#cf9359] bg-[#f5eedc]">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 text-xs font-bold border-2 border-[#3e2226] cursor-pointer ${
                activeTab === tab.id ? 'bg-[#fae078] text-[#3e2226]' : 'bg-[#cf9359]/50 text-[#3e2226]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {activeTab === 'food' &&
            FOOD_CATALOG.map((food) => {
              const canAfford = coins >= food.price;
              const txt = getCatalogItemText(food.id, lang, food.name, food.description);
              return (
                <div
                  key={food.id}
                  className="bg-[#cf9359]/25 border-2 border-[#6b3e2e] p-3 flex flex-col justify-between gap-3"
                >
                  <div>
                    <h3 className="font-bold text-xs text-[#3e2226]">
                      {food.emoji} {txt.name}
                    </h3>
                    <p className="font-pixel-body text-base text-[#6b3e2e] mt-1">
                      {txt.desc}
                    </p>
                    <p className="text-[11px] font-bold text-[#295e3a] mt-1">
                      +{food.hungerRestore} {lang === 'pt-BR' ? 'Fome' : 'Hunger'} / +{food.healthRestore}{' '}
                      {lang === 'pt-BR' ? 'Energia' : 'Energy'}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#cf9359]">
                    <span className="text-xs font-bold text-[#ab6527]">${food.price}</span>
                    <button
                      disabled={!canAfford}
                      onClick={() => onBuyFood?.(food.id, food.price)}
                      className={`px-3 py-1 text-xs font-bold border-2 border-[#3e2226] ${
                        canAfford ? 'pixel-btn cursor-pointer' : 'bg-[#cfc5cd] text-[#5f5a75] cursor-not-allowed'
                      }`}
                    >
                      {t.buy}
                    </button>
                  </div>
                </div>
              );
            })}

          {activeTab === 'tools' &&
            [
              {
                id: 'fishing_rod' as const,
                emoji: '🎣',
                name: lang === 'pt-BR' ? 'Vara de Pescar' : 'Fishing Rod',
                price: 60,
                owned: Boolean(hasFishingRod),
                description:
                  lang === 'pt-BR'
                    ? 'Permite pescar no Lago Espelho usando o minigame de pesca.'
                    : 'Allows you to fish at Mirror Lake using the fishing minigame.',
              },
              {
                id: 'scythe' as const,
                emoji: '🪓',
                name: lang === 'pt-BR' ? 'Enxada Rural' : 'Rural Hoe',
                price: 50,
                owned: Boolean(hasScythe),
                description:
                  lang === 'pt-BR'
                    ? 'Ferramenta necessária para colher grãos de café no Cafezal Rural.'
                    : 'Tool required to harvest coffee beans at the Rural Coffee Field.',
              },
              {
                id: 'axe' as const,
                emoji: '🪵',
                name: lang === 'pt-BR' ? 'Machado' : 'Woodcutter Axe',
                price: 45,
                owned: Boolean(hasAxe),
                description:
                  lang === 'pt-BR'
                    ? 'Ferramenta necessária para cortar árvores e coletar madeira.'
                    : 'Tool required to chop trees and gather wood.',
              },
            ].map((tool) => {
              const canAfford = coins >= tool.price;
              return (
                <div
                  key={tool.id}
                  className="bg-[#cf9359]/25 border-2 border-[#6b3e2e] p-3 flex flex-col justify-between gap-3"
                >
                  <div>
                    <h3 className="font-bold text-xs text-[#3e2226]">
                      {tool.emoji} {tool.name}
                    </h3>
                    <p className="font-pixel-body text-base text-[#6b3e2e] mt-1">
                      {tool.description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#cf9359]">
                    <span className="text-xs font-bold text-[#ab6527]">
                      {tool.owned ? t.owned : `$${tool.price}`}
                    </span>
                    <button
                      disabled={tool.owned || !canAfford}
                      onClick={() => onBuyTool?.(tool.id, tool.price)}
                      className={`px-3 py-1 text-xs font-bold border-2 border-[#3e2226] ${
                        tool.owned
                          ? 'bg-[#92c956] text-[#224c3a]'
                          : canAfford
                          ? 'pixel-btn cursor-pointer'
                          : 'bg-[#cfc5cd] text-[#5f5a75] cursor-not-allowed'
                      }`}
                    >
                      {tool.owned ? t.owned : t.buy}
                    </button>
                  </div>
                </div>
              );
            })}

          {activeTab === 'upgrades' &&
            upgrades.map((up) => {
              const canAfford = coins >= up.price;
              return (
                <div
                  key={up.id}
                  className="bg-[#cf9359]/25 border-2 border-[#6b3e2e] p-3 flex flex-col justify-between gap-3"
                >
                  <div>
                    <h3 className="font-bold text-xs text-[#3e2226]">{up.name}</h3>
                    <p className="font-pixel-body text-base text-[#6b3e2e] mt-1">
                      {up.description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#cf9359]">
                    <span className="text-xs font-bold text-[#ab6527]">
                      {up.owned ? t.owned : `$${up.price}`}
                    </span>
                    <button
                      disabled={up.owned || !canAfford}
                      onClick={() => onBuyUpgrade?.(up.id, up.price)}
                      className={`px-3 py-1 text-xs font-bold border-2 border-[#3e2226] ${
                        up.owned
                          ? 'bg-[#92c956] text-[#224c3a]'
                          : canAfford
                          ? 'pixel-btn cursor-pointer'
                          : 'bg-[#cfc5cd] text-[#5f5a75] cursor-not-allowed'
                      }`}
                    >
                      {up.owned ? t.active : t.buy}
                    </button>
                  </div>
                </div>
              );
            })}

          {activeTab === 'outfits' &&
            CLOTHING_CATALOG.map((cloth) => {
              const owned = unlockedClothes.includes(cloth.id);
              const canAfford = coins >= cloth.price;
              const txt = getCatalogItemText(cloth.id, lang, cloth.name, cloth.description);
              return (
                <div
                  key={cloth.id}
                  className="bg-[#cf9359]/25 border-2 border-[#6b3e2e] p-3 flex flex-col justify-between gap-3"
                >
                  <div>
                    <h3 className="font-bold text-xs text-[#3e2226]">{txt.name}</h3>
                    <p className="font-pixel-body text-base text-[#6b3e2e] mt-1">
                      {txt.desc}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#cf9359]">
                    <span className="text-xs font-bold text-[#ab6527]">
                      {owned ? t.owned : `$${cloth.price}`}
                    </span>
                    <button
                      disabled={owned || !canAfford}
                      onClick={() => onBuyClothing(cloth.id, cloth.price)}
                      className={`px-3 py-1 text-xs font-bold border-2 border-[#3e2226] ${
                        owned
                          ? 'bg-[#92c956] text-[#224c3a]'
                          : canAfford
                          ? 'pixel-btn cursor-pointer'
                          : 'bg-[#cfc5cd] text-[#5f5a75] cursor-not-allowed'
                      }`}
                    >
                      {owned ? t.unlocked : t.buy}
                    </button>
                  </div>
                </div>
              );
            })}

          {activeTab === 'gifts' &&
            GIFT_CATALOG.map((gift) => {
              const canAfford = coins >= gift.price;
              const txt = getCatalogItemText(gift.id, lang, gift.name, gift.description);
              return (
                <div
                  key={gift.id}
                  className="bg-[#cf9359]/25 border-2 border-[#6b3e2e] p-3 flex flex-col justify-between gap-3"
                >
                  <div>
                    <h3 className="font-bold text-xs text-[#3e2226]">
                      {gift.emoji} {txt.name}
                    </h3>
                    <p className="font-pixel-body text-base text-[#6b3e2e] mt-1">
                      +{gift.friendshipGain} {t.friendship} / +{gift.romanceGain} {t.romance}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#cf9359]">
                    <span className="text-xs font-bold text-[#ab6527]">${gift.price}</span>
                    <button
                      disabled={!canAfford}
                      onClick={() => onBuyGift(gift.id, gift.price)}
                      className={`px-3 py-1 text-xs font-bold border-2 border-[#3e2226] ${
                        canAfford ? 'pixel-btn cursor-pointer' : 'bg-[#cfc5cd] text-[#5f5a75] cursor-not-allowed'
                      }`}
                    >
                      {t.buy}
                    </button>
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
