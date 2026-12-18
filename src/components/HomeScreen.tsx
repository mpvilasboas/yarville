import { useState } from 'react';
import { Camera, FolderOpen, Globe, Play, Settings, Trash2, Volume2, VolumeX, X } from 'lucide-react';
import { CHRISTMAS_THEME } from '../config/theme';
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
      {CHRISTMAS_THEME && (
        <>
          {/* Top festive string of twinkling Christmas lights */}
          <div className="pointer-events-none fixed top-0 inset-x-0 flex items-start justify-around px-2 z-40">
            {Array.from({ length: 18 }).map((_, idx) => {
              const colors = ['#ef4444', '#fde047', '#22c55e', '#38bdf8'];
              const col = colors[idx % colors.length];
              return (
                <div key={idx} className="flex flex-col items-center">
                  <div className="w-[2px] h-2.5 bg-[#1e2136]" />
                  <div
                    className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full border border-[#3e2226] animate-pulse"
                    style={{
                      backgroundColor: col,
                      boxShadow: `0 0 10px ${col}, 0 0 18px ${col}`,
                      animationDelay: `${(idx % 4) * 240}ms`,
                      animationDuration: `${1100 + (idx % 3) * 250}ms`,
                    }}
                  />
                </div>
              );
            })}
          </div>
          {/* Bottom subtle festive garland lights */}
          <div className="pointer-events-none fixed bottom-1 inset-x-0 flex items-end justify-around px-4 z-40 opacity-90">
            {Array.from({ length: 14 }).map((_, idx) => {
              const colors = ['#22c55e', '#ef4444', '#38bdf8', '#fde047'];
              const col = colors[idx % colors.length];
              return (
                <div
                  key={idx}
                  className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full border border-[#3e2226] animate-pulse"
                  style={{
                    backgroundColor: col,
                    boxShadow: `0 0 9px ${col}`,
                    animationDelay: `${(idx % 5) * 200}ms`,
                    animationDuration: `${1200 + (idx % 3) * 300}ms`,
                  }}
                />
              );
            })}
          </div>
        </>
      )}

      <div className="flex flex-col [@media(max-height:500px)]:flex-row items-center justify-center gap-4 sm:gap-6 [@media(max-height:500px)]:gap-8 w-full max-w-3xl my-auto">
        <div className="flex flex-col items-center">
          <div className="pixel-panel px-6 sm:px-10 py-3 sm:py-6 flex flex-col items-center gap-1.5 sm:gap-2 text-center relative">
            <h1 className="font-pixel-title font-bold text-3xl sm:text-5xl tracking-wider text-[#3e2226] drop-shadow-[2px_2px_0_#cf9359] relative inline-block">
              YARVILL
              <span className="relative inline-block">
                E
                {CHRISTMAS_THEME && (
                  <svg
                    viewBox="0 0 24 20"
                    className="pointer-events-none absolute -top-5 -right-3 sm:-top-7 sm:-right-4 w-8 h-7 sm:w-11 sm:h-9 rotate-12 drop-shadow-[1px_2px_0_rgba(62,34,38,0.6)]"
                    style={{ imageRendering: 'pixelated' }}
                    aria-hidden="true"
                  >
                    {/* Red Santa hat body */}
                    <rect x="4" y="10" width="12" height="5" fill="#dc2626" />
                    <rect x="6" y="6" width="9" height="4" fill="#dc2626" />
                    <rect x="9" y="3" width="7" height="3" fill="#dc2626" />
                    <rect x="14" y="4" width="5" height="4" fill="#dc2626" />
                    <rect x="17" y="7" width="3" height="4" fill="#b91c1c" />
                    {/* Highlight */}
                    <rect x="7" y="7" width="3" height="3" fill="#ef4444" />
                    {/* White fluffy brim */}
                    <rect x="2" y="14" width="16" height="4" fill="#f8fafc" stroke="#3e2226" strokeWidth="1" />
                    {/* White pom-pom */}
                    <rect x="17" y="10" width="5" height="5" rx="2" fill="#f8fafc" stroke="#3e2226" strokeWidth="1" />
                  </svg>
                )}
              </span>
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
