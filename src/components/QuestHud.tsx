import { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronRight, Lock, ScrollText, Square } from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { type Language, TEXT } from '../i18n/translations';

interface QuestHudProps {
  lang: Language;
  currentChapter: number;
  townHallChallengeAccepted?: boolean;
  acceptedQuests: string[];
  chapterTasksDone: string[];
  coffeeBeans?: number;
  mailDeliveredCount?: number;
  cafeTablesCleaned?: number;
  officeDaysWorked?: number;
  eggStreakDays?: number;
  milkStreakDays?: number;
  friendshipInteractions?: number;
}

const CHAPTER_PT: Record<number, { title: string; tasks: Record<string, { label: string; desc: string }> }> = {
  1: {
    title: 'Capítulo 1: Missões da Cidade',
    tasks: {
      ch1_townhall: { label: 'Casa do Prefeito', desc: 'Vá até a casa do Prefeito Matt na fazenda (noroeste) para aceitar as missões.' },
      ch1_mail: { label: 'Entregas do Claud', desc: 'Entregue 10 cartas para moradores em ordem aleatória (+$200).' },
      ch1_coffee: { label: 'Will Precisa de Café', desc: 'Colha 20 grãos de café no Cafezal Rural com sua foice.' },
      ch1_cafe_clean: { label: 'Limpar Mesas do Café', desc: 'Limpe as 4 mesas sujas na Cafeteria do Will.' },
      ch1_office: { label: 'Segurança da Cidade', desc: 'Programe por 4 dias diferentes com Kai no Escritório.' },
      ch1_farm: { label: 'Fazenda do Prefeito', desc: 'Colha ovos por 3 dias seguidos e tire leite de vaca por 3 dias seguidos.' },
      ch1_friends: { label: 'Amizades em Yarville', desc: 'Interaja pelo menos 10x em amizade com os moradores.' },
    },
  },
  2: {
    title: 'Capítulo 2: Administração e Turismo',
    tasks: {
      ch2_trivia: { label: 'Guiar Turistas', desc: 'Responda perguntas de turistas sobre Yarville.' },
      ch2_lore: { label: 'História da Cidade', desc: 'Leia os livros da história de Yarville na Biblioteca.' },
    },
  },
  3: {
    title: 'Capítulo 3: Fazenda e Lazer',
    tasks: {
      ch3_fishing: { label: 'Pesca no Lago Espelho', desc: 'Pesque um peixe no píer do Parque.' },
      ch3_farm: { label: 'Fazenda do Prefeito', desc: 'Ajude Matt e Well nos afazeres da fazenda.' },
    },
  },
  4: {
    title: 'Capítulo 4: A Sucessão',
    tasks: {
      ch4_inauguration: { label: 'Posse de Prefeito', desc: 'Fale com o Prefeito Matt para assumir o cargo!' },
    },
  },
};

export function QuestHud({
  lang,
  currentChapter,
  townHallChallengeAccepted = false,
  chapterTasksDone,
  coffeeBeans = 0,
  mailDeliveredCount = 0,
  cafeTablesCleaned = 0,
  officeDaysWorked = 0,
  eggStreakDays = 0,
  milkStreakDays = 0,
  friendshipInteractions = 0,
}: QuestHudProps) {
  const [expanded, setExpanded] = useState(true);
  const chapter = CHAPTERS.find((c) => c.chapter === currentChapter) ?? CHAPTERS[CHAPTERS.length - 1];
  const t = TEXT[lang];
  const pt = lang === 'pt-BR' ? CHAPTER_PT[chapter.chapter] : null;

  const visibleTasks =
    chapter.chapter === 1 && !townHallChallengeAccepted
      ? chapter.tasks.filter((task) => task.id === 'ch1_townhall')
      : chapter.tasks;

  const getProgressTag = (taskId: string, done: boolean): string => {
    if (done) return '';
    if (taskId === 'ch1_mail') return ` (${mailDeliveredCount}/10)`;
    if (taskId === 'ch1_coffee') return ` (${Math.min(20, coffeeBeans)}/20)`;
    if (taskId === 'ch1_cafe_clean') return ` (${cafeTablesCleaned}/4)`;
    if (taskId === 'ch1_office') return ` (${Math.min(4, officeDaysWorked)}/4)`;
    if (taskId === 'ch1_farm') return ` (🥚${Math.min(3, eggStreakDays)}/3 · 🥛${Math.min(3, milkStreakDays)}/3)`;
    if (taskId === 'ch1_friends') return ` (${Math.min(10, friendshipInteractions)}/10)`;
    return '';
  };

  return (
    <aside className="fixed top-24 left-3 z-20 w-76 pointer-events-auto">
      <div className="pixel-panel overflow-hidden">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="w-full px-3 py-2 bg-[#cf9359] border-b-2 border-[#3e2226] flex items-center justify-between text-xs font-bold text-[#3e2226] cursor-pointer"
        >
          <span className="flex items-center gap-1.5">
            <ScrollText className="w-3.5 h-3.5" />
            <span>{t.chapter} {chapter.chapter}/4 · {t.civicChecklist}</span>
          </span>
          {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>

        {expanded && (
          <div className="p-3 text-xs flex flex-col gap-2">
            <div className="font-bold text-[#3e2226]">{pt ? pt.title : chapter.title}</div>
            <div className="flex flex-col gap-1.5">
              {visibleTasks.length === 0 ? (
                <div className="font-pixel-body text-sm text-[#6b3e2e] leading-tight">
                  {lang === 'pt-BR'
                    ? 'Nenhuma missão aceita ainda. Fale com Will, Claud ou Kai na cidade!'
                    : 'No quests accepted yet. Talk to Will, Claud, or Kai in town!'}
                </div>
              ) : (
                visibleTasks.map((task) => {
                  const done = chapterTasksDone.includes(task.id);
                  const label = pt?.tasks[task.id]?.label ?? task.label;
                  const desc = pt?.tasks[task.id]?.desc ?? task.description;
                  const progress = getProgressTag(task.id, done);
                  return (
                    <div
                      key={task.id}
                      className={`flex items-start gap-2 text-[11px] ${
                        done ? 'text-[#295e3a] line-through' : 'text-[#3e2226]'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#295e3a]" />
                      ) : (
                        <Square className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#6b3e2e]" />
                      )}
                      <div>
                        <div className="font-bold">
                          {label}
                          {progress}
                        </div>
                        {!done && (
                          <div className="font-pixel-body text-sm text-[#6b3e2e] leading-tight">
                            {desc}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
              {chapter.chapter === 1 && !townHallChallengeAccepted && (
                <div className="mt-1 flex items-center gap-1.5 rounded border border-[#6b3e2e]/40 bg-[#f4e4c1] px-2 py-1 text-[10px] font-bold text-[#6b3e2e]">
                  <Lock className="w-3 h-3 shrink-0" />
                  <span>
                    {lang === 'pt-BR'
                      ? 'As demais tarefas liberam após ir à Casa do Prefeito.'
                      : 'Other tasks unlock after visiting the Mayor’s House.'}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
