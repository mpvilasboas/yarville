import { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronRight, Lock, ScrollText, Square } from 'lucide-react';
import { CHRISTMAS_THEME } from '../config/theme';
import { CHAPTERS } from '../data/chapters';
import { getNpcLocationHint } from '../data/quests';
import { getNpcDisplay, type Language, TEXT } from '../i18n/translations';
import type { NpcId } from '../types/game';

interface QuestHudProps {
  lang: Language;
  isMobile?: boolean;
  currentChapter: number;
  townHallChallengeAccepted?: boolean;
  isCafeteriaEmployee?: boolean;
  mailTargetNpcId?: NpcId | null;
  acceptedQuests: string[];
  chapterTasksDone: string[];
  coffeeBeans?: number;
  mailDeliveredCount?: number;
  cafeTablesCleaned?: number;
  officeDaysWorked?: number;
  eggStreakDays?: number;
  milkStreakDays?: number;
  friendshipInteractions?: number;
  xmasGiftedCount?: number;
  xmasMissionDone?: boolean;
}

const CHAPTER_PT: Record<number, { title: string; tasks: Record<string, { label: string; desc: string }> }> = {
  1: {
    title: 'Capítulo 1: Conhecer antes de conquistar',
    tasks: {
      ch1_townhall: { label: 'Casa do Prefeito', desc: 'Vá até a Fazenda do Prefeito e fale com Matt para aceitar as missões.' },
      ch1_mail: { label: 'Entregas do Jairo', desc: 'Vá aos Correios falar com Jairo e entregue 10 cartas (+$200).' },
      ch1_coffee: { label: 'Will Precisa de Café', desc: 'Colha 20 grãos de café no Cafezal Rural (norte) com sua enxada e leve ao Will.' },
      ch1_cafe_clean: { label: 'Limpar Mesas do Café', desc: 'Na Cafeteria do Will, aproxime-se das 4 mesas sujas e limpe com Espaço.' },
      ch1_office: { label: 'Segurança da Cidade', desc: 'Vá ao Centro de Tecnologia falar com Lucas e programe em 4 dias diferentes.' },
      ch1_farm: { label: 'Fazenda do Prefeito', desc: 'No Galinheiro e Estábulo da Fazenda do Prefeito: colha ovos e tire leite em 3 dias diferentes.' },
      ch1_friends: { label: 'Amizades em Yarville', desc: 'Clique nos moradores e use Conversar ou Presente 10 vezes.' },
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
      ch3_fishing: { label: 'Pesca no Lago Espelho', desc: 'Pesque um peixe no Lago Espelho.' },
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
  isMobile = false,
  currentChapter,
  townHallChallengeAccepted = false,
  isCafeteriaEmployee = false,
  mailTargetNpcId = null,
  chapterTasksDone,
  coffeeBeans = 0,
  mailDeliveredCount = 0,
  cafeTablesCleaned = 0,
  officeDaysWorked = 0,
  eggStreakDays = 0,
  milkStreakDays = 0,
  friendshipInteractions = 0,
  xmasGiftedCount = 0,
  xmasMissionDone = false,
}: QuestHudProps) {
  const [expanded, setExpanded] = useState(!isMobile);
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

  const remainingCount =
    currentChapter >= 2
      ? 0
      : visibleTasks.filter((task) => !chapterTasksDone.includes(task.id)).length;

  return (
    <aside
      className={
        isMobile
          ? 'fixed top-[72px] left-1.5 z-20 pointer-events-auto'
          : 'fixed top-24 left-3 z-20 pointer-events-auto'
      }
    >
      {isMobile && !expanded ? (
        <button
          data-tutorial-target="civic"
          type="button"
          onClick={() => setExpanded(true)}
          className="pixel-btn w-10 h-10 flex items-center justify-center relative cursor-pointer"
          title={t.civicChecklist}
          aria-label={t.civicChecklist}
        >
          <ScrollText className="w-5 h-5 text-[#3e2226]" />
          {remainingCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 bg-[#bf3f4d] text-[#f5eedc] border-2 border-[#3e2226] text-[10px] font-bold flex items-center justify-center leading-none">
              {remainingCount}
            </span>
          )}
        </button>
      ) : (
        <div
          data-tutorial-target="civic"
          className={`pixel-panel overflow-hidden ${isMobile ? 'w-64' : 'w-76'}`}
        >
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
          <div
            className={`p-3 text-xs flex flex-col gap-2 ${
              isMobile
                ? 'max-h-[calc(100dvh-135px)] overflow-y-auto touch-pan-y overscroll-contain'
                : ''
            }`}
          >
            {CHRISTMAS_THEME && (
              <div
                className={`border-2 p-2 flex items-start gap-2 ${
                  xmasMissionDone
                    ? 'border-[#166534] bg-[#dcfce7] text-[#14532d]'
                    : 'border-[#991b1b] bg-[#fee2e2] text-[#7f1d1d]'
                }`}
              >
                <span className="text-sm shrink-0 leading-none mt-0.5">
                  {xmasMissionDone ? '✅' : '🎄'}
                </span>
                <div className="min-w-0">
                  <div className="font-bold leading-tight">
                    {lang === 'pt-BR'
                      ? `Especial de Natal (${Math.min(5, xmasGiftedCount)}/5)`
                      : `Christmas Special (${Math.min(5, xmasGiftedCount)}/5)`}
                  </div>
                  <div className="font-pixel-body text-[11px] leading-snug mt-0.5 opacity-90">
                    {xmasMissionDone
                      ? lang === 'pt-BR'
                        ? 'Concluída! +$250 recebidos!'
                        : 'Complete! +$250 earned!'
                      : lang === 'pt-BR'
                      ? 'Dê presentes para 5 moradores diferentes (+$250).'
                      : 'Give gifts to 5 different residents (+$250).'}
                  </div>
                </div>
              </div>
            )}
            {currentChapter >= 2 ? (
              <div className="flex items-start gap-2 bg-[#cf9359]/25 border-2 border-[#6b3e2e] p-2.5 text-[#3e2226]">
                <Lock className="w-4 h-4 shrink-0 mt-0.5 text-[#ab6527]" />
                <div className="font-bold leading-snug">
                  {lang === 'pt-BR'
                    ? 'Capítulo 2 será liberado em breve!'
                    : 'Chapter 2 will be released soon!'}
                </div>
              </div>
            ) : (
              <>
                <div className="font-bold text-[#3e2226]">{pt ? pt.title : chapter.title}</div>
                {currentChapter === 1 && remainingCount === 0 && (
                  <div className="bg-[#92c956]/30 border-2 border-[#295e3a] px-2.5 py-1.5 text-[11px] font-bold text-[#295e3a]">
                    {lang === 'pt-BR'
                      ? 'Durma para o Capítulo 2!'
                      : 'Sleep for Chapter 2!'}
                  </div>
                )}
                <div className="flex flex-col gap-1.5">
              {visibleTasks.length === 0 ? (
                <div className="font-pixel-body text-sm text-[#6b3e2e] leading-tight">
                  {lang === 'pt-BR'
                    ? 'Nenhuma missão aceita ainda. Fale com Will, Jairo ou Lucas na cidade!'
                    : 'No quests accepted yet. Talk to Will, Jairo, or Lucas in town!'}
                </div>
              ) : (
                visibleTasks.map((task) => {
                  const done = chapterTasksDone.includes(task.id);
                  const label = pt?.tasks[task.id]?.label ?? task.label;
                  let desc = pt?.tasks[task.id]?.desc ?? task.description;
                  if (task.id === 'ch1_coffee' && !isCafeteriaEmployee) {
                    desc =
                      lang === 'pt-BR'
                        ? 'Vá até a Cafeteria do Will (centro-oeste) e fale com ele para pegar o trabalho.'
                        : "Go to Will's Coffee Shop (west-center) and talk to him to take the job.";
                  } else if (task.id === 'ch1_mail' && mailTargetNpcId) {
                    const targetName = getNpcDisplay(mailTargetNpcId, lang).name;
                    const targetLoc = getNpcLocationHint(mailTargetNpcId, lang);
                    desc =
                      lang === 'pt-BR'
                        ? `Entregar para: ${targetName} (${targetLoc})`
                        : `Deliver to: ${targetName} (${targetLoc})`;
                  }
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
              </>
            )}
          </div>
        )}
        </div>
      )}
    </aside>
  );
}
