import { FolderOpen, Globe, LogOut, Play, Volume2, VolumeX, X } from 'lucide-react';
import { type Language, TEXT } from '../i18n/translations';

interface PauseMenuModalProps {
  lang: Language;
  hasSave: boolean;
  muted: boolean;
  onResume: () => void;
  onLoadGame: () => void;
  onToggleMute: () => void;
  onToggleLanguage: () => void;
  onExitToMenu: () => void;
}

export function PauseMenuModal({
  lang,
  hasSave,
  muted,
  onResume,
  onLoadGame,
  onToggleMute,
  onToggleLanguage,
  onExitToMenu,
}: PauseMenuModalProps) {
  const t = TEXT[lang];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1e2136]/70 p-4"
      onClick={onResume}
    >
      <div
        className="pixel-panel w-full max-w-xs p-5 flex flex-col gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-2 border-[#cf9359] pb-2">
          <h2 className="font-pixel-title font-bold text-sm text-[#3e2226]">
            {t.paused}
          </h2>
          <button onClick={onResume} className="pixel-btn p-1.5 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={onResume}
          className="pixel-btn py-2.5 px-4 flex items-center justify-center gap-2 text-xs font-bold cursor-pointer"
        >
          <Play className="w-4 h-4" />
          <span>{t.resumeGame}</span>
        </button>

        <button
          type="button"
          disabled={!hasSave}
          onClick={onLoadGame}
          className={`py-2.5 px-4 flex items-center justify-center gap-2 text-xs font-bold border-2 border-[#3e2226] ${
            hasSave
              ? 'pixel-btn cursor-pointer'
              : 'bg-[#cfc5cd] text-[#5f5a75] cursor-not-allowed opacity-70'
          }`}
        >
          <FolderOpen className="w-4 h-4" />
          <span>{t.loadGame}</span>
        </button>

        <button
          type="button"
          onClick={onToggleLanguage}
          className="pixel-btn py-2.5 px-4 flex items-center justify-center gap-2 text-xs font-bold cursor-pointer"
        >
          <Globe className="w-4 h-4 text-[#2b4570]" />
          <span>{t.languageLabel}: {t.languageName}</span>
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          className="pixel-btn py-2.5 px-4 flex items-center justify-center gap-2 text-xs font-bold cursor-pointer"
        >
          {muted ? (
            <>
              <VolumeX className="w-4 h-4 text-[#852844]" />
              <span>{t.audioMuted}</span>
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4 text-[#295e3a]" />
              <span>{t.audioEnabled}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onExitToMenu}
          className="pixel-btn py-2.5 px-4 flex items-center justify-center gap-2 text-xs font-bold text-[#852844] cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>{t.exitToMenu}</span>
        </button>
      </div>
    </div>
  );
}
