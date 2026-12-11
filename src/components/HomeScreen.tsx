import { useState } from 'react';
import { Camera, FolderOpen, Globe, Play, Settings, Trash2, Volume2, VolumeX, X } from 'lucide-react';
import { type Language, TEXT } from '../i18n/translations';

interface HomeScreenProps {
  lang: Language;
  hasSave: boolean;
  savedSummary?: { day: number; coins: number; name: string };
  muted: boolean;
  userEmail?: string;
  onLogout?: () => void;
  onNewGame: () => void;
  onLoadGame: () => void;
  onToggleMute: () => void;
  onToggleLanguage: () => void;
  onResetSave: () => void;
}

export function HomeScreen({
  lang,
  hasSave,
  savedSummary,
  muted,
  userEmail,
  onLogout,
  onNewGame,
  onLoadGame,
  onToggleMute,
  onToggleLanguage,
  onResetSave,
}: HomeScreenProps) {
  const [optionsOpen, setOptionsOpen] = useState(false);
  const t = TEXT[lang];

  return (
    <div className="fixed inset-0 z-30 flex flex-col items-center justify-center p-3 sm:p-6 bg-[#1e2136]/25 backdrop-blur-[2px] overflow-y-auto">
      <div className="flex flex-col [@media(max-height:500px)]:flex-row items-center justify-center gap-4 sm:gap-6 [@media(max-height:500px)]:gap-8 w-full max-w-3xl my-auto">
        <div className="flex flex-col items-center">
          <div className="pixel-panel px-6 sm:px-10 py-3 sm:py-6 flex flex-col items-center gap-1.5 sm:gap-2 text-center">
            <h1 className="font-pixel-title font-bold text-3xl sm:text-5xl tracking-wider text-[#3e2226] drop-shadow-[2px_2px_0_#cf9359]">
              YARVILLE
            </h1>
            <p className="font-pixel-body text-base sm:text-xl text-[#6b3e2e]">{t.tagline}</p>
          </div>

          <div className="mt-3 sm:mt-4 flex flex-wrap items-center justify-center gap-2">
            <div className="pixel-panel-dark px-3 py-1 text-[10px] font-bold">
              v1.0
            </div>
            {userEmail && onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="pixel-btn px-3 py-1 text-[10px] font-bold cursor-pointer"
                title={userEmail}
              >
                {userEmail} · {lang === 'pt-BR' ? 'Sair' : 'Sign Out'}
              </button>
            )}
          </div>
        </div>

        <div className="pixel-panel p-3 sm:p-4 w-full max-w-xs flex flex-col gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onNewGame}
            className="pixel-btn py-2 sm:py-3 px-4 flex items-center justify-center gap-2.5 text-xs sm:text-sm font-bold cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>{t.newGame}</span>
          </button>

          <button
            type="button"
            disabled={!hasSave}
            onClick={onLoadGame}
            className={`py-2 sm:py-3 px-4 flex flex-col items-center justify-center gap-0.5 text-xs sm:text-sm font-bold border-2 border-[#3e2226] ${
              hasSave
                ? 'pixel-btn cursor-pointer'
                : 'bg-[#cfc5cd] text-[#5f5a75] cursor-not-allowed opacity-70'
            }`}
          >
            <span className="flex items-center gap-2">
              <FolderOpen className="w-4 h-4" />
              <span>{t.loadGame}</span>
            </span>
            {hasSave && savedSummary && (
              <span className="text-[10px] font-normal text-[#6b3e2e]">
                {savedSummary.name} · {t.day} {savedSummary.day} · ${savedSummary.coins}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setOptionsOpen(true)}
            className="pixel-btn py-2 sm:py-3 px-4 flex items-center justify-center gap-2.5 text-xs sm:text-sm font-bold cursor-pointer"
          >
            <Settings className="w-4 h-4" />
            <span>{t.options}</span>
          </button>

          <a
            href="https://www.instagram.com/yarville_"
            target="_blank"
            rel="noopener noreferrer"
            className="pixel-btn py-2 sm:py-2.5 px-4 flex items-center justify-center gap-2 text-xs font-bold cursor-pointer"
          >
            <Camera className="w-4 h-4 text-[#c13584]" />
            <span>Instagram @yarville_</span>
          </a>
        </div>
      </div>

      {optionsOpen && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#1e2136]/70 p-4"
          onClick={() => setOptionsOpen(false)}
        >
          <div
            className="pixel-panel w-full max-w-md p-5 flex flex-col gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b-2 border-[#cf9359] pb-2">
              <h2 className="font-pixel-title font-bold text-sm text-[#3e2226]">
                {t.options}
              </h2>
              <button
                onClick={() => setOptionsOpen(false)}
                className="pixel-btn p-1.5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between bg-[#cf9359]/25 border-2 border-[#6b3e2e] p-3 text-xs font-bold">
              <span>{t.languageLabel}</span>
              <button
                onClick={onToggleLanguage}
                className="pixel-btn px-3 py-1.5 flex items-center gap-1.5 cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-[#2b4570]" />
                <span>{t.languageName}</span>
              </button>
            </div>

            <div className="flex items-center justify-between bg-[#cf9359]/25 border-2 border-[#6b3e2e] p-3 text-xs font-bold">
              <span>{t.ambientAudio}</span>
              <button
                onClick={onToggleMute}
                className="pixel-btn px-3 py-1.5 flex items-center gap-1.5 cursor-pointer"
              >
                {muted ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5 text-[#852844]" />
                    <span>{t.muted}</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-[#295e3a]" />
                    <span>{t.enabled}</span>
                  </>
                )}
              </button>
            </div>

            <div className="bg-[#cf9359]/25 border-2 border-[#6b3e2e] p-3 text-xs flex flex-col gap-1">
              <div className="font-bold text-[#3e2226]">{t.controls}</div>
              <div className="font-pixel-body text-base text-[#6b3e2e]">{t.controlsHint}</div>
            </div>

            {hasSave && (
              <button
                type="button"
                onClick={() => {
                  onResetSave();
                  setOptionsOpen(false);
                }}
                className="pixel-btn py-2 px-3 text-xs font-bold text-[#852844] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.deleteSave}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
