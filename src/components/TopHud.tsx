import {
  Coins,
  Heart,
  HelpCircle,
  Mail,
  Map as MapIcon,
  MessageSquarePlus,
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
}: TopHudProps) {
  const t = TEXT[lang];

  return (
    <header className="pointer-events-none fixed top-0 left-0 right-0 z-20 flex items-start justify-between p-3 gap-3">
      {/* Left: Character Name, Money, Health (100%) & Energy */}
      <div className="pointer-events-auto flex flex-col gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={onOpenAvatar}
            className="pixel-panel px-3 py-1.5 flex items-center gap-2 text-xs font-bold cursor-pointer hover:bg-[#fae078]"
            title={t.editCharacter}
          >
            <User className="w-4 h-4 text-[#6b3e2e]" />
            <span>{avatarName}</span>
          </button>

          <div className="pixel-panel px-3 py-1.5 flex items-center gap-2 text-xs font-bold">
            <Coins className="w-4 h-4 text-[#ab6527]" />
            <span className="tabular-nums">${coins}</span>
          </div>
        </div>

        <div className="pixel-panel px-3 py-2 flex items-center gap-4 text-[11px]">
          <div className="flex items-center gap-1.5" title="HP 100%">
            <Heart className="w-3.5 h-3.5 text-[#bf3f4d] fill-[#bf3f4d]" />
            <span className="font-bold">HP</span>
            <div className="w-16 h-3 bg-[#3e2226] p-0.5">
              <div className="h-full bg-[#bf3f4d] w-full" />
            </div>
            <span className="tabular-nums font-bold">100%</span>
          </div>

          <div className="flex items-center gap-1.5" title="EN">
            <Zap className="w-3.5 h-3.5 text-[#ab6527] fill-[#e09f33]" />
            <span className="font-bold">EN</span>
            <div className="w-16 h-3 bg-[#3e2226] p-0.5">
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
      <div className="pointer-events-auto flex flex-col items-end gap-2">
        <div className="flex items-center gap-2">
          <div className="pixel-panel px-3 py-1.5 text-[11px] flex items-center gap-2.5">
            <span className="font-bold">
              {t.weekdays[(day - 1) % 7]}, {t.day} {day} ({t.seasons[season]})
            </span>
            <span className="text-[#6b3e2e]">|</span>
            <span className="font-bold tabular-nums text-xs">
              {formatClock(timeMinutes)}
            </span>
            <span className="text-[#6b3e2e]">{getWeatherLabel(lang, weather, timeMinutes)}</span>
          </div>

          <button
            onClick={onOpenMap}
            className="pixel-btn px-2.5 py-2 flex items-center gap-1 text-xs font-bold cursor-pointer"
            title={lang === 'pt-BR' ? 'Mapa da Cidade (M)' : 'City Map (M)'}
          >
            <MapIcon className="w-4 h-4 text-[#5a3d28]" />
            <span>M</span>
          </button>

          <button
            onClick={onOpenSuggestion}
            className="pixel-btn p-2 cursor-pointer"
            title={lang === 'pt-BR' ? 'Enviar Sugestão' : 'Send Suggestion'}
          >
            <MessageSquarePlus className="w-4 h-4 text-[#5a3d28]" />
          </button>

          <button
            onClick={onOpenHelp}
            className="pixel-btn p-2 cursor-pointer"
            title={lang === 'pt-BR' ? 'Comandos e Dicas (?)' : 'Controls & Tips (?)'}
          >
            <HelpCircle className="w-4 h-4 text-[#5a3d28]" />
          </button>

          <button
            onClick={onToggleMute}
            className="pixel-btn p-2 cursor-pointer"
            title={muted ? t.muted : t.enabled}
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-[#852844]" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#295e3a]" />
            )}
          </button>
        </div>

        {mailQueue && mailQueue.length > 0 && mailDeliveredCount < mailQueue.length && (
          <div className="pixel-panel px-3 py-1.5 flex items-center gap-2 text-xs font-bold">
            <Mail className="w-4 h-4 text-[#b34b46]" />
            <span>
              {t.deliverTo}: {getNpcDisplay(mailQueue[mailDeliveredCount], lang).name} ({getNpcLocationHint(mailQueue[mailDeliveredCount], lang)}) · {mailDeliveredCount + 1}/{mailQueue.length}
            </span>
          </div>
        )}
      </div>
    </header>
  );
}
