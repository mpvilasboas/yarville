import { useState } from 'react';
import { Briefcase, CheckCircle2, Coffee, Laptop, ShoppingBag, X } from 'lucide-react';
import type { Language } from '../i18n/translations';

interface CityShiftModalProps {
  lang: Language;
  job: 'cafeteria' | 'store' | 'office';
  shiftsCompleted: number;
  energy: number;
  onCompleteShift: (pay: number, energyCost: number) => void;
  onClose: () => void;
}

const JOB_CONFIG_BY_LANG = {
  en: {
    cafeteria: {
      title: 'Barista Shift — Coffee Shop',
      icon: Coffee,
      basePay: 45,
      energyCost: 18,
      tasks: ['Grind Espresso Beans', 'Steam Milk', 'Serve Latte'],
    },
    store: {
      title: 'Cashier Shift — City Market',
      icon: ShoppingBag,
      basePay: 40,
      energyCost: 16,
      tasks: ['Scan Groceries', 'Restock Shelves', 'Balance Register'],
    },
    office: {
      title: 'Program — City Security',
      icon: Laptop,
      basePay: 10,
      energyCost: 20,
      tasks: ['Scan Network Ports', 'Block Threats', 'Save Firewall'],
    },
  },
  'pt-BR': {
    cafeteria: {
      title: 'Turno de Barista — Cafeteria',
      icon: Coffee,
      basePay: 45,
      energyCost: 18,
      tasks: ['Moer Grãos', 'Vaporizar Leite', 'Servir Espresso'],
    },
    store: {
      title: 'Turno de Caixa — Mercado',
      icon: ShoppingBag,
      basePay: 40,
      energyCost: 16,
      tasks: ['Passar Compras', 'Organizar Prateleiras', 'Fechar Caixa'],
    },
    office: {
      title: 'Programar — Segurança Digital',
      icon: Laptop,
      basePay: 10,
      energyCost: 20,
      tasks: ['Verificar Portas de Rede', 'Bloquear Ameaças', 'Salvar Firewall'],
    },
  },
};

export function CityShiftModal({
  lang,
  job,
  shiftsCompleted,
  energy,
  onCompleteShift,
  onClose,
}: CityShiftModalProps) {
  const cfg = JOB_CONFIG_BY_LANG[lang][job];
  const Icon = cfg.icon;
  const isPromoted = shiftsCompleted >= 3;
  const pay = isPromoted ? cfg.basePay + 25 : cfg.basePay;
  const [step, setStep] = useState(0);

  const canWork = energy >= cfg.energyCost;

  const handleTaskClick = () => {
    if (!canWork) return;
    if (step + 1 >= cfg.tasks.length) {
      onCompleteShift(pay, cfg.energyCost);
    } else {
      setStep((s) => s + 1);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#1e2136]/65 p-4"
      onClick={onClose}
    >
      <div
        className="pixel-panel w-full max-w-md p-4 flex flex-col gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-2 border-[#cf9359] pb-2.5">
          <div className="flex items-center gap-2">
            <Icon className="w-5 h-5 text-[#6b3e2e]" />
            <div>
              <h3 className="font-pixel-title font-bold text-xs text-[#3e2226]">
                {cfg.title}
              </h3>
              <p className="font-pixel-body text-base text-[#6b3e2e]">
                {lang === 'pt-BR'
                  ? `Cargo: ${isPromoted ? 'Sênior (+$25 Bônus)' : 'Júnior'} · Turnos: ${shiftsCompleted}`
                  : `Rank: ${isPromoted ? 'Senior (+$25 Bonus)' : 'Junior'} · Shifts: ${shiftsCompleted}`}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="pixel-btn p-1.5 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-between text-xs bg-[#cf9359]/35 px-3 py-2 border-2 border-[#6b3e2e] font-bold">
          <span className="text-[#295e3a]">
            {lang === 'pt-BR' ? `Pagamento: +$${pay}` : `Pay: +$${pay}`}
          </span>
          <span className="text-[#852844]">
            {lang === 'pt-BR' ? `Custo: -${cfg.energyCost} Energia` : `Cost: -${cfg.energyCost} Energy`}
          </span>
        </div>

        {!canWork ? (
          <div className="text-xs font-bold text-[#852844] bg-[#eb7a6c]/25 border-2 border-[#852844] p-3">
            {lang === 'pt-BR'
              ? 'Você está sem energia! Descanse em casa ou coma algo comprado no mercado.'
              : 'You are out of energy! Rest at home or eat something bought at the market.'}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <div className="text-xs font-bold text-[#3e2226]">
              {lang === 'pt-BR'
                ? `Complete as etapas do turno (${step}/${cfg.tasks.length}):`
                : `Complete shift tasks (${step}/${cfg.tasks.length}):`}
            </div>
            {cfg.tasks.map((task, idx) => {
              const done = idx < step;
              const active = idx === step;
              return (
                <button
                  key={task}
                  type="button"
                  disabled={!active}
                  onClick={handleTaskClick}
                  className={`px-3 py-2 text-xs font-bold flex items-center justify-between border-2 border-[#3e2226] ${
                    done
                      ? 'bg-[#92c956] text-[#224c3a]'
                      : active
                      ? 'pixel-btn cursor-pointer'
                      : 'bg-[#cfc5cd] text-[#5f5a75] opacity-65'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Briefcase className="w-3.5 h-3.5" />
                    {task}
                  </span>
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 text-[#224c3a]" />
                  ) : active ? (
                    <span>{lang === 'pt-BR' ? 'Executar →' : 'Do Task →'}</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
