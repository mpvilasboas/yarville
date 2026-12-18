import { useCallback, useEffect, useRef, useState } from 'react';
import { AdminConsoleModal } from './components/AdminConsoleModal';
import { AuthScreen } from './components/AuthScreen';
import { AvatarModal } from './components/AvatarModal';
import { CHRISTMAS_THEME } from './config/theme';
import { CafeMenuModal } from './components/CafeMenuModal';
import { ChapterOneEndingModal } from './components/ChapterOneEndingModal';
import { CityMapModal } from './components/CityMapModal';
import { CityShiftModal } from './components/CityShiftModal';
import { CodeTypingModal } from './components/CodeTypingModal';
import { CutsceneModal } from './components/CutsceneModal';
import { DayTransitionModal } from './components/DayTransitionModal';
import { FarmMinigameModal } from './components/FarmMinigameModal';
import { DeveloperNoteModal } from './components/DeveloperNoteModal';
import { FishingModal } from './components/FishingModal';
import { FirefoxNoticeScreen } from './components/FirefoxNoticeScreen';
import { HelpModal } from './components/HelpModal';
import { HomeScreen } from './components/HomeScreen';
import { InventoryBar } from './components/InventoryBar';
import { InventoryModal } from './components/InventoryModal';
import { LoreBookModal } from './components/LoreBookModal';
import { MobileControls } from './components/MobileControls';
import { type HotbarItemId } from './phaser/PixelArtAtlas';
import { NpcContextMenu } from './components/NpcContextMenu';
import { NpcDialogueModal } from './components/NpcDialogueModal';
import { PauseMenuModal } from './components/PauseMenuModal';
import { QuestHud } from './components/QuestHud';
import { ShopModal, type MarketTab } from './components/ShopModal';
import { SuggestionModal } from './components/SuggestionModal';
import { TopHud } from './components/TopHud';
import { TutorialOverlay } from './components/TutorialOverlay';
import { CHAPTERS } from './data/chapters';
import { FOOD_CATALOG } from './data/catalog';
import type { TownCollectible } from './data/collectibles';
import {
  getCityDialogue,
  getNpcDisplay,
  getStoredLanguage,
  INTRO_CUTSCENE_BY_LANG,
  type Language,
  setStoredLanguage,
} from './i18n/translations';
import {
  DEFAULT_AVATAR,
  GIFT_CATALOG,
  rollRandomSeason,
  rollWeatherForSeason,
} from './data/catalog';
import { getNpcLocationHint, LINEAR_QUESTS, NPCS } from './data/quests';
import {
  EventBus,
  GameEvents,
  type OpenNpcDialoguePayload,
  type OpenNpcMenuPayload,
} from './game/EventBus';
import { CityGameView } from './phaser/CityGameView';
import { audioService } from './services/audioService';
import { loadCloudSave, storageService } from './services/storageService';
import { type AuthSession, clearAuthSession, getStoredAuthSession } from './services/authService';
import type {
  AvatarAppearance,
  DialogueState,
  GameLocation,
  NpcContextMenuState,
  NpcId,
  PlayerSaveState,
  Season,
  Weather,
} from './types/game';

