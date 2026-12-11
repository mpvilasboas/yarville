import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { TEXT, type Language } from '../i18n/translations';
import type { Season, Weather } from '../types/game';

interface DayTransitionModalProps {
  lang: Language;
  fromDay: number;
  toDay: number;
  season: Season;
  weather: Weather;
}

export function DayTransitionModal({
  lang,
  fromDay,
  toDay,
  season,
  weather,
}: DayTransitionModalProps) {
  const [step, setStep] = useState<'night' | 'dawn'>('night');

  useEffect(() => {
    const t = window.setTimeout(() => setStep('dawn'), 950);
    return () => window.clearTimeout(t);
  }, []);

  const dayWord = lang === 'pt-BR' ? 'Dia' : 'Day';
  const t = TEXT[lang];
  const weatherLabel =
    weather === 'Chuvoso'
      ? t.weather.rainy
      : weather === 'Nublado'
      ? t.weather.cloudy
      : t.weather.sunny;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center transition-colors duration-1000 ${
        step === 'night' ? 'bg-[#121528]/95' : 'bg-[#2a2440]/95'
      }`}
    >
      <div className="pixel-panel w-full max-w-md mx-4 p-6 text-center flex flex-col items-center gap-4 shadow-2xl">
        <div className="flex items-center justify-center w-14 h-14 border-2 border-[#3e2226] bg-[#1e2136] text-[#fae078] transition-transform duration-700">
          {step === 'night' ? (
            <Moon className="w-8 h-8 animate-pulse" />
          ) : (
            <Sun className="w-8 h-8 text-[#fae078] animate-bounce" />
          )}
        </div>

        <div className="text-[11px] font-bold tracking-[0.2em] text-[#ab6527] uppercase">
          {lang === 'pt-BR' ? 'Passando a noite em Yarville' : 'Resting in Yarville'}
        </div>

        <div className="flex items-center justify-center gap-4 py-1">
          <span
            className={`font-pixel-title font-bold text-lg transition-all duration-500 ${
              step === 'night'
                ? 'text-[#3e2226] scale-110'
                : 'text-[#8c7a6b] scale-90 line-through opacity-60'
            }`}
          >
            {dayWord} {fromDay}
          </span>
          <span className="font-pixel-title font-bold text-base text-[#ab6527]">→</span>
          <span
            className={`font-pixel-title font-bold text-2xl transition-all duration-500 ${
              step === 'dawn'
                ? 'text-[#295e3a] scale-110'
                : 'text-[#8c7a6b] scale-95 opacity-60'
            }`}
          >
            {dayWord} {toDay}
          </span>
        </div>

        <div className="w-full h-4 bg-[#d9c7a6] border-2 border-[#3e2226] overflow-hidden p-0.5">
          <div
            className="h-full bg-[#5ba24c] transition-all duration-[2300ms] ease-out"
            style={{ width: step === 'night' ? '32%' : '100%' }}
          />
        </div>

        <div className="text-xs font-bold text-[#6b3e2e]">
          {step === 'night'
            ? lang === 'pt-BR'
              ? 'Salvando o dia e restaurando energia...'
              : 'Saving your day and restoring energy...'
            : `${t.seasons[season]} • ${weatherLabel}`}
        </div>
      </div>
    </div>
  );
}
