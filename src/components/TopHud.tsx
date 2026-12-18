import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Coins,
  Heart,
  HelpCircle,
  Mail,
  Map as MapIcon,
  Maximize2,
  Menu,
  MessageSquarePlus,
  Minimize2,
  User,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { getNpcLocationHint } from '../data/quests';
import { getNpcDisplay, type Language, TEXT } from '../i18n/translations';
import type { NpcId, Season, Weather } from '../types/game';

interface TopHudProps {
  lang: Language;
  isMobile?: boolean;
  coins: number;
  energy: number;
  day: number;
  timeMinutes: number;
  season: Season;
  weather: Weather;
  reputation: number;
  avatarName: string;
  mailQueue?: NpcId[];
  mailDeliveredCount?: number;
  muted: boolean;
  onToggleMute: () => void;
  onOpenAvatar: () => void;
  onOpenMap: () => void;
  onOpenSuggestion: () => void;
  onOpenHelp: () => void;
  onOpenMenu?: () => void;
  onUnsupportedFullscreen?: () => void;
  chapter1Completed?: boolean;
  onOpenChapter1Ending?: () => void;
}

function getWeatherLabel(lang: Language, weather: Weather, timeMinutes: number): string {
  const w = TEXT[lang].weather;
  const isNight = timeMinutes >= 1140 || timeMinutes < 360;
  if (isNight) {
    if (weather === 'Chuvoso') return w.rainyNight;
    if (weather === 'Nublado') return w.cloudyNight;
    return w.clearNight;
  }
  if (weather === 'Chuvoso') return w.rainy;
  if (weather === 'Nublado') return w.cloudy;
  return w.sunny;
}

