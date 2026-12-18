import { useEffect, useRef } from 'react';
import { Backpack } from 'lucide-react';
import { type Language, TEXT } from '../i18n/translations';
import { type HotbarItemId, createItemSprite } from '../phaser/PixelArtAtlas';

export const ITEM_LABELS_BY_LANG: Record<Language, Record<HotbarItemId, string>> = {
  en: {
    apt_key: 'Apartment Key',
    espresso: 'Travel Mug',
    city_map: 'City Map',
    gift_box: 'Gift Box',
    bike_bell: 'Bike Bell',
    fishing_rod: 'Fishing Rod',
    scythe: 'Rural Hoe',
    axe: 'Woodcutter Axe',
    egg: 'Fresh Egg',
    milk: 'Fresh Milk',
    coffee_bean: 'Coffee Beans',
    wood: 'Wood',
    fish: 'Fish',
  },
  'pt-BR': {
    apt_key: 'Chave do Apê',
    espresso: 'Caneca de Café',
    city_map: 'Mapa da Cidade',
    gift_box: 'Caixa de Presente',
    bike_bell: 'Campainha de Bike',
    fishing_rod: 'Vara de Pescar',
    scythe: 'Enxada Rural',
    axe: 'Machado',
    egg: 'Ovo Fresco',
    milk: 'Leite Fresco',
    coffee_bean: 'Grãos de Café',
    wood: 'Madeira',
    fish: 'Peixe',
  },
};

export function PixelItemIcon({
  itemId,
  size = 32,
}: {
  itemId: HotbarItemId;
  size?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, c.width, c.height);
    const spr = createItemSprite(itemId);
    ctx.drawImage(spr, 0, 0, c.width, c.height);
  }, [itemId]);

  return (
    <canvas
      ref={ref}
      width={size}
      height={size}
      style={{ imageRendering: 'pixelated' }}
    />
  );
}

interface InventoryBarProps {
  lang: Language;
  isMobile?: boolean;
  hotbarSlots: Array<HotbarItemId | null>;
  activeSlot: number;
  itemCounts: Partial<Record<HotbarItemId, number>>;
  onSelectSlot: (idx: number) => void;
  onOpenInventory: () => void;
}

export function InventoryBar({
  lang,
  isMobile = false,
  hotbarSlots,
  activeSlot,
  itemCounts,
  onSelectSlot,
  onOpenInventory,
}: InventoryBarProps) {
  const heldItem = hotbarSlots[activeSlot];
  const t = TEXT[lang];
  const labels = ITEM_LABELS_BY_LANG[lang];

  return (
    <div
      className={
        isMobile
          ? 'fixed bottom-20 right-3 z-20 flex flex-col items-end gap-1 pointer-events-auto'
          : 'fixed bottom-3 left-3 z-20 flex flex-col items-start gap-1.5 pointer-events-auto'
      }
    >
      {!isMobile && (
        <div className="pixel-panel-dark px-2.5 py-0.5 text-[10px] font-bold">
          {t.hand}: {heldItem ? labels[heldItem] : t.empty}
        </div>
      )}

      <div
        data-tutorial-target="hotbar"
        className={
          isMobile
            ? 'pixel-panel p-0.5 flex flex-col items-center gap-0.5'
            : 'pixel-panel p-1.5 flex flex-col items-center gap-1.5'
        }
      >
        {hotbarSlots.map((itemId, idx) => {
          const isActive = idx === activeSlot;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectSlot(idx)}
              className={`relative flex items-center justify-center cursor-pointer ${
                isMobile ? 'w-8 h-8' : 'w-11 h-11'
              } ${isActive ? 'pixel-slot-active' : 'pixel-slot'}`}
              title={itemId ? `${idx + 1}: ${labels[itemId]}` : `${idx + 1}: ${t.empty}`}
            >
              <span className="absolute top-0.5 left-1 text-[8px] font-bold text-[#3e2226]">
                {idx + 1}
              </span>
              {itemId && <PixelItemIcon itemId={itemId} size={isMobile ? 20 : 30} />}
              {itemId && (itemCounts[itemId] ?? 0) > 0 && (
                <span className="absolute bottom-0.5 right-1 text-[8px] font-bold text-[#3e2226] bg-[#fff8eb]/85 px-0.5 leading-none">
                  {itemCounts[itemId]}
                </span>
              )}
            </button>
          );
        })}

        <button
          data-tutorial-target="bag"
          type="button"
          onClick={onOpenInventory}
          className={`pixel-btn flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
            isMobile ? 'w-8 h-8' : 'w-11 h-10 mt-0.5'
          }`}
          title={`${t.inventoryTitle} (I)`}
        >
          <Backpack className={isMobile ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
          {!isMobile && <span className="text-[9px] font-bold">[I]</span>}
        </button>
      </div>
    </div>
  );
}
