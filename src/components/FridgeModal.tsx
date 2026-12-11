import { useEffect } from 'react';
import { Snowflake, X } from 'lucide-react';
import { FOOD_CATALOG } from '../data/catalog';

interface FridgeModalProps {
  foodInventory: Record<string, number>;
  onEatFood: (foodId: string) => void;
  onClose: () => void;
}

export function FridgeModal({
  foodInventory,
  onEatFood,
  onClose,
}: FridgeModalProps) {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const owned = FOOD_CATALOG.filter((f) => (foodInventory[f.id] ?? 0) > 0);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="glass-panel w-full max-w-md flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <Snowflake className="w-5 h-5 text-sky-400" />
            <h2 className="font-display font-semibold text-base text-slate-100">
              Geladeira
            </h2>
          </div>
          <button
            onClick={onClose}
            className="modern-btn bg-white/5 hover:bg-rose-500/80 text-slate-300 hover:text-white p-1.5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-2.5">
          {owned.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400">
              Sua geladeira está vazia. Visite o{' '}
              <strong className="text-slate-200">Supermercado</strong> no centro da
              cidade para comprar alimentos.
            </div>
          ) : (
            owned.map((food) => (
              <div
                key={food.id}
                className="bg-white/5 border border-white/10 rounded-xl p-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{food.emoji}</span>
                  <div>
                    <div className="text-xs font-semibold text-slate-100">
                      {food.name} (x{foodInventory[food.id]})
                    </div>
                    <div className="text-[11px] text-emerald-400">
                      +{food.hungerRestore} Fome · +{food.healthRestore} Vida
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onEatFood(food.id)}
                  className="modern-btn bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  Comer
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
