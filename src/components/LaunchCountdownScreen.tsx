import { useEffect, useRef, useState } from 'react';
import { Camera, Clock, Globe } from 'lucide-react';
import type { Language } from '../i18n/translations';

export const LAUNCH_TIMESTAMP = new Date('2026-12-11T18:30:00-03:00').getTime();

interface LaunchCountdownScreenProps {
  lang: Language;
  targetTimestamp?: number;
  onToggleLanguage: () => void;
  onUnlocked: () => void;
}

function getRemainingParts(nowMs: number, targetMs: number) {
  const diff = Math.max(0, targetMs - nowMs);
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { diff, days, hours, minutes, seconds };
}

export function LaunchCountdownScreen({
  lang,
  targetTimestamp = LAUNCH_TIMESTAMP,
  onToggleLanguage,
  onUnlocked,
}: LaunchCountdownScreenProps) {
  const isPt = lang === 'pt-BR';
  const serverBaseRef = useRef<{ serverMs: number; perfMs: number; launchAt: number } | null>(null);
  const [synced, setSynced] = useState(false);
  const [remaining, setRemaining] = useState(() =>
    getRemainingParts(0, targetTimestamp)
  );

  useEffect(() => {
    let active = true;

    const syncServerTime = async (): Promise<boolean> => {
      try {
        const res = await fetch('/api/time', { cache: 'no-store' });
        if (!res.ok) throw new Error('time api unavailable');
        const data = (await res.json()) as {
          now?: number;
          launchAt?: number;
          launched?: boolean;
        };
        if (!active) return false;
        if (typeof data.now === 'number') {
          const launchAt = typeof data.launchAt === 'number' ? data.launchAt : targetTimestamp;
          serverBaseRef.current = {
            serverMs: data.now,
            perfMs: performance.now(),
            launchAt,
          };
          setSynced(true);
          setRemaining(getRemainingParts(data.now, launchAt));
          if (data.launched || data.now >= launchAt) {
            onUnlocked();
            return true;
          }
          return false;
        }
      } catch {
        // Fallback only in local Vite dev where /api/time is not running
        if (!import.meta.env.PROD && active) {
          const now = Date.now();
          serverBaseRef.current = {
            serverMs: now,
            perfMs: performance.now(),
            launchAt: targetTimestamp,
          };
          setSynced(true);
          setRemaining(getRemainingParts(now, targetTimestamp));
          if (now >= targetTimestamp) {
            onUnlocked();
            return true;
          }
        }
      }
      return false;
    };

    void syncServerTime();

    const tickTimer = window.setInterval(() => {
      const base = serverBaseRef.current;
      if (!base) return;
      const estimatedServerNow = base.serverMs + (performance.now() - base.perfMs);
      const next = getRemainingParts(estimatedServerNow, base.launchAt);
      setRemaining(next);
      if (next.diff <= 0) {
        void syncServerTime();
      }
    }, 1000);

    const resyncTimer = window.setInterval(() => {
      void syncServerTime();
    }, 30000);

    return () => {
      active = false;
      window.clearInterval(tickTimer);
      window.clearInterval(resyncTimer);
    };
  }, [targetTimestamp, onUnlocked]);

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div className="fixed inset-0 z-40 flex flex-col items-center justify-center p-3 sm:p-4 bg-[#1e2136]/45 sm:backdrop-blur-[2px] overflow-y-auto">
      <div className="pixel-panel w-full max-w-md p-4 sm:p-6 flex flex-col items-center gap-2.5 sm:gap-4 text-center relative max-h-[94dvh] overflow-y-auto my-auto">
        <button
          type="button"
          onClick={onToggleLanguage}
          className="pixel-btn px-2.5 py-1 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer self-end"
        >
          <Globe className="w-3.5 h-3.5" />
          <span>{isPt ? 'PT-BR' : 'EN'}</span>
        </button>

        <div className="flex flex-col items-center gap-1">
          <h1 className="font-pixel-title font-bold text-4xl sm:text-5xl tracking-wider text-[#3e2226] drop-shadow-[2px_2px_0_#cf9359]">
            YARVILLE
          </h1>
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#6b3e2e] mt-1">
            <Clock className="w-4 h-4 text-[#ab6527]" />
            <span>
              {isPt
                ? 'Lançamento: 11/12/2026 às 18h30 (Brasília)'
                : 'Launch: Dec 11, 2026 at 6:30 PM (BRT)'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 w-full my-1">
          <div className="pixel-panel-dark py-3 px-2 flex flex-col items-center">
            <span className="font-pixel-title text-2xl sm:text-3xl font-bold tabular-nums text-[#fae078]">
              {synced ? pad(remaining.days * 24 + remaining.hours) : '--'}
            </span>
            <span className="text-[10px] font-bold tracking-wider mt-1">
              {isPt ? 'HORAS' : 'HOURS'}
            </span>
          </div>
          <div className="pixel-panel-dark py-3 px-2 flex flex-col items-center">
            <span className="font-pixel-title text-2xl sm:text-3xl font-bold tabular-nums text-[#fae078]">
              {synced ? pad(remaining.minutes) : '--'}
            </span>
            <span className="text-[10px] font-bold tracking-wider mt-1">
              {isPt ? 'MINUTOS' : 'MINUTES'}
            </span>
          </div>
          <div className="pixel-panel-dark py-3 px-2 flex flex-col items-center">
            <span className="font-pixel-title text-2xl sm:text-3xl font-bold tabular-nums text-[#fae078]">
              {synced ? pad(remaining.seconds) : '--'}
            </span>
            <span className="text-[10px] font-bold tracking-wider mt-1">
              {isPt ? 'SEGUNDOS' : 'SECONDS'}
            </span>
          </div>
        </div>

        <p className="font-pixel-body text-lg leading-snug text-[#3e2226]">
          {isPt
            ? 'Os portões de Yarville abrem às 18h30 (horário oficial de Brasília)! Assim que a contagem zerar, o login será liberado automaticamente.'
            : 'The gates of Yarville open at 6:30 PM BRT (official Brasília server time)! Login will unlock automatically when the countdown ends.'}
        </p>

        <a
          href="https://www.instagram.com/yarville_"
          target="_blank"
          rel="noopener noreferrer"
          className="pixel-btn py-2.5 px-4 flex items-center justify-center gap-2 text-xs font-bold cursor-pointer w-full"
        >
          <Camera className="w-4 h-4 text-[#c13584]" />
          <span>{isPt ? 'Acompanhar no Instagram @yarville_' : 'Follow @yarville_ on Instagram'}</span>
        </a>
      </div>
    </div>
  );
}