function formatClock(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60) % 24;
  const m = Math.floor(totalMinutes % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function TopHud({
  lang,
  isMobile = false,
  coins,
  energy,
  day,
  timeMinutes,
  season,
  weather,
  avatarName,
  mailQueue,
  mailDeliveredCount = 0,
  muted,
  onToggleMute,
  onOpenAvatar,
  onOpenMap,
  onOpenSuggestion,
  onOpenHelp,
  onOpenMenu,
  onUnsupportedFullscreen,
  chapter1Completed = false,
  onOpenChapter1Ending,
}: TopHudProps) {
  const t = TEXT[lang];
  const [isFullscreen, setIsFullscreen] = useState(
    typeof document !== 'undefined' ? Boolean(document.fullscreenElement) : false
  );
  const [isPortraitMobile, setIsPortraitMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerHeight > window.innerWidth : false
  );

  useEffect(() => {
    const updateOrientation = () => {
      setIsPortraitMobile(window.innerHeight > window.innerWidth);
    };
    window.addEventListener('resize', updateOrientation);
    window.addEventListener('orientationchange', updateOrientation);
    return () => {
      window.removeEventListener('resize', updateOrientation);
      window.removeEventListener('orientationchange', updateOrientation);
    };
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    if (typeof document === 'undefined' || !document.fullscreenEnabled) {
      onUnsupportedFullscreen?.();
      return;
    }
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      onUnsupportedFullscreen?.();
    }
  };

  return (
    <header
      className={`pointer-events-none fixed top-0 left-0 right-0 z-20 flex items-start justify-between ${
        isMobile ? 'p-1.5 gap-1' : 'p-3 gap-3'
      }`}
    >
      {/* Left: Character Name, Money, Health (100%) & Energy */}
      <div className={`pointer-events-auto flex flex-col ${isMobile ? 'gap-1' : 'gap-2'}`}>
        <div className={`flex items-center flex-wrap ${isMobile ? 'gap-1' : 'gap-2'}`}>
          <button
            data-tutorial-target="profile"
            onClick={onOpenAvatar}
            className={`pixel-panel flex items-center font-bold cursor-pointer hover:bg-[#fae078] ${
              isMobile ? 'px-1.5 py-0.5 gap-1 text-[9px]' : 'px-3 py-1.5 gap-2 text-xs'
            }`}
            title={t.editCharacter}
          >
            <User className={isMobile ? 'w-3 h-3 text-[#6b3e2e]' : 'w-4 h-4 text-[#6b3e2e]'} />
            <span className={isMobile ? 'max-w-[64px] truncate' : ''}>{avatarName}</span>
          </button>

          <div
            className={`pixel-panel flex items-center font-bold ${
              isMobile ? 'px-1.5 py-0.5 gap-1 text-[9px]' : 'px-3 py-1.5 gap-2 text-xs'
            }`}
          >
            <Coins className={isMobile ? 'w-3 h-3 text-[#ab6527]' : 'w-4 h-4 text-[#ab6527]'} />
            <span className="tabular-nums">${coins}</span>
          </div>
        </div>

        <div
          className={`pixel-panel flex items-center ${
            isMobile ? 'px-1.5 py-1 gap-2 text-[9px]' : 'px-3 py-2 gap-4 text-[11px]'
          }`}
        >
          <div className="flex items-center gap-1" title="HP 100%">
            <Heart className={`${isMobile ? 'w-2.5 h-2.5' : 'w-3.5 h-3.5'} text-[#bf3f4d] fill-[#bf3f4d]`} />
            {!isMobile && <span className="font-bold">HP</span>}
            <div className={`${isMobile ? 'w-8 h-2' : 'w-16 h-3'} bg-[#3e2226] p-0.5`}>
              <div className="h-full bg-[#bf3f4d] w-full" />
            </div>
            <span className="tabular-nums font-bold">100%</span>
          </div>

          <div className="flex items-center gap-1" title="EN">
            <Zap className={`${isMobile ? 'w-2.5 h-2.5' : 'w-3.5 h-3.5'} text-[#ab6527] fill-[#e09f33]`} />
            {!isMobile && <span className="font-bold">EN</span>}
            <div className={`${isMobile ? 'w-8 h-2' : 'w-16 h-3'} bg-[#3e2226] p-0.5`}>
              <div
                className="h-full bg-[#5ba24c] transition-all duration-200"
                style={{ width: `${Math.max(0, Math.min(100, energy))}%` }}
              />
            </div>
            <span className="tabular-nums font-bold">{energy}%</span>
          </div>
        </div>
      </div>

      {/* Right: Day, Clock (6AM-2AM), Night-aware Weather, Mute & Mail Tracker */}
      <div className={`pointer-events-auto flex flex-col items-end ${isMobile ? 'gap-1' : 'gap-2'}`}>
        <div className={`flex items-center justify-end flex-wrap ${isMobile ? 'gap-1' : 'gap-2'}`}>
          <div
            className={`pixel-panel flex items-center ${
              isMobile ? 'px-1.5 py-0.5 text-[9px] gap-1' : 'px-3 py-1.5 text-[11px] gap-2.5'
            }`}
          >
            <span className="font-bold">
              {isMobile
                ? `${t.day} ${day}`
                : `${t.weekdays[(day - 1) % 7]}, ${t.day} ${day} (${t.seasons[season]})`}
            </span>
            <span className="text-[#6b3e2e]">|</span>
            <span className={`font-bold tabular-nums ${isMobile ? 'text-[9px]' : 'text-xs'}`}>
              {formatClock(timeMinutes)}
            </span>
            {!isMobile && (
              <span className="text-[#6b3e2e]">{getWeatherLabel(lang, weather, timeMinutes)}</span>
            )}
          </div>

          {isMobile && !isPortraitMobile && onOpenMenu && (
            <button
              onClick={onOpenMenu}
              className="pixel-btn p-1 cursor-pointer"
              title={lang === 'pt-BR' ? 'Menu (Esc)' : 'Menu (Esc)'}
              aria-label="Menu"
            >
              <Menu className="w-3 h-3 text-[#5a3d28]" />
            </button>
          )}

          {chapter1Completed && onOpenChapter1Ending && (
            <button
              onClick={onOpenChapter1Ending}
              className={`pixel-btn cursor-pointer bg-[#fae078] ${isMobile ? 'p-1' : 'p-2'}`}
              title={lang === 'pt-BR' ? 'Resumo do Fim do Capítulo 1' : 'Chapter 1 Ending Summary'}
            >
              <CheckCircle2 className={`${isMobile ? 'w-3 h-3' : 'w-4 h-4'} text-[#295e3a]`} />
            </button>
          )}

          <button
            data-tutorial-target="map"
            onClick={onOpenMap}
            className={`pixel-btn flex items-center gap-1 font-bold cursor-pointer ${
              isMobile ? 'px-1.5 py-1 text-[10px]' : 'px-2.5 py-2 text-xs'
            }`}
            title={lang === 'pt-BR' ? 'Mapa da Cidade (M)' : 'City Map (M)'}
          >
            <MapIcon className={`${isMobile ? 'w-3 h-3' : 'w-4 h-4'} text-[#5a3d28]`} />
            <span>M</span>
          </button>

          <button
            data-tutorial-target="suggestion"
            onClick={onOpenSuggestion}
            className={`pixel-btn cursor-pointer ${isMobile ? 'p-1' : 'p-2'}`}
            title={lang === 'pt-BR' ? 'Enviar Sugestão' : 'Send Suggestion'}
          >
            <MessageSquarePlus className={`${isMobile ? 'w-3 h-3' : 'w-4 h-4'} text-[#5a3d28]`} />
          </button>

          <button
            data-tutorial-target="help"
            onClick={onOpenHelp}
            className={`pixel-btn cursor-pointer ${isMobile ? 'p-1' : 'p-2'}`}
            title={lang === 'pt-BR' ? 'Comandos e Dicas (?)' : 'Controls & Tips (?)'}
          >
            <HelpCircle className={`${isMobile ? 'w-3 h-3' : 'w-4 h-4'} text-[#5a3d28]`} />
          </button>

          {isMobile && (
            <button
              onClick={toggleFullscreen}
              className="pixel-btn p-1 cursor-pointer"
              title={
                isFullscreen
                  ? lang === 'pt-BR'
                    ? 'Sair da Tela Cheia'
                    : 'Exit Fullscreen'
                  : lang === 'pt-BR'
                  ? 'Tela Cheia'
                  : 'Fullscreen'
              }
            >
              {isFullscreen ? (
                <Minimize2 className="w-3 h-3 text-[#5a3d28]" />
              ) : (
                <Maximize2 className="w-3 h-3 text-[#5a3d28]" />
              )}
            </button>
          )}

          <button
            onClick={onToggleMute}
            className={`pixel-btn cursor-pointer ${isMobile ? 'p-1' : 'p-2'}`}
            title={muted ? t.muted : t.enabled}
          >
            {muted ? (
              <VolumeX className={`${isMobile ? 'w-3 h-3' : 'w-4 h-4'} text-[#852844]`} />
            ) : (
              <Volume2 className={`${isMobile ? 'w-3 h-3' : 'w-4 h-4'} text-[#295e3a]`} />
            )}
          </button>
        </div>

        {isMobile && isPortraitMobile && onOpenMenu && (
          <button
            onClick={onOpenMenu}
            className="pixel-btn px-2 py-1 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
            title={lang === 'pt-BR' ? 'Menu (Esc)' : 'Menu (Esc)'}
          >
            <Menu className="w-3 h-3 text-[#5a3d28]" />
            <span>Menu</span>
          </button>
        )}

        {mailQueue && mailQueue.length > 0 && mailDeliveredCount < mailQueue.length && (
          <div
            className={`pixel-panel flex items-center font-bold ${
              isMobile
                ? 'px-1.5 py-0.5 gap-1 text-[9px] max-w-[52vw] mr-11'
                : 'px-3 py-1.5 gap-2 text-xs'
            }`}
          >
            <Mail className={`${isMobile ? 'w-3 h-3' : 'w-4 h-4'} shrink-0 text-[#b34b46]`} />
            <span className="truncate">
              {isMobile
                ? `${getNpcDisplay(mailQueue[mailDeliveredCount], lang).name} (${getNpcLocationHint(mailQueue[mailDeliveredCount], lang)}) · ${mailDeliveredCount + 1}/${mailQueue.length}`
                : `${t.deliverTo}: ${getNpcDisplay(mailQueue[mailDeliveredCount], lang).name} (${getNpcLocationHint(mailQueue[mailDeliveredCount], lang)}) · ${mailDeliveredCount + 1}/${mailQueue.length}`}
            </span>
          </div>
        )}
      </div>
    </header>
  );
}