export function App() {
  const [saveState, setSaveState] = useState<PlayerSaveState | null>(null);
  const [authSession, setAuthSession] = useState<AuthSession | null>(() => getStoredAuthSession());
  const [lang, setLang] = useState<Language>(() => getStoredLanguage());
  const [screen, setScreen] = useState<'home' | 'character_create' | 'loading' | 'playing'>('home');
  const [loadingMessage, setLoadingMessage] = useState('Loading Yarville...');
  const [hasSave, setHasSave] = useState(false);
  const [isIntroCutsceneOpen, setIsIntroCutsceneOpen] = useState(false);
  const [introDoorOpened, setIntroDoorOpened] = useState(false);
  const [introTutorialSeen, setIntroTutorialSeen] = useState(false);
  const [waitingIntroExit, setWaitingIntroExit] = useState(false);
  const [welcomeIntroPhase, setWelcomeIntroPhase] = useState<'none' | 'in' | 'fadeout'>('none');
  const [codeTypingProgress, setCodeTypingProgress] = useState<{ dayIndex: number; typedCount: number }>({
    dayIndex: 0,
    typedCount: 0,
  });
  const [isFishingOpen, setIsFishingOpen] = useState(false);
  const [farmMinigame, setFarmMinigame] = useState<{ mode: 'milk' | 'egg'; nestIdx?: number } | null>(null);
  const [isCafeMenuOpen, setIsCafeMenuOpen] = useState(false);
  const [cafeTablesCleaned, setCafeTablesCleaned] = useState(0);
  const [openLoreBookIndex, setOpenLoreBookIndex] = useState<number | null>(null);
  const [isPauseOpen, setIsPauseOpen] = useState(false);
  const [isConsoleOpen, setIsConsoleOpen] = useState(false);
  const [isConsoleUnlocked, setIsConsoleUnlocked] = useState(false);
  const [chapterBanner, setChapterBanner] = useState<string | null>(null);
  const [dayTransition, setDayTransition] = useState<{
    fromDay: number;
    toDay: number;
    season: Season;
    weather: Weather;
  } | null>(null);
  const [gameSessionId, setGameSessionId] = useState(1);
  const [isShopOpen, setIsShopOpen] = useState(false);
  const [shopMode, setShopMode] = useState<'market' | 'tailor'>('market');
  const [shopTab, setShopTab] = useState<MarketTab>('food');
  const [isAvatarOpen, setIsAvatarOpen] = useState(false);
  const [isInventoryOpen, setIsInventoryOpen] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isChapter1EndingOpen, setIsChapter1EndingOpen] = useState(false);
  const [isDevNoteOpen, setIsDevNoteOpen] = useState(false);
  const [isSuggestionOpen, setIsSuggestionOpen] = useState(false);
  const [isMobileDevice, setIsMobileDevice] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
      window.innerWidth < 768 ||
      window.innerHeight < 520
    );
  });
  const [isFirefoxDismissed, setIsFirefoxDismissed] = useState(false);
  const isFirefoxMobile =
    isMobileDevice &&
    typeof navigator !== 'undefined' &&
    /Firefox|FxiOS/i.test(navigator.userAgent);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobileDevice(
        /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
          window.innerWidth < 768 ||
          window.innerHeight < 520
      );
    };
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  const [hotbarSlots, setHotbarSlots] = useState<Array<HotbarItemId | null>>([
    null,
    null,
    null,
  ]);
  const [activeSlot, setActiveSlot] = useState(0);
  const heldHotbarItemRef = useRef<HotbarItemId | null>(null);
  heldHotbarItemRef.current = hotbarSlots[activeSlot] ?? null;

  const ensureItemInHotbar = useCallback((itemId: HotbarItemId) => {
    setHotbarSlots((prev) => {
      if (prev.includes(itemId)) return prev;
      const emptyIdx = prev.indexOf(null);
      if (emptyIdx === -1) return prev;
      const next = [...prev];
      next[emptyIdx] = itemId;
      return next;
    });
  }, []);

  const removeItemFromHotbar = useCallback((itemId: HotbarItemId) => {
    setHotbarSlots((prev) => {
      if (!prev.includes(itemId)) return prev;
      return prev.map((s) => (s === itemId ? null : s));
    });
  }, []);
  const [npcMenu, setNpcMenu] = useState<NpcContextMenuState | null>(null);
  const [dialogue, setDialogue] = useState<DialogueState | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [interactionPrompt, setInteractionPrompt] = useState<string | null>(null);
  const [activeJob, setActiveJob] = useState<'cafeteria' | 'store' | 'office' | null>(null);
  const [muted, setMuted] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3400);
  }, []);

  useEffect(() => {
    setHasSave(localStorage.getItem('tuavila_save_v2') !== null);
    storageService.loadState().then((loaded) => {
      setSaveState(loaded);
    });
  }, []);

  // Unlock Web Audio on the very first tap/click/key anywhere so ambient music starts right away
  useEffect(() => {
    audioService.updateEnvironment('town', saveState?.weather ?? 'Ensolarado', false, false);
    const unlockAudio = () => {
      audioService.unlock();
      audioService.updateEnvironment('town', saveState?.weather ?? 'Ensolarado', false, false);
    };
    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('touchstart', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio);
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, []);

  useEffect(() => {
    if (!saveState || screen !== 'playing') return;
    storageService.saveState(saveState);
    setHasSave(true);
    EventBus.emit(GameEvents.SYNC_WORLD_STATE, {
      isCafeteriaEmployee: saveState.isCafeteriaEmployee,
      hasScythe: saveState.hasScythe,
      hasFishingRod: saveState.hasFishingRod,
      hasAxe: saveState.hasAxe,
      bikeOwned: saveState.bikeOwned,
      introCompleted: saveState.introCompleted,
      townHallChallengeAccepted: saveState.townHallChallengeAccepted,
      coffeeQuestActive: saveState.coffeeQuestActive,
      cafeCleanTaskActive: saveState.cafeCleanTaskActive,
      lang,
      day: saveState.day,
      timeMinutes: saveState.timeMinutes,
      weather: saveState.weather,
      season: saveState.season,
      fireplaceOn: saveState.fireplaceOn,
    });
  }, [saveState, screen, lang]);

  useEffect(() => {
    if (screen !== 'playing' || !saveState || (saveState.currentChapter ?? 1) !== 1) return;
    const ch1 = CHAPTERS.find((c) => c.chapter === 1);
    const done = saveState.chapterTasksDone ?? [];
    if (ch1 && ch1.tasks.every((t) => done.includes(t.id))) {
      const timer = window.setTimeout(() => {
        showToast(
          lang === 'pt-BR'
            ? 'Todas as missões concluídas! Durma para o Capítulo 2.'
            : 'All missions complete! Sleep for Chapter 2.'
        );
      }, 2200);
      return () => window.clearTimeout(timer);
    }
  }, [screen, saveState?.currentChapter, saveState?.chapterTasksDone, lang, showToast]);

  useEffect(() => {
    if (
      screen !== 'playing' ||
      !saveState ||
      saveState.introCompleted ||
      introDoorOpened ||
      welcomeIntroPhase === 'in'
    ) {
      audioService.stopKnockLoop();
      return;
    }
    audioService.startKnockLoop(1500);
    return () => {
      audioService.stopKnockLoop();
    };
  }, [screen, saveState?.introCompleted, introDoorOpened, welcomeIntroPhase]);

  // 6:00 AM (360) to 2:00 AM (1560) Clock in 10-min increments + Pass-out at 2:00 AM
  useEffect(() => {
    if (screen !== 'playing') return;
    const timer = window.setInterval(() => {
      setSaveState((prev) => {
        if (!prev) return prev;
        const nextMinutes = prev.timeMinutes + 10;
        if (nextMinutes >= 1560) {
          // Passed out at 2:00 AM! Wake up at 06:00 in apartment with reduced energy
          const nextDay = prev.day + 1;
          const nextSeason = nextDay % 7 === 1 ? rollRandomSeason(prev.season) : prev.season;
          const nextWeather = rollWeatherForSeason(nextSeason);
          showToast(
            lang === 'pt-BR'
              ? 'Você ficou acordado após as 02:00 e desmaiou! Acordou no apartamento com menos energia.'
              : 'You stayed up past 2:00 AM and passed out! Woke up in your apartment with less energy.'
          );
          EventBus.emit(GameEvents.CHANGE_LOCATION, 'room');
          const resetRelations = { ...prev.npcRelations };
          (Object.keys(resetRelations) as NpcId[]).forEach((id) => {
            resetRelations[id] = { ...resetRelations[id], giftedToday: false, talkedToday: false };
          });
          return {
            ...prev,
            day: nextDay,
            timeMinutes: 360,
            season: nextSeason,
            weather: nextWeather,
            health: 50,
            npcRelations: resetRelations,
          };
        }
        return {
          ...prev,
          timeMinutes: nextMinutes,
        };
      });
    }, 8000);
    return () => window.clearInterval(timer);
  }, [showToast, screen]);

  useEffect(() => {
    const anyModalOpen =
      screen !== 'playing' ||
      isShopOpen ||
      isAvatarOpen ||
      isInventoryOpen ||
      isMapOpen ||
      isHelpOpen ||
      isSuggestionOpen ||
      isChapter1EndingOpen ||
      isIntroCutsceneOpen ||
      isFishingOpen ||
      isCafeMenuOpen ||
      isPauseOpen ||
      isConsoleOpen ||
      Boolean(dialogue) ||
      Boolean(activeJob) ||
      Boolean(farmMinigame) ||
      welcomeIntroPhase !== 'none' ||
      Boolean(
        saveState &&
          !saveState.tutorialDismissed &&
          ((!saveState.introCompleted && !introTutorialSeen && !introDoorOpened) ||
            (saveState.introCompleted && !waitingIntroExit))
      );
    EventBus.emit(GameEvents.SET_INPUT_FOCUSED, anyModalOpen);
    if (!anyModalOpen && document.activeElement instanceof HTMLButtonElement) {
      document.activeElement.blur();
    }
  }, [screen, isShopOpen, isAvatarOpen, isInventoryOpen, isMapOpen, isHelpOpen, isSuggestionOpen, isChapter1EndingOpen, isIntroCutsceneOpen, isFishingOpen, isCafeMenuOpen, isPauseOpen, isConsoleOpen, dialogue, activeJob, farmMinigame, welcomeIntroPhase, saveState, introTutorialSeen, introDoorOpened, waitingIntroExit]);

  useEffect(() => {
    EventBus.emit(GameEvents.SELECT_HOTBAR_ITEM, hotbarSlots[activeSlot] ?? null);
  }, [hotbarSlots, activeSlot]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (screen !== 'playing') return;
      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === "'") {
        if (!isConsoleOpen) {
          e.preventDefault();
          setIsConsoleOpen(true);
        }
        return;
      }
      if (isConsoleOpen) return;
      if (e.key === 'Escape') {
        if (isMapOpen) {
          setIsMapOpen(false);
          return;
        }
        if (
          !isShopOpen &&
          !isAvatarOpen &&
          !isInventoryOpen &&
          !isSuggestionOpen &&
          !isHelpOpen &&
          !isChapter1EndingOpen &&
          !isCafeMenuOpen &&
          !isIntroCutsceneOpen &&
          !isFishingOpen &&
          !dialogue &&
          !activeJob
        ) {
          setIsPauseOpen((prev) => !prev);
        }
        return;
      }
      if (
        isPauseOpen ||
        isShopOpen ||
        isAvatarOpen ||
        isSuggestionOpen ||
        isHelpOpen ||
        isChapter1EndingOpen ||
        isCafeMenuOpen ||
        isIntroCutsceneOpen ||
        isFishingOpen ||
        Boolean(dialogue) ||
        Boolean(activeJob)
      ) {
        return;
      }
      if (e.key.toLowerCase() === 'm' && !isInventoryOpen) {
        setIsMapOpen((prev) => !prev);
      } else if (e.key.toLowerCase() === 'i' && !isMapOpen) {
        setIsInventoryOpen((prev) => !prev);
      } else if (!isInventoryOpen && !isMapOpen && ['1', '2', '3'].includes(e.key)) {
        setActiveSlot(Number(e.key) - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    screen,
    isConsoleOpen,
    isPauseOpen,
    isShopOpen,
    isAvatarOpen,
    isInventoryOpen,
    isMapOpen,
    isSuggestionOpen,
    isHelpOpen,
    isChapter1EndingOpen,
    isCafeMenuOpen,
    isIntroCutsceneOpen,
    isFishingOpen,
    dialogue,
    activeJob,
  ]);

  const buildNpcDialogue = useCallback(
    (npcId: NpcId, state: PlayerSaveState, activeLang: Language = lang): DialogueState => {
      const npc = NPCS[npcId];
      const disp = getNpcDisplay(npcId, activeLang);
      const isPt = activeLang === 'pt-BR';
      const rel = state.npcRelations[npcId] ?? {
        friendship: 0,
        romance: 0,
        giftedToday: false,
      };
      const mailQ = state.mailQueue ?? [];
      const mailDeliv = state.mailDeliveredCount ?? 0;
      const canDeliverMail =
        mailQ.length > 0 && mailDeliv < mailQ.length && mailQ[mailDeliv] === npcId;

      const buildBase = (): DialogueState => {
      if (npcId === 'well') {
        return {
          npcId,
          npcName: disp.name,
          npcRole: disp.role,
          relation: rel,
          romanceable: npc.romanceable,
          canDeliverEggs: true,
          eggsCount: state.eggsCount ?? 0,
          text: isPt
            ? 'Oi! Se você colher todos os 6 ovos do galinheiro e trouxer para mim, te pago $100 por eles!'
            : 'Hi! If you collect all 6 eggs from the coop and bring them to me, I’ll pay you $100!',
        };
      }

      const activeQuest = LINEAR_QUESTS[state.currentQuestIndex];

      if (npcId === 'rufus') {
        const wood = state.woodCount ?? 0;
        return {
          npcId,
          npcName: disp.name,
          npcRole: disp.role,
          relation: rel,
          romanceable: npc.romanceable,
          canSellWood: true,
          woodCount: wood,
          text: isPt
            ? wood > 0
              ? `E aí, parceiro! Bom bater um papo. Vi que você trouxe ${wood} madeira(s) — quer vender por $5 cada (+$${wood * 5})?`
              : 'Sempre bom bater um papo por aqui! Se cortar árvores por Yarville e me trouxer madeira, eu te pago $5 por cada uma.'
            : wood > 0
            ? `Hey there, friend! Always good to chat. Looks like you brought ${wood} wood — want to sell them for $5 each (+$${wood * 5})?`
            : 'Always great to have a good chat! Whenever you chop trees around Yarville and bring me wood, I will pay you $5 per log.',
        };
      }

      if (npcId === 'matt') {
        if (!state.townHallChallengeAccepted) {
          return {
            npcId,
            npcName: disp.name,
            npcRole: disp.role,
            relation: rel,
            romanceable: npc.romanceable,
            text: isPt
              ? 'Que bom que veio até a minha casa! Você aceita minha proposta de concorrer e assumir as missões do Capítulo 1?'
              : 'I am so glad you came to my house! Do you accept my proposal to run for mayor and take on the Chapter 1 missions?',
            canAcceptMayorChallenge: true,
          };
        }
        return {
          npcId,
          npcName: disp.name,
          npcRole: disp.role,
          relation: rel,
          romanceable: npc.romanceable,
          text: isPt
            ? 'Excelente! Confira todas as suas tarefas no menu lateral à esquerda para concluir o Capítulo 1!'
            : 'Awesome! Check all your tasks in the side menu on the left to complete Chapter 1!',
        };
      }

      if (npcId === 'kai') {
        if (!state.townHallChallengeAccepted) {
          return {
            npcId,
            npcName: disp.name,
            npcRole: disp.role,
            relation: rel,
            romanceable: npc.romanceable,
            text: isPt
              ? 'Oi! Antes de começar no Centro de Tecnologia, passe na casa do Prefeito Matt na Fazenda do Prefeito para aceitar as missões!'
              : "Hey! Before starting at the Tech Center, visit Mayor Matt at Mayor's Farm to accept your missions first!",
          };
        }
        const days = state.officeDaysWorked ?? 0;
        if (!state.isOfficeEmployee) {
          return {
            npcId,
            npcName: disp.name,
            npcRole: disp.role,
            relation: rel,
            romanceable: npc.romanceable,
            text: isPt
              ? 'Oi! Precisamos de um programador para reforçar a segurança digital de Yarville. Você aceita trabalhar conosco nos computadores daqui?'
              : 'Hey! We need a programmer to protect Yarville’s digital security. Will you accept working with us at the computers here?',
            canGetHiredOffice: true,
          };
        }
        if (days >= 4) {
          return {
            npcId,
            npcName: disp.name,
            npcRole: disp.role,
            relation: rel,
            romanceable: npc.romanceable,
            text: isPt
              ? 'Incrível! Você completou os 4 dias protegendo a rede de Yarville! Pode continuar fazendo turnos extras quando quiser.'
              : 'Awesome! You completed all 4 days securing Yarville’s network! You can still work extra coding shifts anytime.',
          };
        }
        if (state.officeLastWorkedDay === state.day) {
          return {
            npcId,
            npcName: disp.name,
            npcRole: disp.role,
            relation: rel,
            romanceable: npc.romanceable,
            text: isPt
              ? `Bom trabalho hoje! (${days}/4 dias concluídos). Volte amanhã para o próximo turno de segurança.`
              : `Great work today! (${days}/4 days completed). Come back tomorrow for your next security shift.`,
          };
        }
        return {
          npcId,
          npcName: disp.name,
          npcRole: disp.role,
          relation: rel,
          romanceable: npc.romanceable,
          text: isPt
            ? `Sente em qualquer computador e complete o código de segurança de hoje! (${days}/4 dias concluídos).`
            : `Sit at any computer and complete today’s security code challenge! (${days}/4 days completed).`,
        };
      }

      if (npcId === 'claud') {
        if (!state.townHallChallengeAccepted) {
          return {
            npcId,
            npcName: disp.name,
            npcRole: disp.role,
            relation: rel,
            romanceable: npc.romanceable,
            text: isPt
              ? 'E aí! Primeiro passe na casa do Prefeito Matt na fazenda para aceitar as missões, depois volte aqui nos Correios!'
              : 'Hey there! Visit Mayor Matt at his farmhouse to accept the missions first, then come back to the Post Office!',
          };
        }
        const queue = state.mailQueue ?? [];
        const delivered = state.mailDeliveredCount ?? 0;
        if (queue.length > 0) {
          const orderedList = queue
            .map((id, idx) => `${idx + 1}. ${getNpcDisplay(id, activeLang).name}`)
            .join(', ');
          const nextId = queue[delivered];
          const nextTarget = getNpcDisplay(nextId, activeLang).name;
          const nextLoc = getNpcLocationHint(nextId, activeLang);
          return {
            npcId,
            npcName: disp.name,
            npcRole: disp.role,
            relation: rel,
            romanceable: npc.romanceable,
            text: isPt
              ? `Você ainda tem cartas para entregar (${delivered}/${queue.length})! Ordem: ${orderedList}. Próximo: ${nextTarget} (${nextLoc}).`
              : `You still have letters to deliver (${delivered}/${queue.length})! Order: ${orderedList}. Next: ${nextTarget} (${nextLoc}).`,
          };
        }
        return {
          npcId,
          npcName: disp.name,
          npcRole: disp.role,
          relation: rel,
          romanceable: npc.romanceable,
          text: isPt
            ? 'E aí! Quer pegar a missão dos Correios? Preciso entregar 10 cartas para moradores em ordem aleatória — paga $200 ao concluir!'
            : 'Hey there! Want to start the Mail Delivery quest? Deliver 10 letters to residents in random order — pays $200 when finished!',
          canStartMailQuest: true,
        };
      }

      if (npcId === 'bento') {
        if (!state.townHallChallengeAccepted) {
          return {
            npcId,
            npcName: disp.name,
            npcRole: disp.role,
            relation: rel,
            romanceable: npc.romanceable,
            text: isPt
              ? 'Olá! Vá até a casa do Prefeito Matt na fazenda primeiro para aceitar as missões, depois venha falar comigo!'
              : 'Hello! Go to Mayor Matt’s farmhouse first to accept the missions, then come talk to me!',
          };
        }
        if (state.chapterTasksDone?.includes('ch1_coffee')) {
          return {
            npcId,
            npcName: disp.name,
            npcRole: disp.role,
            relation: rel,
            romanceable: npc.romanceable,
            text: isPt
              ? 'Obrigado pelos 20 grãos de café! A cafeteria está bombando hoje. Quando quiser, pode fazer um turno de barista ou ajudar com as mesas!'
              : 'Thanks for the 20 coffee beans! The café is booming today. Feel free to work a barista shift or help with the tables anytime!',
          };
        }
        if (!state.isCafeteriaEmployee) {
          return {
            npcId,
            npcName: disp.name,
            npcRole: disp.role,
            relation: rel,
            romanceable: npc.romanceable,
            text: isPt
              ? 'Olá! Preciso de ajuda na Cafeteria e no Campo de Café Rural. Aceita trabalhar comigo?'
              : 'Hello! I need help at the Coffee Shop and our Rural Coffee Field. Want to take the job?',
            questOffer: activeQuest?.id === 'q1_get_hired' ? activeQuest : undefined,
            canGetHired: true,
          };
        }
        if (state.coffeeQuestActive && state.coffeeBeans >= 20) {
          return {
            npcId,
            npcName: disp.name,
            npcRole: disp.role,
            relation: rel,
            romanceable: npc.romanceable,
            text: isPt
              ? 'Maravilha! Você colheu os 20 grãos fresquinhos no Campo de Café! Pode concluir a entrega agora.'
              : 'Wonderful! You harvested 20 fresh coffee beans! Complete the delivery now.',
            questOffer: activeQuest,
            canCompleteQuest: true,
          };
        }
        return {
          npcId,
          npcName: disp.name,
          npcRole: disp.role,
          relation: rel,
          romanceable: npc.romanceable,
          text: isPt
            ? 'Vá ao Campo de Café Rural no norte com sua enxada, colha 20 grãos e traga para mim!'
            : 'Head to the Rural Coffee Field up north with your hoe, harvest 20 beans and bring them to me!',
        };
      }

      if (npcId === 'marina') {
        if (state.timeMinutes >= 1080) {
          return {
            npcId,
            npcName: disp.name,
            npcRole: disp.role,
            relation: rel,
            romanceable: npc.romanceable,
            text: isPt
              ? 'Ufa, já passou das 18:00 e o Mercado fechou! Amanhã abrimos de novo.'
              : 'Whew, past 6:00 PM so the Market is closed! We open again tomorrow morning.',
          };
        }
        const canComplete = state.currentQuestIndex === 2;
        return {
          npcId,
          npcName: disp.name,
          npcRole: disp.role,
          relation: rel,
          romanceable: npc.romanceable,
          text: isPt
            ? 'Bem-vindo ao Mercado! Explore as prateleiras para comprar presentes, melhorias ou vender seus peixes.'
            : 'Welcome to the Market! Check the shelves for gifts, upgrades, or to sell your fish.',
          questOffer: canComplete ? activeQuest : undefined,
          canCompleteQuest: canComplete,
        };
      }

      if (npcId === 'clara') {
        const canComplete = state.currentQuestIndex === 3 && rel.friendship >= 20;
        return {
          npcId,
          npcName: disp.name,
          npcRole: disp.role,
          relation: rel,
          romanceable: npc.romanceable,
          text: isPt
            ? rel.friendship >= 20
              ? 'Adoro conversar com você! Você já é um dos meus vizinhos favoritos em Yarville.'
              : 'Oi! Adoro desenhar os prédios pela avenida. Vamos conversar mais qualquer hora!'
            : rel.friendship >= 20
            ? 'I love chatting with you! You are one of my favorite neighbors in Yarville.'
            : 'Hey there! I love sketching buildings along the avenue. Stop by and chat anytime!',
          questOffer: state.currentQuestIndex === 3 ? activeQuest : undefined,
          canCompleteQuest: canComplete,
        };
      }

      return {
        npcId,
        npcName: disp.name,
        npcRole: disp.role,
        relation: rel,
        romanceable: npc.romanceable,
        text: getCityDialogue(npcId, activeLang),
      };
      };

      return { ...buildBase(), canDeliverMail };
    },
    [lang]
  );

  useEffect(() => {
    const onLocationChanged = (loc: GameLocation) => {
      setNpcMenu(null);
      if (screen === 'playing') {
        setSaveState((prev) => (prev ? { ...prev, lastLocation: loc } : prev));
      }
    };
    const onToast = (msg: string) => showToast(msg);

    const onOpenNpcMenu = (payload: OpenNpcMenuPayload) => {
      setNpcMenu(payload);
    };

    const onOpenNpcDialogue = ({ npcId }: OpenNpcDialoguePayload) => {
      setSaveState((prev) => {
        if (!prev) return prev;
        setDialogue(buildNpcDialogue(npcId, prev));
        return prev;
      });
    };

    const onOpenPetDialogue = ({ petId }: { petId: 'capitu' | 'megan' | 'serrano' | 'illa_maria' | 'emma' }) => {
      const isPt = lang === 'pt-BR';
      const name =
        petId === 'capitu'
          ? 'Capitu'
          : petId === 'megan'
          ? 'Megan'
          : petId === 'serrano'
          ? 'Serrano'
          : petId === 'illa_maria'
          ? 'Illa Maria'
          : 'Emma';
      const role = isPt
        ? petId === 'capitu'
          ? 'Schnauzer da Família'
          : petId === 'megan'
          ? 'Shih Tzu da Família'
          : petId === 'serrano'
          ? 'Cavalo da Fazenda'
          : petId === 'illa_maria'
          ? 'Lulu da Pomerânia'
          : 'Gatinha Preta da Família'
        : petId === 'capitu'
        ? 'Family Schnauzer'
        : petId === 'megan'
        ? 'Family Shih Tzu'
        : petId === 'serrano'
        ? 'Farm Horse'
        : petId === 'illa_maria'
        ? 'Pomeranian'
        : 'Family Black Cat';
      const text =
        petId === 'capitu'
          ? isPt
            ? 'Au au! Capitu abana o rabinho feliz e olha para você com seus olhinhos brilhantes e bigodinho branco!'
            : 'Woof woof! Capitu wags her tail happily and looks at you with her bright eyes and fluffy white beard!'
          : petId === 'megan'
          ? isPt
            ? 'Au au! Megan balança o lacinho vermelho, dá um pulinho animado e pede um cafuné!'
            : 'Woof woof! Megan shakes her little red bow, gives an excited hop, and asks for pets!'
          : petId === 'serrano'
          ? isPt
            ? 'Iiihaaa! Serrano bate o casco suavemente no chão e encosta o focinho pedindo um carinho!'
            : 'Neigh! Serrano taps his hoof gently and nudges you affectionately for some pets!'
          : petId === 'illa_maria'
          ? isPt
            ? 'Au au! Illa Maria balança a jubinha dourada fofinha e dá voltinhas animadas pela sala!'
            : 'Woof woof! Illa Maria shakes her fluffy golden coat and spins happily around the living room!'
          : isPt
          ? 'Miau... Emma abre os olhinhos amarelos brilhantes na cama do Arthur e se espreguiça devagar!'
          : 'Meow... Emma opens her bright yellow eyes on Arthur’s bed and stretches lazily!';
      setDialogue({
        npcId: 'matt',
        petId,
        npcName: name,
        npcRole: role,
        text,
        relation: { friendship: 100, romance: 0, talkedToday: false, giftedToday: false },
        romanceable: false,
      });
    };

    const onSleepInBed = () => {
      setSaveState((prev) => {
        if (!prev) return prev;
        const nextDay = prev.day + 1;
        const nextSeason =
          nextDay % 7 === 1 ? rollRandomSeason(prev.season) : prev.season;
        const nextWeather = rollWeatherForSeason(nextSeason);
        const resetRelations = { ...prev.npcRelations };
        (Object.keys(resetRelations) as NpcId[]).forEach((id) => {
          resetRelations[id] = { ...resetRelations[id], giftedToday: false, talkedToday: false };
        });
        const prevTasks = prev.chapterTasksDone ?? [];
        const ch1Def = CHAPTERS.find((c) => c.chapter === 1);
        const unlockedChapter2 =
          (prev.currentChapter ?? 1) === 1 &&
          Boolean(ch1Def && ch1Def.tasks.every((t) => prevTasks.includes(t.id)));
        const nextChapter = unlockedChapter2 ? 2 : prev.currentChapter ?? 1;
        setDayTransition({
          fromDay: prev.day,
          toDay: nextDay,
          season: nextSeason,
          weather: nextWeather,
        });
        window.setTimeout(() => {
          setDayTransition(null);
          if (unlockedChapter2) {
            audioService.playCoinSound();
            setIsChapter1EndingOpen(true);
          } else {
            showToast(
              lang === 'pt-BR'
                ? `Bom dia! Dia ${nextDay} — Clima: ${nextWeather}.`
                : `Good morning! Day ${nextDay} — Weather: ${nextWeather}.`
            );
          }
        }, 2600);
        return {
          ...prev,
          day: nextDay,
          timeMinutes: 360,
          season: nextSeason,
          weather: nextWeather,
          health: 100,
          currentChapter: nextChapter,
          npcRelations: resetRelations,
        };
      });
    };

    const onOpenSupermarket = (payload?: { tab?: MarketTab }) => {
      setSaveState((curr) => {
        if (curr && curr.lastLocation !== 'supermarket') return curr;
        setShopMode('market');
        setShopTab(payload?.tab ?? 'food');
        setIsShopOpen(true);
        return curr;
      });
    };
    const onOpenTailorShop = () => {
      setSaveState((curr) => {
        if (curr && curr.lastLocation !== 'tailor_shop') return curr;
        setShopMode('tailor');
        setShopTab('outfits');
        setIsShopOpen(true);
        return curr;
      });
    };
    const onChopTree = () => {
      ensureItemInHotbar('wood');
      setSaveState((prev) => {
        if (!prev) return prev;
        const nextWood = (prev.woodCount ?? 0) + 1;
        showToast(
          lang === 'pt-BR'
            ? `+1 Madeira coletada! (Total: ${nextWood}) — Venda na Loja de Construção.`
            : `+1 Wood chopped! (Total: ${nextWood}) — Sell at the Construction Shop.`,
        );
        return { ...prev, woodCount: nextWood };
      });
    };
    const onCollectEgg = (payload?: { nestIdx?: number }) => {
      setFarmMinigame({ mode: 'egg', nestIdx: payload?.nestIdx });
    };
    const onMilkCow = () => {
      setFarmMinigame({ mode: 'milk' });
    };
    const onOpenConstructionShop = () => {
      removeItemFromHotbar('wood');
      setSaveState((prev) => {
        if (!prev) return prev;
        const wood = prev.woodCount ?? 0;
        if (wood <= 0) {
          showToast(
            lang === 'pt-BR'
              ? 'Você não tem madeira! Corte árvores nas áreas verdes da cidade.'
              : 'You have no wood! Chop trees in the green areas of town.',
          );
          return prev;
        }
        const earned = wood * 5;
        audioService.playCoinSound();
        showToast(
          lang === 'pt-BR'
            ? `Vendeu ${wood} madeira(s) por +$${earned}!`
            : `Sold ${wood} wood for +$${earned}!`,
        );
        return { ...prev, coins: prev.coins + earned, woodCount: 0 };
      });
    };
    const onInteractionPrompt = (label: string | null) => setInteractionPrompt(label);
    const onStartShift = ({ job }: { job: 'cafeteria' | 'store' | 'office' }) => {
      if (job === 'office') {
        setSaveState((prev) => {
          if (!prev) return prev;
          if (!prev.isOfficeEmployee) {
            showToast(
              lang === 'pt-BR'
                ? 'Fale com o Lucas no Centro de Tecnologia primeiro para aceitar o trabalho de programação!'
                : 'Talk to Lucas at the Tech Center first to accept the programming job!'
            );
            return prev;
          }
          if (prev.officeLastWorkedDay === prev.day) {
            const days = prev.officeDaysWorked ?? 0;
            showToast(
              lang === 'pt-BR'
                ? `Você já programou hoje (${days}/4 dias)! Volte amanhã.`
                : `You already coded today (${days}/4 days)! Come back tomorrow.`
            );
            return prev;
          }
          setActiveJob('office');
          return prev;
        });
        return;
      }
      setActiveJob(job);
    };
    const onOpenCafeMenu = () => {
      setIsCafeMenuOpen(true);
    };
    const onChillAtCafeTable = () => {
      setSaveState((prev) => {
        if (!prev) return prev;
        showToast(
          lang === 'pt-BR'
            ? 'Você passou 1 hora tomando café e relaxando (+15 Energia, +10 Fome)!'
            : 'You spent 1 hour drinking coffee and chilling (+15 Energy, +10 Hunger)!'
        );
        return {
          ...prev,
          timeMinutes: Math.min(1550, prev.timeMinutes + 60),
          health: Math.min(100, prev.health + 15),
          hunger: Math.min(100, prev.hunger + 10),
        };
      });
    };
    const onSwimInPool = () => {
      setSaveState((prev) => {
        if (!prev) return prev;
        if (prev.coins < 2) {
          showToast(
            lang === 'pt-BR'
              ? 'Dinheiro insuficiente! Nadar na piscina custa $2.'
              : 'Not enough money! Swimming in the pool costs $2.'
          );
          return prev;
        }
        audioService.playCoinSound();
        showToast(
          lang === 'pt-BR'
            ? 'Você pagou $2 e passou 1 hora nadando na piscina!'
            : 'You paid $2 and spent 1 hour swimming in the pool!'
        );
        return {
          ...prev,
          coins: prev.coins - 2,
          timeMinutes: Math.min(1550, prev.timeMinutes + 60),
        };
      });
    };
    const onCleanCafeTable = () => {
      audioService.playCoinSound();
      setCafeTablesCleaned((prevCount) => {
        const nextCount = prevCount + 1;
        if (nextCount >= 4) {
          setSaveState((prev) => {
            if (!prev) return prev;
            const prevTasks = prev.chapterTasksDone ?? [];
            const nextTasks = prevTasks.includes('ch1_cafe_clean')
              ? prevTasks
              : [...prevTasks, 'ch1_cafe_clean'];
            let nextChapter = prev.currentChapter ?? 1;
            const chDef = CHAPTERS.find((c) => c.chapter === nextChapter);
            if (nextChapter > 1 && chDef && chDef.tasks.every((t) => nextTasks.includes(t.id)) && nextChapter < 4) {
              nextChapter += 1;
            }
            return {
              ...prev,
              coins: prev.coins + 2 + 200,
              reputation: prev.reputation + 5,
              cafeCleanTaskActive: false,
              chapterTasksDone: nextTasks,
              currentChapter: nextChapter,
            };
          });
          showToast(
            lang === 'pt-BR'
              ? 'Todas as 4 mesas foram limpas! (+$2 pela mesa + $200 pela missão)!'
              : 'All 4 tables cleaned! (+$2 per table + $200 mission reward)!'
          );
          return 0;
        }
        setSaveState((prev) => (prev ? { ...prev, coins: prev.coins + 2 } : prev));
        showToast(
          lang === 'pt-BR'
            ? `Mesa limpa! +$2 (${nextCount}/4)`
            : `Table cleaned! +$2 (${nextCount}/4)`
        );
        return nextCount;
      });
    };
    const onTriggerIntroDoor = () => {
      setIsIntroCutsceneOpen(true);
    };
    const onOpenFishing = () => {
      setSaveState((prev) => {
        if (!prev) return prev;
        if (!prev.hasFishingRod) {
          showToast(
            lang === 'pt-BR'
              ? 'Você precisa de uma Vara de Pescar! Compre uma nas prateleiras do Mercado.'
              : 'You need a Fishing Rod! Buy one from the Supermarket shelves.'
          );
          return prev;
        }
        if (heldHotbarItemRef.current !== 'fishing_rod') {
          showToast(
            lang === 'pt-BR'
              ? 'Selecione a Vara de Pescar na sua mão (barra de itens) para pescar!'
              : 'Hold the Fishing Rod in your hand (hotbar) to fish!'
          );
          return prev;
        }
        setIsFishingOpen(true);
        return prev;
      });
    };
    const onOpenLoreBook = (payload?: { bookIndex?: number }) => {
      const idx = payload?.bookIndex ?? 1;
      setOpenLoreBookIndex(idx);
      setSaveState((prev) => {
        if (!prev) return prev;
        const prevTasks = prev.chapterTasksDone ?? [];
        if (prevTasks.includes('ch2_lore')) return prev;
        return { ...prev, chapterTasksDone: [...prevTasks, 'ch2_lore'] };
      });
    };
    const onCollectLore = (col: TownCollectible) => {
      setSaveState((prev) => {
        if (!prev) return prev;
        const already = prev.collectedLoreIds?.includes(col.id);
        const nextLore = already ? prev.collectedLoreIds : [...(prev.collectedLoreIds ?? []), col.id];
        const nextTasks = prev.chapterTasksDone ?? [];
        const updatedTasks = nextTasks.includes('ch2_lore') ? nextTasks : [...nextTasks, 'ch2_lore'];
        return { ...prev, collectedLoreIds: nextLore, chapterTasksDone: updatedTasks };
      });
      showToast(`${col.title}: "${col.loreText}"`);
    };
    const onCompleteChapterTask = ({ taskId, rewardCoins = 0 }: { taskId: string; rewardCoins?: number }) => {
      if (rewardCoins > 0) audioService.playCoinSound();
      setSaveState((prev) => {
        if (!prev) return prev;
        const prevTasks = prev.chapterTasksDone ?? [];
        const nextTasks = prevTasks.includes(taskId) ? prevTasks : [...prevTasks, taskId];
        let nextChapter = prev.currentChapter ?? 1;
        const chDef = CHAPTERS.find((c) => c.chapter === nextChapter);
        if (nextChapter > 1 && chDef && chDef.tasks.every((t) => nextTasks.includes(t.id)) && nextChapter < 4) {
          nextChapter += 1;
          showToast(
            lang === 'pt-BR'
              ? `Capítulo ${nextChapter} desbloqueado!`
              : `Chapter ${nextChapter} unlocked!`
          );
        } else if (rewardCoins > 0) {
          showToast(
            lang === 'pt-BR'
              ? `Tarefa concluída! +$${rewardCoins}`
              : `Task complete! +$${rewardCoins}`
          );
        }
        return {
          ...prev,
          coins: prev.coins + rewardCoins,
          chapterTasksDone: nextTasks,
          currentChapter: nextChapter,
        };
      });
    };

    const onStartPostalMission = () => {
      setSaveState((prev) => {
        if (!prev) return prev;
        if (prev.mailQueue && prev.mailQueue.length > 0) {
          const nextName = getNpcDisplay(prev.mailQueue[prev.mailDeliveredCount ?? 0], lang).name;
          showToast(
            lang === 'pt-BR'
              ? `Entrega em andamento! Próximo: ${nextName}`
              : `Already delivering! Next: ${nextName}`
          );
          return prev;
        }
        const pool: NpcId[] = ['bento', 'marina', 'clara', 'lucas', 'maya', 'leo', 'sofia', 'gina', 'sara', 'rufus'];
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [pool[i], pool[j]] = [pool[j], pool[i]];
        }
        const batch = pool.slice(0, 10);
        const orderText = batch.map((id, i) => `${i + 1}. ${getNpcDisplay(id, lang).name}`).join(', ');
        showToast(
          lang === 'pt-BR'
            ? `Missão dos Correios ($200): ${orderText}`
            : `Mail Quest ($200): ${orderText}`
        );
        const prevAccepted = prev.acceptedQuests ?? [];
        const nextAccepted = prevAccepted.includes('ch1_mail')
          ? prevAccepted
          : [...prevAccepted, 'ch1_mail'];
        return {
          ...prev,
          acceptedQuests: nextAccepted,
          mailQueue: batch,
          mailDeliveredCount: 0,
        };
      });
    };

    const onHarvestRuralCoffee = () => {
      ensureItemInHotbar('coffee_bean');
      audioService.playCoinSound();
      setSaveState((prev) => {
        if (!prev) return prev;
        const nextBeans = prev.coffeeBeans + 2;
        showToast(
          lang === 'pt-BR'
            ? `Grãos de café colhidos! +$10 ($5/grão) (${nextBeans}/20)`
            : `Harvested coffee beans! +$10 ($5/bean) (${nextBeans}/20)`
        );
        return {
          ...prev,
          coins: prev.coins + 10,
          coffeeBeans: nextBeans,
        };
      });
    };

    EventBus.on(GameEvents.START_POSTAL_MISSION, onStartPostalMission);
    EventBus.on(GameEvents.HARVEST_RURAL_COFFEE, onHarvestRuralCoffee);
    EventBus.on(GameEvents.CHOP_TREE, onChopTree);
    EventBus.on(GameEvents.COLLECT_EGG, onCollectEgg);
    EventBus.on(GameEvents.MILK_COW, onMilkCow);
    EventBus.on(GameEvents.OPEN_TAILOR_SHOP, onOpenTailorShop);
    EventBus.on(GameEvents.OPEN_CONSTRUCTION_SHOP, onOpenConstructionShop);
    EventBus.on(GameEvents.START_SHIFT, onStartShift);
    const onOpenAvatarCustomizer = () => setIsAvatarOpen(true);
    EventBus.on(GameEvents.OPEN_CAFE_MENU, onOpenCafeMenu);
    EventBus.on(GameEvents.OPEN_AVATAR_CUSTOMIZER, onOpenAvatarCustomizer);
    EventBus.on(GameEvents.CHILL_AT_CAFE_TABLE, onChillAtCafeTable);
    EventBus.on(GameEvents.CLEAN_CAFE_TABLE, onCleanCafeTable);
    EventBus.on(GameEvents.SWIM_IN_POOL, onSwimInPool);
    EventBus.on(GameEvents.TRIGGER_INTRO_DOOR, onTriggerIntroDoor);
    const onIntroDoorOpened = () => setIntroDoorOpened(true);
    EventBus.on(GameEvents.INTRO_DOOR_OPENED, onIntroDoorOpened);
    EventBus.on(GameEvents.OPEN_FISHING, onOpenFishing);
    EventBus.on(GameEvents.OPEN_LORE_BOOK, onOpenLoreBook);
    EventBus.on(GameEvents.COLLECT_LORE, onCollectLore);
    EventBus.on(GameEvents.COMPLETE_CHAPTER_TASK, onCompleteChapterTask);
    EventBus.on(GameEvents.LOCATION_CHANGED, onLocationChanged);
    EventBus.on(GameEvents.SHOW_TOAST, onToast);
    EventBus.on(GameEvents.OPEN_NPC_MENU, onOpenNpcMenu);
    EventBus.on(GameEvents.OPEN_NPC_DIALOGUE, onOpenNpcDialogue);
    EventBus.on(GameEvents.OPEN_PET_DIALOGUE, onOpenPetDialogue);
    EventBus.on(GameEvents.SLEEP_IN_BED, onSleepInBed);
    EventBus.on(GameEvents.OPEN_SUPERMARKET, onOpenSupermarket);
    EventBus.on(GameEvents.INTERACTION_PROMPT, onInteractionPrompt);

    return () => {
      EventBus.off(GameEvents.START_POSTAL_MISSION, onStartPostalMission);
      EventBus.off(GameEvents.HARVEST_RURAL_COFFEE, onHarvestRuralCoffee);
      EventBus.off(GameEvents.CHOP_TREE, onChopTree);
      EventBus.off(GameEvents.COLLECT_EGG, onCollectEgg);
      EventBus.off(GameEvents.MILK_COW, onMilkCow);
      EventBus.off(GameEvents.OPEN_TAILOR_SHOP, onOpenTailorShop);
      EventBus.off(GameEvents.OPEN_CONSTRUCTION_SHOP, onOpenConstructionShop);
      EventBus.off(GameEvents.START_SHIFT, onStartShift);
      EventBus.off(GameEvents.OPEN_CAFE_MENU, onOpenCafeMenu);
      EventBus.off(GameEvents.OPEN_AVATAR_CUSTOMIZER, onOpenAvatarCustomizer);
      EventBus.off(GameEvents.CHILL_AT_CAFE_TABLE, onChillAtCafeTable);
      EventBus.off(GameEvents.CLEAN_CAFE_TABLE, onCleanCafeTable);
      EventBus.off(GameEvents.SWIM_IN_POOL, onSwimInPool);
      EventBus.off(GameEvents.TRIGGER_INTRO_DOOR, onTriggerIntroDoor);
      EventBus.off(GameEvents.INTRO_DOOR_OPENED, onIntroDoorOpened);
      EventBus.off(GameEvents.OPEN_FISHING, onOpenFishing);
      EventBus.off(GameEvents.OPEN_LORE_BOOK, onOpenLoreBook);
      EventBus.off(GameEvents.COLLECT_LORE, onCollectLore);
      EventBus.off(GameEvents.COMPLETE_CHAPTER_TASK, onCompleteChapterTask);
      EventBus.off(GameEvents.LOCATION_CHANGED, onLocationChanged);
      EventBus.off(GameEvents.SHOW_TOAST, onToast);
      EventBus.off(GameEvents.OPEN_NPC_MENU, onOpenNpcMenu);
      EventBus.off(GameEvents.OPEN_NPC_DIALOGUE, onOpenNpcDialogue);
      EventBus.off(GameEvents.OPEN_PET_DIALOGUE, onOpenPetDialogue);
      EventBus.off(GameEvents.SLEEP_IN_BED, onSleepInBed);
      EventBus.off(GameEvents.OPEN_SUPERMARKET, onOpenSupermarket);
      EventBus.off(GameEvents.INTERACTION_PROMPT, onInteractionPrompt);
    };
  }, [buildNpcDialogue, ensureItemInHotbar, removeItemFromHotbar, showToast, screen, lang]);

  const handleGetHired = useCallback(() => {
    setSaveState((prev) => {
      if (!prev) return prev;
      const q1 = LINEAR_QUESTS[0];
      const completeQ1 = prev.currentQuestIndex === 0;
      const prevAccepted = prev.acceptedQuests ?? [];
      const nextAccepted = prevAccepted.includes('ch1_coffee')
        ? prevAccepted
        : [...prevAccepted, 'ch1_coffee'];
      const nextState: PlayerSaveState = {
        ...prev,
        isCafeteriaEmployee: true,
        coffeeQuestActive: true,
        acceptedQuests: nextAccepted,
        coins: completeQ1 ? prev.coins + q1.rewardCoins : prev.coins,
        reputation: completeQ1 ? prev.reputation + q1.rewardReputation : prev.reputation,
        currentQuestIndex: completeQ1 ? 1 : prev.currentQuestIndex,
        completedQuests: completeQ1
          ? [...prev.completedQuests, q1.id]
          : prev.completedQuests,
      };
      if (completeQ1) {
        audioService.playCoinSound();
      }
      setDialogue(buildNpcDialogue('bento', nextState));
      return nextState;
    });
    showToast(
      lang === 'pt-BR'
        ? 'Portão do Cafezal aberto! Vá ao norte colher 20 grãos de café.'
        : 'Coffee Field Gate Unlocked! Head north to harvest 20 coffee beans.'
    );
  }, [buildNpcDialogue, lang, showToast]);

  const handleAcceptMayorChallenge = useCallback(() => {
    audioService.playCoinSound();
    setSaveState((prev) => {
      if (!prev) return prev;
      const prevAccepted = prev.acceptedQuests ?? [];
      const nextAccepted = prevAccepted.includes('ch1_townhall')
        ? prevAccepted
        : [...prevAccepted, 'ch1_townhall'];
      const prevTasks = prev.chapterTasksDone ?? [];
      const nextTasks = prevTasks.includes('ch1_townhall')
        ? prevTasks
        : [...prevTasks, 'ch1_townhall'];
      const nextState: PlayerSaveState = {
        ...prev,
        coins: prev.coins + 200,
        reputation: prev.reputation + 10,
        townHallChallengeAccepted: true,
        acceptedQuests: nextAccepted,
        chapterTasksDone: nextTasks,
      };
      setDialogue(buildNpcDialogue('matt', nextState));
      return nextState;
    });
    showToast(
      lang === 'pt-BR'
        ? 'Tutorial: Suas tarefas do Capítulo 1 estão no menu lateral à esquerda!'
        : 'Tutorial: Your Chapter 1 tasks are now in the side menu on the left!'
    );
  }, [buildNpcDialogue, lang, showToast]);

  const handleGetHiredOffice = useCallback(() => {
    setSaveState((prev) => {
      if (!prev) return prev;
      const prevAccepted = prev.acceptedQuests ?? [];
      const nextAccepted = prevAccepted.includes('ch1_office')
        ? prevAccepted
        : [...prevAccepted, 'ch1_office'];
      const nextState: PlayerSaveState = {
        ...prev,
        isOfficeEmployee: true,
        acceptedQuests: nextAccepted,
      };
      setDialogue(buildNpcDialogue('kai', nextState));
      return nextState;
    });
    showToast(
      lang === 'pt-BR'
        ? 'Trabalho aceito! Vá a qualquer computador e programe por 4 dias diferentes.'
        : 'Job accepted! Use any computer to code for 4 different days.'
    );
  }, [buildNpcDialogue, lang, showToast]);

  const handleCompleteQuest = useCallback(() => {
    setSaveState((prev) => {
      if (!prev) return prev;
      const quest = LINEAR_QUESTS[prev.currentQuestIndex];
      if (!quest) return prev;
      const usedCoffee = prev.coffeeQuestActive ? Math.max(0, prev.coffeeBeans - 20) : prev.coffeeBeans;
      if (usedCoffee <= 0) removeItemFromHotbar('coffee_bean');
      const prevTasks = prev.chapterTasksDone ?? [];
      const nextTasks = prev.coffeeQuestActive && !prevTasks.includes('ch1_coffee')
        ? [...prevTasks, 'ch1_coffee']
        : prevTasks;
      const rewardCoins = prev.coffeeQuestActive ? 200 : quest.rewardCoins;
      return {
        ...prev,
        coins: prev.coins + rewardCoins,
        reputation: prev.reputation + quest.rewardReputation,
        coffeeBeans: usedCoffee,
        coffeeQuestActive: false,
        chapterTasksDone: nextTasks,
        currentQuestIndex: prev.currentQuestIndex + 1,
        completedQuests: [...prev.completedQuests, quest.id],
      };
    });
    setDialogue(null);
    audioService.playCoinSound();
    showToast(
      lang === 'pt-BR'
        ? 'Missão concluída! O portão do Cafezal Rural foi fechado.'
        : 'Quest completed! The Rural Coffee Field gate is now closed.'
    );
  }, [lang, showToast]);

  const handleDeliverEggs = useCallback(() => {
    setSaveState((prev) => {
      if (!prev || (prev.eggsCount ?? 0) < 6) return prev;
      const left = (prev.eggsCount ?? 0) - 6;
      if (left <= 0) removeItemFromHotbar('egg');
      audioService.playCoinSound();
      const nextState: PlayerSaveState = {
        ...prev,
        coins: prev.coins + 100,
        eggsCount: left,
      };
      setDialogue(buildNpcDialogue('well', nextState));
      return nextState;
    });
    showToast(
      lang === 'pt-BR'
        ? 'Você entregou 6 ovos para a Primeira-Dama Well e ganhou +$100!'
        : 'You delivered 6 eggs to First Lady Well and earned +$100!'
    );
  }, [buildNpcDialogue, lang, removeItemFromHotbar, showToast]);

  const handleGiveGift = useCallback(
    (giftId: string) => {
      if (!dialogue) return;
      const gift = GIFT_CATALOG.find((g) => g.id === giftId);
      if (!gift) return;
      const targetNpc = dialogue.npcId;
      setSaveState((prev) => {
        if (!prev || (prev.giftsInventory[giftId] ?? 0) <= 0) return prev;
        const currRel = prev.npcRelations[targetNpc];
        const canRomance = Boolean(NPCS[targetNpc]?.romanceable);
        const nextRel = {
          friendship: Math.min(100, currRel.friendship + gift.friendshipGain),
          romance: canRomance ? Math.min(100, currRel.romance + gift.romanceGain) : currRel.romance,
          giftedToday: true,
          talkedToday: currRel.talkedToday,
        };
        const nextFriendshipCount = prev.townHallChallengeAccepted
          ? (prev.friendshipInteractions ?? 0) + 1
          : prev.friendshipInteractions ?? 0;
        const prevTasks = prev.chapterTasksDone ?? [];
        const completedFriendsJustNow =
          prev.townHallChallengeAccepted &&
          nextFriendshipCount >= 10 &&
          !prevTasks.includes('ch1_friends');
        const nextTasksBase = completedFriendsJustNow
          ? [...prevTasks, 'ch1_friends']
          : prevTasks;

        // Special Christmas Mission: give gifts to 5 DIFFERENT NPCs (+$250 + 25 Rep)
        const prevXmasGifted = prev.xmasGiftedNpcs ?? [];
        const nextXmasGifted =
          CHRISTMAS_THEME && !prevXmasGifted.includes(targetNpc)
            ? [...prevXmasGifted, targetNpc]
            : prevXmasGifted;
        const completedXmasJustNow =
          CHRISTMAS_THEME &&
          nextXmasGifted.length >= 5 &&
          !nextTasksBase.includes('xmas_gifts');
        const nextTasks = completedXmasJustNow
          ? [...nextTasksBase, 'xmas_gifts']
          : nextTasksBase;

        if (completedFriendsJustNow) {
          audioService.playCoinSound();
          showToast(
            lang === 'pt-BR'
              ? 'Missão de 10 amizades concluída! (+$200)'
              : '10 Friendship interactions mission complete! (+$200)'
          );
        } else if (completedXmasJustNow) {
          audioService.playCoinSound();
          showToast(
            lang === 'pt-BR'
              ? '🎄 Missão Especial de Natal concluída! 5 moradores presenteados (+$250)!'
              : '🎄 Christmas Special complete! Gifted 5 residents (+$250)!'
          );
        } else if (CHRISTMAS_THEME && !prevXmasGifted.includes(targetNpc) && !prevTasks.includes('xmas_gifts')) {
          showToast(
            lang === 'pt-BR'
              ? `🎁 Presente de Natal entregue! (${nextXmasGifted.length}/5 moradores)`
              : `🎁 Christmas gift delivered! (${nextXmasGifted.length}/5 residents)`
          );
        }
        const nextState: PlayerSaveState = {
          ...prev,
          coins: prev.coins + (completedFriendsJustNow ? 200 : 0) + (completedXmasJustNow ? 250 : 0),
          reputation: prev.reputation + 3 + (completedXmasJustNow ? 25 : 0),
          friendshipInteractions: nextFriendshipCount,
          xmasGiftedNpcs: nextXmasGifted,
          chapterTasksDone: nextTasks,
          giftsInventory: {
            ...prev.giftsInventory,
            [giftId]: prev.giftsInventory[giftId] - 1,
          },
          npcRelations: {
            ...prev.npcRelations,
            [targetNpc]: nextRel,
          },
        };
        setDialogue(buildNpcDialogue(targetNpc, nextState));
        return nextState;
      });
      EventBus.emit(GameEvents.NPC_ACTION, { npcId: targetNpc, action: 'gift' });
    },
    [dialogue, buildNpcDialogue]
  );

  const handleNpcMenuAction = useCallback(
    (action: 'talk' | 'wave' | 'compliment' | 'flirt' | 'gift') => {
      if (!npcMenu || !saveState) return;
      const targetNpc = npcMenu.npcId;
      setNpcMenu(null);

      if (action === 'talk') {
        setSaveState((prev) => {
          if (!prev) return prev;
          const curr = prev.npcRelations[targetNpc] ?? {
            friendship: 0,
            romance: 0,
            giftedToday: false,
            talkedToday: false,
          };
          if (!curr.talkedToday) {
            if (prev.health < 10) {
              showToast(
                lang === 'pt-BR'
                  ? 'Você está sem energia! Descanse em casa ou coma algo comprado no mercado.'
                  : 'You are out of energy! Rest at home or eat something bought at the market.'
              );
              setDialogue(buildNpcDialogue(targetNpc, prev));
              return prev;
            }
            const nextFriendshipCount = prev.townHallChallengeAccepted
              ? (prev.friendshipInteractions ?? 0) + 1
              : prev.friendshipInteractions ?? 0;
            const prevTasks = prev.chapterTasksDone ?? [];
            const completedFriendsJustNow =
              prev.townHallChallengeAccepted &&
              nextFriendshipCount >= 10 &&
              !prevTasks.includes('ch1_friends');
            const nextTasks = completedFriendsJustNow
              ? [...prevTasks, 'ch1_friends']
              : prevTasks;
            if (completedFriendsJustNow) audioService.playCoinSound();
            const nextState: PlayerSaveState = {
              ...prev,
              coins: prev.coins + (completedFriendsJustNow ? 200 : 0),
              health: Math.max(0, prev.health - 10),
              friendshipInteractions: nextFriendshipCount,
              chapterTasksDone: nextTasks,
              npcRelations: {
                ...prev.npcRelations,
                [targetNpc]: {
                  ...curr,
                  friendship: Math.min(100, curr.friendship + 8),
                  talkedToday: true,
                },
              },
            };
            const npcName = getNpcDisplay(targetNpc, lang).name;
            showToast(
              completedFriendsJustNow
                ? lang === 'pt-BR'
                  ? `+8% Amizade com ${npcName}! Missão de Amizade concluída (+$200)!`
                  : `+8% Friendship with ${npcName}! Friendship mission complete (+$200)!`
                : lang === 'pt-BR'
                ? `+8% Amizade com ${npcName}! (-10% Energia)`
                : `+8% Friendship with ${npcName}! (-10% Energy)`
            );
            setDialogue(buildNpcDialogue(targetNpc, nextState));
            return nextState;
          }
          setDialogue(buildNpcDialogue(targetNpc, prev));
          return prev;
        });
      } else if (action === 'gift') {
        setDialogue(buildNpcDialogue(targetNpc, saveState));
      } else if (action === 'wave') {
        EventBus.emit(GameEvents.NPC_ACTION, { npcId: targetNpc, action: 'wave' });
      } else if (action === 'flirt') {
        if (!NPCS[targetNpc]?.romanceable) {
          showToast(
            lang === 'pt-BR'
              ? 'Não é possível flertar com este morador.'
              : 'You cannot flirt with this resident.'
          );
          return;
        }
        const curr = saveState.npcRelations[targetNpc];
        if ((curr?.friendship ?? 0) < 50) {
          showToast(
            lang === 'pt-BR'
              ? 'Você precisa de pelo menos 50% de amizade para flertar!'
              : 'You need at least 50% friendship to flirt!'
          );
          return;
        }
        if (saveState.health < 10) {
          showToast(
            lang === 'pt-BR'
              ? 'Você está sem energia! Descanse em casa ou coma algo comprado no mercado.'
              : 'You are out of energy! Rest at home or eat something bought at the market.'
          );
          return;
        }
        setSaveState((prev) => {
          if (!prev || prev.health < 10) return prev;
          const rel = prev.npcRelations[targetNpc];
          return {
            ...prev,
            health: Math.max(0, prev.health - 10),
            npcRelations: {
              ...prev.npcRelations,
              [targetNpc]: {
                ...rel,
                romance: Math.min(100, rel.romance + 10),
              },
            },
          };
        });
        EventBus.emit(GameEvents.NPC_ACTION, { npcId: targetNpc, action: 'flirt' });
      } else if (action === 'compliment') {
        setSaveState((prev) => {
          if (!prev) return prev;
          const curr = prev.npcRelations[targetNpc];
          return {
            ...prev,
            npcRelations: {
              ...prev.npcRelations,
              [targetNpc]: {
                ...curr,
                friendship: Math.min(100, curr.friendship + 5),
              },
            },
          };
        });
        EventBus.emit(GameEvents.NPC_ACTION, { npcId: targetNpc, action });
      }
    },
    [npcMenu, saveState, buildNpcDialogue, lang, showToast]
  );

  const deliverMailToNpc = useCallback(
    (npcId: NpcId) => {
      if (!saveState) return;
      if (saveState.health < 10) {
        showToast(
          lang === 'pt-BR'
            ? 'Você está sem energia! Descanse em casa ou coma algo comprado no mercado.'
            : 'You are out of energy! Rest at home or eat something bought at the market.'
        );
        return;
      }
      setSaveState((prev) => {
        if (!prev || prev.health < 10) return prev;
        const queue = prev.mailQueue ?? [];
        const delivered = prev.mailDeliveredCount ?? 0;
        if (queue.length === 0 || delivered >= queue.length || queue[delivered] !== npcId) {
          return prev;
        }
        audioService.playCoinSound();
        const nextDelivered = delivered + 1;
        const allDone = nextDelivered >= queue.length;
        const prevTasks = prev.chapterTasksDone ?? [];
        const nextTasks = allDone && !prevTasks.includes('ch1_mail') ? [...prevTasks, 'ch1_mail'] : prevTasks;
        const bonus = allDone ? 200 : 0;
        const recipientName = getNpcDisplay(npcId, lang).name;
        showToast(
          lang === 'pt-BR'
            ? allDone
              ? `Todas as ${queue.length} cartas foram entregues! Missão dos Correios concluída (+$${bonus} | -10% Energia)!`
              : `Carta entregue para ${recipientName}! [${nextDelivered}/${queue.length}] (-10% Energia)`
            : allDone
            ? `All ${queue.length} letters delivered! Mail Quest complete (+$${bonus} | -10% Energy)!`
            : `Letter delivered to ${recipientName}! [${nextDelivered}/${queue.length}] (-10% Energy)`
        );
        const updated: PlayerSaveState = {
          ...prev,
          coins: prev.coins + bonus,
          health: Math.max(0, prev.health - 10),
          mailDelivered: (prev.mailDelivered ?? 0) + 1,
          mailDeliveredCount: allDone ? 0 : nextDelivered,
          mailQueue: allDone ? [] : queue,
          chapterTasksDone: nextTasks,
        };
        if (dialogue?.npcId === npcId) {
          setDialogue(buildNpcDialogue(npcId, updated));
        }
        return updated;
      });
    },
    [buildNpcDialogue, dialogue?.npcId, lang, saveState, showToast]
  );

  const handleDeliverMail = useCallback(() => {
    if (!dialogue) return;
    deliverMailToNpc(dialogue.npcId);
  }, [deliverMailToNpc, dialogue]);

  const handleTalkFromDialogue = useCallback(() => {
    if (!dialogue || !saveState) return;
    const targetNpc = dialogue.npcId;
    if (dialogue.relation.talkedToday) return;
    if (saveState.health < 10) {
      showToast(
        lang === 'pt-BR'
          ? 'Você está sem energia! Descanse em casa ou coma algo comprado no mercado.'
          : 'You are out of energy! Rest at home or eat something bought at the market.'
      );
      return;
    }
    setSaveState((prev) => {
      if (!prev || prev.health < 10) return prev;
      const rel = prev.npcRelations[targetNpc] ?? {
        friendship: 0,
        romance: 0,
        giftedToday: false,
        talkedToday: false,
      };
      if (rel.talkedToday) return prev;
      const nextFriendshipCount = prev.townHallChallengeAccepted
        ? (prev.friendshipInteractions ?? 0) + 1
        : prev.friendshipInteractions ?? 0;
      const prevTasks = prev.chapterTasksDone ?? [];
      const completedFriendsJustNow =
        prev.townHallChallengeAccepted &&
        nextFriendshipCount >= 10 &&
        !prevTasks.includes('ch1_friends');
      const nextTasks = completedFriendsJustNow ? [...prevTasks, 'ch1_friends'] : prevTasks;
      if (completedFriendsJustNow) audioService.playCoinSound();
      const npcName = getNpcDisplay(targetNpc, lang).name;
      showToast(
        completedFriendsJustNow
          ? lang === 'pt-BR'
            ? `+8% Amizade com ${npcName}! Missão de Amizade concluída (+$200)!`
            : `+8% Friendship with ${npcName}! Friendship mission complete (+$200)!`
          : lang === 'pt-BR'
          ? `+8% Amizade com ${npcName}! (-10% Energia)`
          : `+8% Friendship with ${npcName}! (-10% Energy)`
      );
      const nextState: PlayerSaveState = {
        ...prev,
        coins: prev.coins + (completedFriendsJustNow ? 200 : 0),
        health: Math.max(0, prev.health - 10),
        friendshipInteractions: nextFriendshipCount,
        chapterTasksDone: nextTasks,
        npcRelations: {
          ...prev.npcRelations,
          [targetNpc]: {
            ...rel,
            friendship: Math.min(100, rel.friendship + 8),
            talkedToday: true,
          },
        },
      };
      setDialogue(buildNpcDialogue(targetNpc, nextState));
      return nextState;
    });
  }, [buildNpcDialogue, dialogue, lang, saveState, showToast]);

  const handleFlirtFromDialogue = useCallback(() => {
    if (!dialogue || !saveState) return;
    const targetNpc = dialogue.npcId;
    if (!NPCS[targetNpc]?.romanceable) return;
    if (dialogue.relation.friendship < 50) {
      showToast(
        lang === 'pt-BR'
          ? 'Você precisa de pelo menos 50% de amizade para flertar!'
          : 'You need at least 50% friendship to flirt!'
      );
      return;
    }
    if (saveState.health < 10) {
      showToast(
        lang === 'pt-BR'
          ? 'Você está sem energia! Descanse em casa ou coma algo comprado no mercado.'
          : 'You are out of energy! Rest at home or eat something bought at the market.'
      );
      return;
    }
    setSaveState((prev) => {
      if (!prev || prev.health < 10) return prev;
      const rel = prev.npcRelations[targetNpc];
      const nextState: PlayerSaveState = {
        ...prev,
        health: Math.max(0, prev.health - 10),
        npcRelations: {
          ...prev.npcRelations,
          [targetNpc]: {
            ...rel,
            romance: Math.min(100, rel.romance + 10),
          },
        },
      };
      setDialogue(buildNpcDialogue(targetNpc, nextState));
      return nextState;
    });
    EventBus.emit(GameEvents.NPC_ACTION, { npcId: targetNpc, action: 'flirt' });
  }, [buildNpcDialogue, dialogue, lang, saveState, showToast]);

  const handleBuyClothing = useCallback(
    (clothId: string, price: number) => {
      setSaveState((prev) => {
        if (!prev || prev.coins < price || prev.unlockedClothes.includes(clothId)) {
          return prev;
        }
        return {
          ...prev,
          coins: prev.coins - price,
          unlockedClothes: [...prev.unlockedClothes, clothId],
        };
      });
      showToast(
        lang === 'pt-BR'
          ? 'Roupa desbloqueada na Edição do Personagem!'
          : 'Outfit unlocked in Character Customization!'
      );
    },
    [lang, showToast]
  );

  const handleBuyGift = useCallback(
    (giftId: string, price: number) => {
      setSaveState((prev) => {
        if (!prev || prev.coins < price) return prev;
        return {
          ...prev,
          coins: prev.coins - price,
          giftsInventory: {
            ...prev.giftsInventory,
            [giftId]: (prev.giftsInventory[giftId] ?? 0) + 1,
          },
        };
      });
      showToast(
        lang === 'pt-BR'
          ? 'Presente adicionado! Clique com botão direito em um NPC para dar.'
          : 'Gift added! Right-click an NPC to give it.'
      );
    },
    [lang, showToast]
  );

  const handleSaveAvatar = useCallback((updated: AvatarAppearance) => {
    setSaveState((prev) => {
      if (!prev) return prev;
      const lockedUpdated = { ...updated, name: prev.avatar.name };
      EventBus.emit(GameEvents.UPDATE_AVATAR, { avatar: lockedUpdated });
      return { ...prev, avatar: lockedUpdated };
    });
  }, []);

  const handleToggleMute = useCallback(() => {
    audioService.unlock();
    const next = !muted;
    audioService.setMuted(next);
    setMuted(next);
  }, [muted]);

  const handleToggleLanguage = useCallback(() => {
    setLang((prev) => {
      const next: Language = prev === 'en' ? 'pt-BR' : 'en';
      setStoredLanguage(next);
      return next;
    });
  }, []);

  if (!saveState) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#1e2136] text-[#f5eedc] font-pixel-title text-sm">
        Loading Yarville...
      </div>
    );
  }

  if (isFirefoxMobile && !isFirefoxDismissed) {
    return (
      <main className="relative w-full h-full overflow-hidden bg-[#1e2136]">
        <FirefoxNoticeScreen
          lang={lang}
          onToggleLanguage={handleToggleLanguage}
          onContinueAnyway={() => setIsFirefoxDismissed(true)}
        />
      </main>
    );
  }

  if (screen === 'loading') {
    return (
      <main className="w-full h-full flex items-center justify-center bg-[#1e2136] p-4">
        <div className="pixel-panel w-full max-w-sm p-6 flex flex-col items-center gap-4 text-center">
          <h2 className="font-pixel-title font-bold text-lg text-[#3e2226]">
            YARVILLE
          </h2>
          <p className="font-pixel-body text-xl text-[#6b3e2e]">{loadingMessage}</p>
          <div className="w-full h-4 bg-[#3e2226] p-0.5">
            <div className="h-full bg-[#5ba24c] w-full animate-pulse" />
          </div>
        </div>
      </main>
    );
  }

  if (screen === 'character_create') {
    return (
      <main className="relative w-full h-full overflow-hidden">
        <CityGameView key="char-create-bg" initialState={saveState} previewMode />
        <AvatarModal
          lang={lang}
          avatar={{
            ...DEFAULT_AVATAR,
            name: authSession?.username || DEFAULT_AVATAR.name,
          }}
          unlockedClothes={[]}
          onSave={async (updated) => {
            const fresh = await storageService.resetState();
            const initialized: PlayerSaveState = {
              ...fresh,
              avatar: updated,
              unlockedClothes: [],
              inventory: {},
              foodInventory: {},
              giftsInventory: {},
              tutorialDismissed: false,
              introCompleted: false,
              townHallChallengeAccepted: false,
              acceptedQuests: [],
              currentChapter: 1,
              chapterTasksDone: [],
              eggStreakDays: 0,
              milkStreakDays: 0,
              friendshipInteractions: 0,
              lastLocation: 'room',
            };
            await storageService.saveState(initialized);
            setSaveState(initialized);
            setIntroDoorOpened(false);
            setIntroTutorialSeen(false);
            setWaitingIntroExit(false);
            setHotbarSlots([null, null, null]);
            setActiveSlot(0);
            setHasSave(true);
            setIntroDoorOpened(false);
            setGameSessionId((id) => id + 1);
            setWelcomeIntroPhase('in');
            setScreen('playing');
            window.setTimeout(() => {
              setWelcomeIntroPhase('fadeout');
            }, 2200);
            window.setTimeout(() => {
              setWelcomeIntroPhase('none');
              showToast(
                lang === 'pt-BR'
                  ? 'Toc-toc-toc! Tem alguém batendo na porta do seu apartamento!'
                  : 'Knock-knock! Someone is knocking on your apartment door!'
              );
            }, 3200);
          }}
          onClose={() => setScreen('home')}
        />
      </main>
    );
  }

  if (screen === 'home') {
    return (
      <main className="relative w-full h-full overflow-hidden bg-gradient-to-b from-[#6bb5e0] via-[#9bd3f0] to-[#5ba24c]">
        {!isMobileDevice && (
          <CityGameView key="home-preview" initialState={saveState} previewMode />
        )}
        {!authSession ? (
          <AuthScreen
            lang={lang}
            muted={muted}
            onToggleMute={handleToggleMute}
            onToggleLanguage={handleToggleLanguage}
            onAuthenticated={async (session) => {
              setAuthSession(session);
              const cloud = await loadCloudSave(session.token);
              if (cloud) {
                setSaveState(cloud);
                setHasSave(true);
              }
            }}
          />
        ) : (
          <HomeScreen
            lang={lang}
            hasSave={hasSave}
            savedSummary={{
              name: saveState.avatar.name,
              day: saveState.day,
              coins: saveState.coins,
            }}
            muted={muted}
            userEmail={authSession.username || authSession.email.split('@')[0]}
            onLogout={() => {
              clearAuthSession();
              setAuthSession(null);
            }}
            onNewGame={() => {
              setIsDevNoteOpen(true);
            }}
            onLoadGame={async () => {
              setLoadingMessage(lang === 'pt-BR' ? 'Carregando sua cidade...' : 'Loading your saved city...');
              setScreen('loading');
              const loaded = await storageService.loadState();
              setSaveState(loaded);
              window.setTimeout(() => setScreen('playing'), 650);
            }}
            onToggleMute={handleToggleMute}
            onToggleLanguage={handleToggleLanguage}
            onResetSave={async () => {
              const fresh = await storageService.resetState();
              localStorage.removeItem('tuavila_save_v2');
              setSaveState(fresh);
              setHasSave(false);
            }}
          />
        )}
        {isDevNoteOpen && (
          <DeveloperNoteModal
            lang={lang}
            onContinue={() => {
              setIsDevNoteOpen(false);
              setScreen('character_create');
            }}
          />
        )}
      </main>
    );
  }

  const hasAnyGift = Object.values(saveState.giftsInventory).some((q) => q > 0);

  return (
    <main className="relative w-full h-full overflow-hidden">
      <CityGameView key={`game-play-${gameSessionId}`} initialState={saveState} />

      <TopHud
        lang={lang}
        isMobile={isMobileDevice}
        coins={saveState.coins}
        energy={saveState.health}
        day={saveState.day}
        timeMinutes={saveState.timeMinutes}
        season={saveState.season}
        weather={saveState.weather}
        reputation={saveState.reputation}
        avatarName={saveState.avatar.name}
        mailQueue={saveState.mailQueue}
        mailDeliveredCount={saveState.mailDeliveredCount}
        muted={muted}
        onToggleMute={handleToggleMute}
        onOpenAvatar={() => setIsAvatarOpen(true)}
        onOpenMap={() => setIsMapOpen(true)}
        onOpenSuggestion={() => setIsSuggestionOpen(true)}
        onOpenHelp={() => setIsHelpOpen(true)}
        onOpenMenu={() => setIsPauseOpen(true)}
        chapter1Completed={(saveState.currentChapter ?? 1) >= 2}
        onOpenChapter1Ending={() => setIsChapter1EndingOpen(true)}
        onUnsupportedFullscreen={() =>
          showToast(
            lang === 'pt-BR'
              ? 'No iPhone: toque em Compartilhar → "Adicionar à Tela de Início" para jogar em tela cheia!'
              : 'On iPhone: tap Share → "Add to Home Screen" to play in fullscreen!'
          )
        }
      />

      {saveState.introCompleted && (
        <QuestHud
          lang={lang}
          isMobile={isMobileDevice}
          currentChapter={saveState.currentChapter ?? 1}
          townHallChallengeAccepted={Boolean(saveState.townHallChallengeAccepted)}
          isCafeteriaEmployee={Boolean(saveState.isCafeteriaEmployee)}
          mailTargetNpcId={
            saveState.mailQueue && saveState.mailQueue.length > 0
              ? saveState.mailQueue[saveState.mailDeliveredCount ?? 0] ?? null
              : null
          }
          acceptedQuests={saveState.acceptedQuests ?? []}
          chapterTasksDone={saveState.chapterTasksDone ?? []}
          coffeeBeans={saveState.coffeeBeans}
          mailDeliveredCount={saveState.mailDeliveredCount ?? 0}
          cafeTablesCleaned={cafeTablesCleaned}
          officeDaysWorked={saveState.officeDaysWorked ?? 0}
          eggStreakDays={saveState.eggStreakDays ?? 0}
          milkStreakDays={saveState.milkStreakDays ?? 0}
          friendshipInteractions={saveState.friendshipInteractions ?? 0}
          xmasGiftedCount={saveState.xmasGiftedNpcs?.length ?? 0}
          xmasMissionDone={Boolean(saveState.chapterTasksDone?.includes('xmas_gifts'))}
        />
      )}

      {welcomeIntroPhase !== 'none' && (
        <div
          className={`fixed inset-0 z-[80] flex flex-col items-center justify-center bg-black px-6 text-center transition-opacity duration-1000 ${
            welcomeIntroPhase === 'fadeout' ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <h1 className="font-pixel-title text-xl sm:text-3xl md:text-4xl text-[#f5eedc] tracking-wider drop-shadow-[0_3px_0_#3e2226]">
            {lang === 'pt-BR' ? 'Bem-vindo a Yarville' : 'Welcome to Yarville'}
          </h1>
          <div className="w-28 h-1 bg-[#cf9359] my-4" />
          <p className="font-pixel-body text-base sm:text-lg text-[#fae078]/90">
            {lang === 'pt-BR' ? 'Conheça, explore e conquiste!' : 'Meet, explore and conquer!'}
          </p>
        </div>
      )}

      {welcomeIntroPhase === 'none' &&
        !saveState.tutorialDismissed &&
        !saveState.introCompleted &&
        !introTutorialSeen &&
        !introDoorOpened &&
        !isIntroCutsceneOpen && (
          <TutorialOverlay
            lang={lang}
            phase="intro"
            onDismiss={() => setIntroTutorialSeen(true)}
          />
        )}

      {!saveState.tutorialDismissed &&
        saveState.introCompleted &&
        !waitingIntroExit && (
          <TutorialOverlay
            lang={lang}
            phase="post_intro"
            onDismiss={() =>
              setSaveState((prev) =>
                prev ? { ...prev, tutorialDismissed: true } : prev
              )
            }
          />
        )}

      {toast ? (
        <div
          className={`fixed left-1/2 -translate-x-1/2 z-50 pixel-panel font-bold text-[#3e2226] text-center ${
            isMobileDevice
              ? 'bottom-10 max-w-[66vw] px-2.5 py-1 text-[9.5px] leading-tight'
              : 'top-20 px-4 py-2 text-xs'
          }`}
        >
          {toast}
        </div>
      ) : !saveState.introCompleted && !introDoorOpened && !isIntroCutsceneOpen ? (
        <div
          className={`fixed left-1/2 -translate-x-1/2 z-50 pixel-panel font-bold text-[#3e2226] text-center ${
            isMobileDevice
              ? 'top-14 max-w-[82vw] px-3 py-1.5 text-[10px] leading-tight'
              : 'top-20 px-4 py-2 text-xs'
          }`}
        >
          {lang === 'pt-BR'
            ? 'Toc-toc-toc! Tem alguém batendo na porta do seu apartamento! Vá até a porta para abrir.'
            : 'Knock-knock! Someone is knocking on your apartment door! Walk to the door to answer.'}
        </div>
      ) : null}

      {interactionPrompt &&
        welcomeIntroPhase === 'none' &&
        !(
          !saveState.tutorialDismissed &&
          ((!saveState.introCompleted && !introTutorialSeen && !introDoorOpened && !isIntroCutsceneOpen) ||
            (saveState.introCompleted && !waitingIntroExit))
        ) && (
        <div
          className={`pointer-events-none fixed left-1/2 -translate-x-1/2 z-20 pixel-panel-dark font-bold text-center ${
            isMobileDevice
              ? 'bottom-2 max-w-[58vw] px-2.5 py-0.5 text-[9.5px] truncate'
              : 'bottom-24 px-3.5 py-1.5 text-xs'
          }`}
        >
          {interactionPrompt}
        </div>
      )}

      <InventoryBar
        lang={lang}
        isMobile={isMobileDevice}
        hotbarSlots={hotbarSlots}
        activeSlot={activeSlot}
        itemCounts={{
          gift_box: Object.values(saveState.giftsInventory).reduce((a, b) => a + b, 0),
          egg: saveState.eggsCount ?? 0,
          milk: saveState.milkCount ?? 0,
          coffee_bean: saveState.coffeeBeans ?? 0,
          wood: saveState.woodCount ?? 0,
          fish: saveState.fishToSell ?? 0,
        }}
        onSelectSlot={setActiveSlot}
        onOpenInventory={() => setIsInventoryOpen(true)}
      />

      {isMobileDevice &&
        welcomeIntroPhase === 'none' &&
        !(
          !saveState.tutorialDismissed &&
          ((!saveState.introCompleted && !introTutorialSeen && !introDoorOpened && !isIntroCutsceneOpen) ||
            (saveState.introCompleted && !waitingIntroExit))
        ) &&
        !isShopOpen &&
        !isAvatarOpen &&
        !isInventoryOpen &&
        !isMapOpen &&
        !isHelpOpen &&
        !isSuggestionOpen &&
        !isChapter1EndingOpen &&
        !isIntroCutsceneOpen &&
        !isFishingOpen &&
        !isCafeMenuOpen &&
        !isPauseOpen &&
        !isConsoleOpen &&
        !farmMinigame &&
        !dialogue &&
        !activeJob && (
          <MobileControls lang={lang} interactionPrompt={interactionPrompt} />
        )}

      {isInventoryOpen && (
        <InventoryModal
          lang={lang}
          avatar={saveState.avatar}
          coins={saveState.coins}
          energy={saveState.health}
          shiftsCompleted={saveState.shiftsCompleted ?? 0}
          bikeOwned={saveState.bikeOwned}
          hasFishingRod={saveState.hasFishingRod}
          hasScythe={saveState.hasScythe}
          hasAxe={saveState.hasAxe}
          itemCounts={{
            gift_box: Object.values(saveState.giftsInventory).reduce((a, b) => a + b, 0),
            egg: saveState.eggsCount ?? 0,
            milk: saveState.milkCount ?? 0,
            coffee_bean: saveState.coffeeBeans ?? 0,
            wood: saveState.woodCount ?? 0,
            fish: saveState.fishToSell ?? 0,
          }}
          hotbarSlots={hotbarSlots}
          foodInventory={saveState.foodInventory}
          giftsInventory={saveState.giftsInventory}
          onUpdateHotbar={setHotbarSlots}
          onConsumeFood={(foodId) => {
            const food = FOOD_CATALOG.find((f) => f.id === foodId);
            if (!food) return;
            const energyGain = Math.max(food.healthRestore, food.hungerRestore);
            audioService.playCoinSound();
            setSaveState((prev) => {
              if (!prev || (prev.foodInventory[foodId] ?? 0) <= 0) return prev;
              return {
                ...prev,
                health: Math.min(100, prev.health + energyGain),
                hunger: Math.min(100, prev.hunger + food.hungerRestore),
                foodInventory: {
                  ...prev.foodInventory,
                  [foodId]: Math.max(0, (prev.foodInventory[foodId] ?? 0) - 1),
                },
              };
            });
            showToast(
              lang === 'pt-BR'
                ? `Você comeu ${food.name}! (+${energyGain}% Energia)`
                : `You ate ${food.name}! (+${energyGain}% Energy)`
            );
          }}
          onClose={() => setIsInventoryOpen(false)}
        />
      )}

      {npcMenu && (
        <NpcContextMenu
          lang={lang}
          menu={npcMenu}
          friendship={saveState.npcRelations[npcMenu.npcId]?.friendship ?? 0}
          hasGifts={hasAnyGift}
          onSelectAction={handleNpcMenuAction}
          onClose={() => setNpcMenu(null)}
        />
      )}

      {dialogue && (
        <NpcDialogueModal
          lang={lang}
          dialogue={dialogue}
          giftsInventory={saveState.giftsInventory}
          onCompleteQuest={handleCompleteQuest}
          onGetHired={handleGetHired}
          onGetHiredOffice={handleGetHiredOffice}
          onStartMailQuest={() => {
            setDialogue(null);
            EventBus.emit(GameEvents.START_POSTAL_MISSION);
          }}
          onDeliverMail={handleDeliverMail}
          onAcceptMayorChallenge={handleAcceptMayorChallenge}
          onDeliverEggs={handleDeliverEggs}
          onPet={() => {
            if (!dialogue?.petId) return;
            const petId = dialogue.petId;
            const petName =
              petId === 'capitu'
                ? 'Capitu'
                : petId === 'megan'
                ? 'Megan'
                : petId === 'serrano'
                ? 'Serrano'
                : petId === 'illa_maria'
                ? 'Illa Maria'
                : 'Emma';
            const isHorse = petId === 'serrano';
            const isCat = petId === 'emma';
            if (isCat) {
              audioService.playCatMeowSound();
            } else {
              audioService.playDogBarkSound();
            }
            EventBus.emit(GameEvents.TRIGGER_EMOTE, { emote: 'heart' });
            showToast(
              lang === 'pt-BR'
                ? `Você fez carinho ${isHorse ? 'no' : 'na'} ${petName}! ${isHorse ? 'Ele' : 'Ela'} ficou super feliz ♥`
                : `You petted ${petName}! ${isHorse ? 'He' : 'She'} looks so happy ♥`
            );
            setDialogue((prev) =>
              prev
                ? {
                    ...prev,
                    text:
                      lang === 'pt-BR'
                        ? isHorse
                          ? `*${petName} relincha baixinho e encosta a crina na sua mão!* Iiihaaa! ♥`
                          : isCat
                          ? `*${petName} ronrona bem baixinho e volta a cochilar na cama do Arthur!* Miau... ♥`
                          : `*${petName} abana o rabinho muito feliz com o seu carinho!* Au au! ♥`
                        : isHorse
                        ? `*${petName} whinnies softly and leans into your hand!* Neigh! ♥`
                        : isCat
                        ? `*${petName} purrs softly and curls back up on Arthur's bed!* Meow... ♥`
                        : `*${petName} wags her tail happily at your pets!* Woof woof! ♥`,
                  }
                : null
            );
          }}
          onSellWood={() => {
            EventBus.emit(GameEvents.OPEN_CONSTRUCTION_SHOP);
            setDialogue(null);
          }}
          onTalk={handleTalkFromDialogue}
          onFlirt={handleFlirtFromDialogue}
          onGiveGift={handleGiveGift}
          onClose={() => setDialogue(null)}
        />
      )}

      {isShopOpen && (
        <ShopModal
          lang={lang}
          mode={shopMode}
          initialTab={shopTab}
          coins={saveState.coins}
          unlockedClothes={saveState.unlockedClothes}
          bikeOwned={saveState.bikeOwned}
          bedUpgraded={saveState.bedUpgraded}
          hasFishingRod={saveState.hasFishingRod}
          hasScythe={saveState.hasScythe}
          hasAxe={saveState.hasAxe}
          fishToSell={saveState.fishToSell ?? 0}
          fishToSellValue={saveState.fishToSellValue ?? (saveState.fishToSell ?? 0) * 35}
          eggsCount={saveState.eggsCount ?? 0}
          milkCount={saveState.milkCount ?? 0}
          avatar={saveState.avatar}
          onBuyClothing={handleBuyClothing}
          onBuyGift={handleBuyGift}
          onBuyFood={(foodId, price) => {
            audioService.playCoinSound();
            setSaveState((prev) => {
              if (!prev || prev.coins < price) return prev;
              return {
                ...prev,
                coins: prev.coins - price,
                foodInventory: {
                  ...prev.foodInventory,
                  [foodId]: (prev.foodInventory[foodId] ?? 0) + 1,
                },
              };
            });
            showToast(
              lang === 'pt-BR'
                ? 'Comida comprada! Veja na sua Mochila.'
                : 'Food purchased! Check your Backpack.',
            );
          }}
          onBuyTool={(toolId, price) => {
            audioService.playCoinSound();
            ensureItemInHotbar(toolId);
            setSaveState((prev) => {
              if (!prev || prev.coins < price) return prev;
              return {
                ...prev,
                coins: prev.coins - price,
                hasFishingRod: toolId === 'fishing_rod' ? true : prev.hasFishingRod,
                hasScythe: toolId === 'scythe' ? true : prev.hasScythe,
                hasAxe: toolId === 'axe' ? true : prev.hasAxe,
              };
            });
            showToast(
              toolId === 'fishing_rod'
                ? lang === 'pt-BR'
                  ? 'Vara de Pescar comprada! Selecione na barra para pescar.'
                  : 'Fishing Rod purchased! Select it in your hotbar to fish.'
                : toolId === 'scythe'
                ? lang === 'pt-BR'
                  ? 'Enxada Rural comprada! Selecione na barra para colher café.'
                  : 'Rural Hoe purchased! Select it in your hotbar to harvest coffee.'
                : lang === 'pt-BR'
                ? 'Machado comprado! Selecione na barra para cortar árvores.'
                : 'Axe purchased! Select it in your hotbar to chop trees.',
            );
          }}
          onBuyUpgrade={(upgradeId, price) => {
            setSaveState((prev) => {
              if (!prev || prev.coins < price) return prev;
              return {
                ...prev,
                coins: prev.coins - price,
                bikeOwned: upgradeId === 'bike' ? true : prev.bikeOwned,
                bedUpgraded: upgradeId === 'bed' ? true : prev.bedUpgraded,
              };
            });
            showToast(
              upgradeId === 'bike'
                ? lang === 'pt-BR'
                  ? 'Bicicleta Urbana equipada! Você anda +45% mais rápido.'
                  : 'City Bicycle equipped! You move +45% faster in the city.'
                : lang === 'pt-BR'
                ? 'Cama Ortopédica instalada no apartamento!'
                : 'Orthopedic Bed installed in your apartment!',
            );
          }}
          onWorkStoreShift={() => {
            setIsShopOpen(false);
            setActiveJob('store');
          }}
          onSellFarmProduce={() => {
            removeItemFromHotbar('egg');
            removeItemFromHotbar('milk');
            setSaveState((prev) => {
              if (!prev) return prev;
              const eggs = prev.eggsCount ?? 0;
              const milk = prev.milkCount ?? 0;
              if (eggs <= 0 && milk <= 0) return prev;
              const earned = eggs * 15 + milk * 25;
              audioService.playCoinSound();
              showToast(
                lang === 'pt-BR'
                  ? `Vendeu ${eggs} ovo(s) e ${milk} leite(s) por +$${earned}!`
                  : `Sold ${eggs} egg(s) and ${milk} milk(s) for +$${earned}!`,
              );
              return { ...prev, coins: prev.coins + earned, eggsCount: 0, milkCount: 0 };
            });
          }}
          onSellFish={() => {
            removeItemFromHotbar('fish');
            setSaveState((prev) => {
              if (!prev || (prev.fishToSell ?? 0) <= 0) return prev;
              const qty = prev.fishToSell ?? 0;
              const earned = prev.fishToSellValue ?? qty * 35;
              audioService.playCoinSound();
              showToast(
                lang === 'pt-BR'
                  ? `Vendeu ${qty} peixe(s) no Mercado por +$${earned}!`
                  : `Sold ${qty} fish at the Market for +$${earned}!`,
              );
              return { ...prev, coins: prev.coins + earned, fishToSell: 0, fishToSellValue: 0 };
            });
          }}
          canDeliverMail={
            shopMode === 'market' &&
            saveState.timeMinutes < 1080 &&
            Boolean(
              saveState.mailQueue &&
                saveState.mailQueue.length > 0 &&
                (saveState.mailDeliveredCount ?? 0) < saveState.mailQueue.length &&
                saveState.mailQueue[saveState.mailDeliveredCount ?? 0] === 'marina'
            )
          }
          onDeliverMail={() => {
            deliverMailToNpc('marina');
            setIsShopOpen(false);
          }}
          onTalkToKeeper={
            shopMode === 'market' && saveState.timeMinutes < 1080
              ? () => {
                  setIsShopOpen(false);
                  setDialogue(buildNpcDialogue('marina', saveState));
                }
              : undefined
          }
          onClose={() => setIsShopOpen(false)}
        />
      )}

      {isCafeMenuOpen && (
        <CafeMenuModal
          lang={lang}
          coffeeBeans={saveState.coffeeBeans}
          coffeeQuestActive={Boolean(saveState.coffeeQuestActive)}
          coffeeTaskDone={Boolean(saveState.chapterTasksDone?.includes('ch1_coffee'))}
          cafeCleanTaskActive={Boolean(saveState.cafeCleanTaskActive)}
          cleanTaskDone={Boolean(saveState.chapterTasksDone?.includes('ch1_cafe_clean'))}
          cafeTablesCleaned={cafeTablesCleaned}
          onStartShift={() => {
            setIsCafeMenuOpen(false);
            setActiveJob('cafeteria');
          }}
          onStartCoffeeTask={() => {
            setSaveState((prev) => {
              if (!prev) return prev;
              const prevAccepted = prev.acceptedQuests ?? [];
              const nextAccepted = prevAccepted.includes('ch1_coffee')
                ? prevAccepted
                : [...prevAccepted, 'ch1_coffee'];
              return { ...prev, coffeeQuestActive: true, acceptedQuests: nextAccepted };
            });
            setIsCafeMenuOpen(false);
            showToast(
              lang === 'pt-BR'
                ? 'Tarefa aceita: Colha 20 grãos de café no Cafezal Rural e traga para o Will!'
                : 'Task accepted: Harvest 20 coffee beans at the Rural Coffee Field for Will!'
            );
          }}
          onDeliverCoffeeTask={() => {
            audioService.playCoinSound();
            setSaveState((prev) => {
              if (!prev || prev.coffeeBeans < 20) return prev;
              const left = prev.coffeeBeans - 20;
              if (left <= 0) removeItemFromHotbar('coffee_bean');
              const prevTasks = prev.chapterTasksDone ?? [];
              const nextTasks = prevTasks.includes('ch1_coffee') ? prevTasks : [...prevTasks, 'ch1_coffee'];
              return {
                ...prev,
                coins: prev.coins + 200,
                reputation: prev.reputation + 8,
                coffeeBeans: left,
                coffeeQuestActive: false,
                chapterTasksDone: nextTasks,
              };
            });
            setIsCafeMenuOpen(false);
            showToast(
              lang === 'pt-BR'
                ? '20 grãos entregues ao Will! (+$200)'
                : '20 coffee beans delivered to Will! (+$200)'
            );
          }}
          onStartCleanTask={() => {
            setCafeTablesCleaned(0);
            setSaveState((prev) => {
              if (!prev) return prev;
              const prevAccepted = prev.acceptedQuests ?? [];
              const nextAccepted = prevAccepted.includes('ch1_cafe_clean')
                ? prevAccepted
                : [...prevAccepted, 'ch1_cafe_clean'];
              return { ...prev, cafeCleanTaskActive: true, acceptedQuests: nextAccepted };
            });
            setIsCafeMenuOpen(false);
            showToast(
              lang === 'pt-BR'
                ? 'As 4 mesas estão sujas! Interaja com cada uma para limpar.'
                : 'The 4 tables are dirty! Interact with each one to clean them.'
            );
          }}
          canDeliverMail={
            saveState.timeMinutes < 1140 &&
            Boolean(
              saveState.mailQueue &&
                saveState.mailQueue.length > 0 &&
                (saveState.mailDeliveredCount ?? 0) < saveState.mailQueue.length &&
                saveState.mailQueue[saveState.mailDeliveredCount ?? 0] === 'bento'
            )
          }
          onDeliverMail={() => {
            deliverMailToNpc('bento');
            setIsCafeMenuOpen(false);
          }}
          onTalkToWill={
            saveState.timeMinutes < 1140
              ? () => {
                  setIsCafeMenuOpen(false);
                  setDialogue(buildNpcDialogue('bento', saveState));
                }
              : undefined
          }
          onClose={() => setIsCafeMenuOpen(false)}
        />
      )}

      {activeJob === 'office' &&
        (isMobileDevice ? (
          <CityShiftModal
            lang={lang}
            job="office"
            shiftsCompleted={saveState.officeDaysWorked ?? 0}
            energy={saveState.health}
            onCompleteShift={(pay, energyCost) => {
              audioService.playCoinSound();
              setSaveState((prev) => {
                if (!prev) return prev;
                const nextDays = (prev.officeDaysWorked ?? 0) + 1;
                const isQuestFinish = nextDays === 4;
                const totalPay = isQuestFinish ? pay + 200 : pay;
                const prevTasks = prev.chapterTasksDone ?? [];
                const nextTasks =
                  nextDays >= 4 && !prevTasks.includes('ch1_office')
                    ? [...prevTasks, 'ch1_office']
                    : prevTasks;
                let nextChapter = prev.currentChapter ?? 1;
                const chDef = CHAPTERS.find((c) => c.chapter === nextChapter);
                if (nextChapter > 1 && chDef && chDef.tasks.every((t) => nextTasks.includes(t.id)) && nextChapter < 4) {
                  nextChapter += 1;
                }
                showToast(
                  isQuestFinish
                    ? lang === 'pt-BR'
                      ? `Missão de 4 dias concluída! Rede de Yarville segura (+$${totalPay})!`
                      : `4-Day Security Quest complete! Yarville is safe (+$${totalPay})!`
                    : lang === 'pt-BR'
                    ? `Programação concluída! Dia ${nextDays}/4 (+$${pay}).`
                    : `Programming complete! Day ${nextDays}/4 (+$${pay}).`
                );
                return {
                  ...prev,
                  coins: prev.coins + totalPay,
                  health: Math.max(0, prev.health - energyCost),
                  hunger: Math.max(0, prev.hunger - 8),
                  timeMinutes: Math.min(1550, prev.timeMinutes + 60),
                  reputation: prev.reputation + 4,
                  officeDaysWorked: nextDays,
                  officeLastWorkedDay: prev.day,
                  shiftsCompleted: (prev.shiftsCompleted ?? 0) + 1,
                  chapterTasksDone: nextTasks,
                  currentChapter: nextChapter,
                };
              });
              setActiveJob(null);
            }}
            onClose={() => setActiveJob(null)}
          />
        ) : (
          <CodeTypingModal
            lang={lang}
            officeDaysWorked={saveState.officeDaysWorked ?? 0}
            energy={saveState.health}
            initialTypedCount={
              codeTypingProgress.dayIndex === (saveState.officeDaysWorked ?? 0)
                ? codeTypingProgress.typedCount
                : 0
            }
            onProgressChange={(dayIndex, typedCount) =>
              setCodeTypingProgress({ dayIndex, typedCount })
            }
            onCompleteShift={(pay, energyCost) => {
              setCodeTypingProgress({ dayIndex: (saveState.officeDaysWorked ?? 0) + 1, typedCount: 0 });
              audioService.playCoinSound();
              setSaveState((prev) => {
                if (!prev) return prev;
                const nextDays = (prev.officeDaysWorked ?? 0) + 1;
                const isQuestFinish = nextDays === 4;
                const totalPay = isQuestFinish ? pay + 200 : pay;
                const prevTasks = prev.chapterTasksDone ?? [];
                const nextTasks =
                  nextDays >= 4 && !prevTasks.includes('ch1_office')
                    ? [...prevTasks, 'ch1_office']
                    : prevTasks;
                let nextChapter = prev.currentChapter ?? 1;
                const chDef = CHAPTERS.find((c) => c.chapter === nextChapter);
                if (nextChapter > 1 && chDef && chDef.tasks.every((t) => nextTasks.includes(t.id)) && nextChapter < 4) {
                  nextChapter += 1;
                }
                showToast(
                  isQuestFinish
                    ? lang === 'pt-BR'
                      ? `Missão de 4 dias concluída! Rede de Yarville segura (+$${totalPay})!`
                      : `4-Day Security Quest complete! Yarville is safe (+$${totalPay})!`
                    : lang === 'pt-BR'
                    ? `Código enviado! Dia ${nextDays}/4 concluído (+$${pay}).`
                    : `Code deployed! Day ${nextDays}/4 complete (+$${pay}).`
                );
                return {
                  ...prev,
                  coins: prev.coins + totalPay,
                  health: Math.max(0, prev.health - energyCost),
                  hunger: Math.max(0, prev.hunger - 8),
                  timeMinutes: Math.min(1550, prev.timeMinutes + 60),
                  reputation: prev.reputation + 4,
                  officeDaysWorked: nextDays,
                  officeLastWorkedDay: prev.day,
                  shiftsCompleted: (prev.shiftsCompleted ?? 0) + 1,
                  chapterTasksDone: nextTasks,
                  currentChapter: nextChapter,
                };
              });
              setActiveJob(null);
            }}
            onClose={() => setActiveJob(null)}
          />
        ))}

      {activeJob && activeJob !== 'office' && (
        <CityShiftModal
          lang={lang}
          job={activeJob}
          shiftsCompleted={saveState.shiftsCompleted ?? 0}
          energy={saveState.health}
          onCompleteShift={(pay, energyCost) => {
            audioService.playCoinSound();
            const taskForJob = activeJob === 'store' ? 'ch1_market' : null;
            setSaveState((prev) => {
              if (!prev) return prev;
              const nextShifts = (prev.shiftsCompleted ?? 0) + 1;
              const prevTasks = prev.chapterTasksDone ?? [];
              const nextTasks =
                taskForJob && !prevTasks.includes(taskForJob)
                  ? [...prevTasks, taskForJob]
                  : prevTasks;
              let nextChapter = prev.currentChapter ?? 1;
              const chDef = CHAPTERS.find((c) => c.chapter === nextChapter);
              if (nextChapter > 1 && chDef && chDef.tasks.every((t) => nextTasks.includes(t.id)) && nextChapter < 4) {
                nextChapter += 1;
              }
              if (nextShifts === 3) {
                showToast(
                  lang === 'pt-BR'
                    ? `Promoção desbloqueada! Turno concluído: +$${pay}.`
                    : `Promotion unlocked! Shift complete: +$${pay}.`
                );
              } else {
                showToast(
                  lang === 'pt-BR'
                    ? `Turno concluído! +$${pay} recebido.`
                    : `Shift complete! +$${pay} earned.`
                );
              }
              return {
                ...prev,
                coins: prev.coins + pay,
                health: Math.max(0, prev.health - energyCost),
                hunger: Math.max(0, prev.hunger - 8),
                timeMinutes: Math.min(1550, prev.timeMinutes + 60),
                reputation: prev.reputation + 3,
                shiftsCompleted: nextShifts,
                chapterTasksDone: nextTasks,
                currentChapter: nextChapter,
              };
            });
            setActiveJob(null);
          }}
          onClose={() => setActiveJob(null)}
        />
      )}

      {isIntroCutsceneOpen && (
        <CutsceneModal
          lang={lang}
          beats={INTRO_CUTSCENE_BY_LANG[lang]}
          playerName={saveState.avatar.name}
          playerGender={saveState.avatar.gender ?? 'male'}
          onComplete={() => {
            setIsIntroCutsceneOpen(false);
            setSaveState((prev) =>
              prev
                ? {
                    ...prev,
                    introCompleted: true,
                    tutorialDismissed: false,
                    acceptedQuests: prev.acceptedQuests?.includes('ch1_townhall')
                      ? prev.acceptedQuests
                      : ['ch1_townhall', ...(prev.acceptedQuests ?? [])],
                  }
                : prev
            );
            EventBus.emit(GameEvents.PLAY_INTRO_EXIT);
            setWaitingIntroExit(true);
            window.setTimeout(() => {
              setChapterBanner(
                lang === 'pt-BR'
                  ? 'Capítulo 1: Conhecer antes de conquistar'
                  : 'Chapter 1: Know Before You Conquer'
              );
              window.setTimeout(() => {
                setChapterBanner(null);
                setWaitingIntroExit(false);
              }, 2400);
            }, 900);
          }}
        />
      )}

      {dayTransition && (
        <DayTransitionModal
          lang={lang}
          fromDay={dayTransition.fromDay}
          toDay={dayTransition.toDay}
          season={dayTransition.season}
          weather={dayTransition.weather}
        />
      )}

      {chapterBanner && (
        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-[#1e2136]/45">
          <div className="pixel-panel px-8 py-5 text-center">
            <div className="text-[10px] font-bold tracking-[0.2em] text-[#ab6527] uppercase mb-1">
              Yarville
            </div>
            <h2 className="font-pixel-title font-bold text-xl text-[#3e2226]">
              {chapterBanner}
            </h2>
          </div>
        </div>
      )}

      {openLoreBookIndex !== null && (
        <LoreBookModal
          lang={lang}
          bookIndex={openLoreBookIndex}
          onChangeBook={setOpenLoreBookIndex}
          onClose={() => setOpenLoreBookIndex(null)}
        />
      )}

      {isFishingOpen && (
        <FishingModal
          lang={lang}
          fishCaught={saveState.fishCaught ?? 0}
          onCatchFish={(fishName, value) => {
            ensureItemInHotbar('fish');
            setSaveState((prev) => {
              if (!prev) return prev;
              const prevTasks = prev.chapterTasksDone ?? [];
              const nextTasks = prevTasks.includes('ch3_fishing') ? prevTasks : [...prevTasks, 'ch3_fishing'];
              return {
                ...prev,
                fishCaught: (prev.fishCaught ?? 0) + 1,
                fishToSell: (prev.fishToSell ?? 0) + 1,
                fishToSellValue: (prev.fishToSellValue ?? (prev.fishToSell ?? 0) * 35) + value,
                chapterTasksDone: nextTasks,
              };
            });
            showToast(
              lang === 'pt-BR'
                ? `Pescou ${fishName}! Leve ao Mercado para vender (+$${value}).`
                : `Caught a ${fishName}! Sell it at the City Market (+$${value}).`,
            );
          }}
          onClose={() => setIsFishingOpen(false)}
        />
      )}

      {isConsoleOpen && (
        <AdminConsoleModal
          lang={lang}
          coins={saveState.coins}
          unlocked={isConsoleUnlocked}
          onUnlock={() => setIsConsoleUnlocked(true)}
          onAddCoins={(amount) => {
            if (amount > 0) audioService.playCoinSound();
            setSaveState((prev) =>
              prev ? { ...prev, coins: Math.max(0, prev.coins + amount) } : prev
            );
          }}
          onSetCoins={(amount) => {
            audioService.playCoinSound();
            setSaveState((prev) =>
              prev ? { ...prev, coins: Math.max(0, amount) } : prev
            );
          }}
          onSetSeason={(season) => {
            setSaveState((prev) => (prev ? { ...prev, season } : prev));
          }}
          onClose={() => setIsConsoleOpen(false)}
        />
      )}

      {isPauseOpen && (
        <PauseMenuModal
          lang={lang}
          hasSave={hasSave}
          muted={muted}
          onResume={() => setIsPauseOpen(false)}
          onLoadGame={async () => {
            setIsPauseOpen(false);
            setLoadingMessage(lang === 'pt-BR' ? 'Carregando sua cidade...' : 'Loading your saved city...');
            setScreen('loading');
            const loaded = await storageService.loadState();
            setSaveState(loaded);
            setGameSessionId((id) => id + 1);
            window.setTimeout(() => setScreen('playing'), 650);
          }}
          onToggleMute={handleToggleMute}
          onToggleLanguage={handleToggleLanguage}
          onExitToMenu={() => {
            setIsPauseOpen(false);
            setScreen('home');
          }}
        />
      )}

      {isAvatarOpen && (
        <AvatarModal
          lang={lang}
          avatar={saveState.avatar}
          unlockedClothes={saveState.unlockedClothes}
          allowNameChange={false}
          onSave={handleSaveAvatar}
          onClose={() => setIsAvatarOpen(false)}
        />
      )}

      {isMapOpen && (
        <CityMapModal
          lang={lang}
          season={saveState.season}
          currentLocation={saveState.lastLocation}
          currentChapter={saveState.currentChapter ?? 1}
          onClose={() => setIsMapOpen(false)}
        />
      )}

      {isHelpOpen && (
        <HelpModal
          lang={lang}
          onReplayTutorial={() => {
            setIsHelpOpen(false);
            setWaitingIntroExit(false);
            setSaveState((prev) =>
              prev ? { ...prev, tutorialDismissed: false } : prev
            );
          }}
          onClose={() => setIsHelpOpen(false)}
        />
      )}

      {farmMinigame && (
        <FarmMinigameModal
          lang={lang}
          mode={farmMinigame.mode}
          onComplete={() => {
            const current = farmMinigame;
            setFarmMinigame(null);
            if (current.mode === 'egg') {
              if (typeof current.nestIdx === 'number') {
                EventBus.emit(GameEvents.EGG_HARVESTED, { nestIdx: current.nestIdx });
              }
              ensureItemInHotbar('egg');
              audioService.playCoinSound();
              setSaveState((prev) => {
                if (!prev) return prev;
                const nextEggs = (prev.eggsCount ?? 0) + 6;
                const prevTasks = prev.chapterTasksDone ?? [];
                let nextTasks = prevTasks.includes('ch3_farm') ? prevTasks : [...prevTasks, 'ch3_farm'];
                if (prev.townHallChallengeAccepted) {
                  const prevStreak = prev.eggStreakDays ?? 0;
                  const nextEggStreak = prev.eggLastDay === prev.day ? prevStreak : prevStreak + 1;
                  const milkStreak = prev.milkStreakDays ?? 0;
                  const completedFarmJustNow =
                    nextEggStreak >= 3 && milkStreak >= 3 && !nextTasks.includes('ch1_farm');
                  if (completedFarmJustNow) nextTasks = [...nextTasks, 'ch1_farm'];
                  const missionBonus = completedFarmJustNow ? 200 : 0;
                  showToast(
                    completedFarmJustNow
                      ? lang === 'pt-BR'
                        ? '+6 Ovos (+$30) e Missão da Fazenda concluída (+$200)!'
                        : '+6 Eggs (+$30) & Farm Mission complete (+$200)!'
                      : lang === 'pt-BR'
                      ? `+6 Ovos frescos colhidos! (+$30 | Progresso: ${nextEggStreak}/3 dias)`
                      : `+6 Fresh Eggs collected! (+$30 | Progress: ${nextEggStreak}/3 days)`
                  );
                  return {
                    ...prev,
                    coins: prev.coins + 30 + missionBonus,
                    eggsCount: nextEggs,
                    eggStreakDays: nextEggStreak,
                    eggLastDay: prev.day,
                    chapterTasksDone: nextTasks,
                  };
                }
                showToast(
                  lang === 'pt-BR'
                    ? `+6 Ovos frescos colhidos! (+$30 | Total: ${nextEggs})`
                    : `+6 Fresh Eggs collected! (+$30 | Total: ${nextEggs})`
                );
                return {
                  ...prev,
                  coins: prev.coins + 30,
                  eggsCount: nextEggs,
                  chapterTasksDone: nextTasks,
                };
              });
            } else {
              ensureItemInHotbar('milk');
              audioService.playMilkSound();
              setSaveState((prev) => {
                if (!prev) return prev;
                const nextMilk = (prev.milkCount ?? 0) + 1;
                const prevTasks = prev.chapterTasksDone ?? [];
                let nextTasks = prevTasks.includes('ch3_farm') ? prevTasks : [...prevTasks, 'ch3_farm'];
                if (prev.townHallChallengeAccepted) {
                  const prevStreak = prev.milkStreakDays ?? 0;
                  const nextMilkStreak = prev.milkLastDay === prev.day ? prevStreak : prevStreak + 1;
                  const eggStreak = prev.eggStreakDays ?? 0;
                  const completedFarmJustNow =
                    eggStreak >= 3 && nextMilkStreak >= 3 && !nextTasks.includes('ch1_farm');
                  if (completedFarmJustNow) nextTasks = [...nextTasks, 'ch1_farm'];
                  const missionBonus = completedFarmJustNow ? 200 : 0;
                  if (completedFarmJustNow) audioService.playCoinSound();
                  showToast(
                    completedFarmJustNow
                      ? lang === 'pt-BR'
                        ? 'Leite tirado e Missão da Fazenda concluída (+$200)!'
                        : 'Milk collected & Farm Mission complete (+$200)!'
                      : lang === 'pt-BR'
                      ? `+1 Leite fresco tirado! (Progresso: ${nextMilkStreak}/3 dias) — Venda no Mercado.`
                      : `+1 Fresh Milk collected! (Progress: ${nextMilkStreak}/3 days) — Sell at the Market.`
                  );
                  return {
                    ...prev,
                    coins: prev.coins + missionBonus,
                    milkCount: nextMilk,
                    milkStreakDays: nextMilkStreak,
                    milkLastDay: prev.day,
                    chapterTasksDone: nextTasks,
                  };
                }
                showToast(
                  lang === 'pt-BR'
                    ? `+1 Leite fresco tirado! (Total: ${nextMilk})`
                    : `+1 Fresh Milk collected! (Total: ${nextMilk})`
                );
                return {
                  ...prev,
                  milkCount: nextMilk,
                  chapterTasksDone: nextTasks,
                };
              });
            }
          }}
          onClose={() => setFarmMinigame(null)}
        />
      )}

      {isChapter1EndingOpen && (
        <ChapterOneEndingModal
          lang={lang}
          playerName={saveState.avatar.name}
          day={saveState.day}
          coins={saveState.coins}
          reputation={saveState.reputation}
          onContinue={() => setIsChapter1EndingOpen(false)}
        />
      )}

      {isSuggestionOpen && (
        <SuggestionModal
          lang={lang}
          username={authSession?.username || saveState.avatar.name}
          email={authSession?.email}
          token={authSession?.token}
          onSuccess={() => {
            setIsSuggestionOpen(false);
            showToast(
              lang === 'pt-BR'
                ? 'Sugestão enviada! Obrigado por ajudar a melhorar Yarville!'
                : 'Suggestion sent! Thanks for helping improve Yarville!'
            );
          }}
          onClose={() => setIsSuggestionOpen(false)}
        />
      )}
      <footer className="hidden" />
    </main>
  );
}

export default App;
