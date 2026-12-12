import { useEffect } from 'react';
import { Briefcase, Coffee, Mail, MessageSquare, Sparkles, X } from 'lucide-react';
import type { Language } from '../i18n/translations';
import { PortraitCanvas } from './PortraitCanvas';

interface CafeMenuModalProps {
  lang: Language;
  coffeeBeans: number;
  coffeeQuestActive: boolean;
  coffeeTaskDone?: boolean;
  cafeCleanTaskActive: boolean;
  cleanTaskDone?: boolean;
  cafeTablesCleaned: number;
  onStartShift: () => void;
  onStartCoffeeTask: () => void;
  onDeliverCoffeeTask: () => void;
  onStartCleanTask: () => void;
  canDeliverMail?: boolean;
  onDeliverMail?: () => void;
  onTalkToWill?: () => void;
  onClose: () => void;
}

export function CafeMenuModal({
  lang,
  coffeeBeans,
  coffeeQuestActive,
  coffeeTaskDone = false,
  cafeCleanTaskActive,
  cleanTaskDone = false,
  cafeTablesCleaned,
  onStartShift,
  onStartCoffeeTask,
  onDeliverCoffeeTask,
  onStartCleanTask,
  canDeliverMail = false,
  onDeliverMail,
  onTalkToWill,
  onClose,
}: CafeMenuModalProps) {
  const isPt = lang === 'pt-BR';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#1e2136]/65 p-4"
      onClick={onClose}
    >
      <div
        className="pixel-panel w-full max-w-lg p-4 flex flex-col gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-2 border-[#cf9359] pb-2">
          <div className="flex items-center gap-2">
            <Coffee className="w-5 h-5 text-[#7a333d]" />
            <h2 className="font-pixel-title font-bold text-sm text-[#3e2226]">
              {isPt ? 'Cafeteria do Will' : "Will's Coffee Shop"}
            </h2>
          </div>
          <button onClick={onClose} className="pixel-btn p-1.5 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col gap-2 bg-[#cf9359]/25 border-2 border-[#6b3e2e] p-3">
          <div className="flex items-center gap-3">
            <PortraitCanvas npcId="bento" size={64} />
            <p className="font-pixel-body text-base text-[#3e2226]">
              {isPt
                ? '"Bem-vindo ao meu café! Quer trabalhar um turno no balcão ou pegar uma das tarefas da cafeteria?"'
                : '"Welcome to my coffee shop! Want to work a barista shift or take on one of our café tasks?"'}
            </p>
          </div>
          {(canDeliverMail || onTalkToWill) && (
            <div className="flex flex-wrap gap-2 pt-1 border-t border-[#cf9359]/60">
              {canDeliverMail && onDeliverMail && (
                <button
                  onClick={onDeliverMail}
                  className="pixel-btn px-3 py-1.5 text-xs font-bold cursor-pointer bg-[#92c956] flex items-center gap-1.5"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{isPt ? 'Entregar Carta (-10% Energia)' : 'Deliver Letter (-10% Energy)'}</span>
                </button>
              )}
              {onTalkToWill && (
                <button
                  onClick={onTalkToWill}
                  className="pixel-btn px-3 py-1.5 text-xs font-bold cursor-pointer flex items-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{isPt ? 'Conversar / Presentear Will' : 'Talk / Gift Will'}</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Option 1: Work a Shift */}
        <div className="bg-[#f5eedc] border-2 border-[#6b3e2e] p-3 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 font-bold text-xs text-[#3e2226]">
              <Briefcase className="w-4 h-4 text-[#ab6527]" />
              <span>{isPt ? 'Trabalhar um Turno de Barista' : 'Work a Barista Shift'}</span>
            </div>
            <p className="font-pixel-body text-sm text-[#6b3e2e] mt-0.5">
              {isPt
                ? 'Prepare cafés e atenda clientes (+$45 | -18 Energia)'
                : 'Brew drinks and serve customers (+$45 | -18 Energy)'}
            </p>
          </div>
          <button
            onClick={onStartShift}
            className="pixel-btn px-3 py-1.5 text-xs font-bold cursor-pointer shrink-0"
          >
            {isPt ? 'Trabalhar' : 'Work Shift'}
          </button>
        </div>

        {/* Option 2: Coffee Shop Tasks */}
        <div className="flex flex-col gap-2">
          <div className="text-xs font-bold text-[#3e2226]">
            {isPt ? 'Tarefas da Cafeteria:' : 'Coffee Shop Tasks:'}
          </div>

          {/* Task 1: Will Needs Coffee (20 beans) */}
          <div className="bg-[#cf9359]/20 border-2 border-[#6b3e2e] p-3 flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 font-bold text-xs text-[#3e2226]">
                <Coffee className="w-4 h-4 text-[#6b3e2e]" />
                <span>{isPt ? 'Will Precisa de Café' : 'Will Needs Coffee'}</span>
              </div>
              <p className="font-pixel-body text-sm text-[#6b3e2e] mt-0.5">
                {isPt
                  ? `Colha 20 grãos no Cafezal Rural com sua enxada (${Math.min(20, coffeeBeans)}/20).`
                  : `Harvest 20 coffee beans at the Rural Coffee Field with your hoe (${Math.min(20, coffeeBeans)}/20).`}
              </p>
            </div>
            {coffeeTaskDone ? (
              <span className="text-[11px] font-bold text-[#295e3a] shrink-0">
                {isPt ? 'Concluída ✓' : 'Done ✓'}
              </span>
            ) : !coffeeQuestActive ? (
              <button
                onClick={onStartCoffeeTask}
                className="pixel-btn px-3 py-1.5 text-xs font-bold cursor-pointer shrink-0"
              >
                {isPt ? 'Aceitar' : 'Accept'}
              </button>
            ) : coffeeBeans >= 20 ? (
              <button
                onClick={onDeliverCoffeeTask}
                className="pixel-btn px-3 py-1.5 text-xs font-bold cursor-pointer bg-[#92c956] shrink-0"
              >
                {isPt ? 'Entregar (+$200)' : 'Deliver (+$200)'}
              </button>
            ) : (
              <span className="text-[11px] font-bold text-[#ab6527] shrink-0">
                {coffeeBeans}/20
              </span>
            )}
          </div>

          {/* Task 2: Clean the Dirty Tables */}
          <div className="bg-[#cf9359]/20 border-2 border-[#6b3e2e] p-3 flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 font-bold text-xs text-[#3e2226]">
                <Sparkles className="w-4 h-4 text-[#2b4570]" />
                <span>{isPt ? 'Limpar as Mesas Sujas' : 'Clean the Dirty Tables'}</span>
              </div>
              <p className="font-pixel-body text-sm text-[#6b3e2e] mt-0.5">
                {isPt
                  ? 'Limpe todas as 4 mesas sujas dentro da cafeteria.'
                  : 'Clean all 4 dirty tables inside the coffee shop.'}
              </p>
            </div>
            {cleanTaskDone ? (
              <span className="text-[11px] font-bold text-[#295e3a] shrink-0">
                {isPt ? 'Concluída ✓' : 'Done ✓'}
              </span>
            ) : !cafeCleanTaskActive ? (
              <button
                onClick={onStartCleanTask}
                className="pixel-btn px-3 py-1.5 text-xs font-bold cursor-pointer shrink-0"
              >
                {isPt ? 'Aceitar' : 'Accept'}
              </button>
            ) : (
              <span className="text-[11px] font-bold text-[#ab6527] shrink-0">
                {cafeTablesCleaned}/4
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
