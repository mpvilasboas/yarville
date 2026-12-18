import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, User, X } from 'lucide-react';
import { CHRISTMAS_THEME } from '../config/theme';
import {
  CLOTHING_CATALOG,
  HAIR_PALETTE,
  OUTFIT_PALETTE,
  PANTS_PALETTE,
  SKIN_PALETTE,
} from '../data/catalog';
import { EventBus, GameEvents } from '../game/EventBus';
import { type Language, TEXT } from '../i18n/translations';
import { createCharacterSprite } from '../phaser/PixelArtAtlas';
import type {
  AvatarAppearance,
  BeardStyleId,
  CoatStyleId,
  GlassesStyleId,
  HairStyleId,
  HatStyleId,
} from '../types/game';

interface AvatarModalProps {
  lang: Language;
  avatar: AvatarAppearance;
  unlockedClothes: string[];
  allowNameChange?: boolean;
  onSave: (updated: AvatarAppearance) => void;
  onClose: () => void;
}

const HAIR_STYLES_BY_LANG: Record<Language, Array<{ id: HairStyleId; label: string }>> = {
  en: [
    { id: 'curto', label: 'Short' },
    { id: 'franja', label: 'Bangs' },
    { id: 'longo', label: 'Long' },
    { id: 'moicano', label: 'Mohawk' },
    { id: 'coque', label: 'Bun' },
  ],
  'pt-BR': [
    { id: 'curto', label: 'Curto' },
    { id: 'franja', label: 'Franja' },
    { id: 'longo', label: 'Longo' },
    { id: 'moicano', label: 'Moicano' },
    { id: 'coque', label: 'Coque' },
  ],
};

const BEARD_STYLES_BY_LANG: Record<Language, Array<{ id: BeardStyleId; label: string }>> = {
  en: [
    { id: 'none', label: 'Clean-shaven' },
    { id: 'stubble', label: 'Stubble' },
    { id: 'full', label: 'Full Beard' },
    { id: 'goatee', label: 'Goatee' },
  ],
  'pt-BR': [
    { id: 'none', label: 'Sem Barba' },
    { id: 'stubble', label: 'Barba Rala' },
    { id: 'full', label: 'Barba Cheia' },
    { id: 'goatee', label: 'Cavanhaque' },
  ],
};

export function AvatarModal({
  lang,
  avatar,
  unlockedClothes,
  allowNameChange = true,
  onSave,
  onClose,
}: AvatarModalProps) {
  const [draft, setDraft] = useState<AvatarAppearance>(avatar);
  const [previewDir, setPreviewDir] = useState<'down' | 'right' | 'up' | 'left'>('down');
  const previewRef = useRef<HTMLCanvasElement>(null);
  const t = TEXT[lang];

  const DIRS: Array<'down' | 'right' | 'up' | 'left'> = ['down', 'right', 'up', 'left'];
  const rotatePreview = (delta: number) => {
    setPreviewDir((curr) => DIRS[(DIRS.indexOf(curr) + delta + DIRS.length) % DIRS.length]);
  };

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  useEffect(() => {
    const canvas = previewRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const sprite = createCharacterSprite(draft, previewDir, 0);
    const scale = 4;
    const dx = Math.round((canvas.width - 16 * scale) / 2);
    const dy = Math.round((canvas.height - 32 * scale) / 2);
    ctx.drawImage(sprite, dx, dy, 16 * scale, 32 * scale);
  }, [draft, previewDir]);

  const handleApply = () => {
    const resolvedName = allowNameChange
      ? draft.name.trim() || (lang === 'pt-BR' ? 'Aldeão' : 'Villager')
      : avatar.name;
    onSave({ ...draft, name: resolvedName });
    onClose();
  };

  const hatOptions = CLOTHING_CATALOG.filter((c) => c.slot === 'hat' && unlockedClothes.includes(c.id));
  const glassesOptions = CLOTHING_CATALOG.filter((c) => c.slot === 'glasses' && unlockedClothes.includes(c.id));
  const coatOptions = CLOTHING_CATALOG.filter((c) => c.slot === 'coat' && unlockedClothes.includes(c.id));

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#1e2136]/70 p-4"
      onClick={onClose}
    >
      <div
        className="pixel-panel w-full max-w-xl max-h-[92dvh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b-2 border-[#3e2226] bg-[#cf9359]">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-[#3e2226]" />
            <h2 className="font-pixel-title font-bold text-sm text-[#3e2226]">
              {t.editCharacter}
            </h2>
          </div>
          <button onClick={onClose} className="pixel-btn p-1.5 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto touch-pan-y overscroll-contain space-y-4 text-xs">
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-center gap-1.5 shrink-0">
              <div className="pixel-slot w-24 h-28 flex items-center justify-center">
                <canvas ref={previewRef} width={84} height={104} style={{ imageRendering: 'pixelated' }} />
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => rotatePreview(-1)}
                  className="pixel-btn px-2 py-0.5 cursor-pointer"
                  title={lang === 'pt-BR' ? 'Girar para esquerda' : 'Rotate left'}
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="text-[10px] font-bold text-[#6b3e2e]">
                  {lang === 'pt-BR' ? 'Girar' : 'Turn'}
                </span>
                <button
                  type="button"
                  onClick={() => rotatePreview(1)}
                  className="pixel-btn px-2 py-0.5 cursor-pointer"
                  title={lang === 'pt-BR' ? 'Girar para direita' : 'Rotate right'}
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div className="flex-1 space-y-2.5">
              <div>
                <label className="block text-[#3e2226] mb-1 font-bold">{t.charName}</label>
                <input
                  type="text"
                  maxLength={14}
                  value={allowNameChange ? draft.name : avatar.name}
                  disabled={!allowNameChange}
                  readOnly={!allowNameChange}
                  onChange={(e) => {
                    if (!allowNameChange) return;
                    setDraft({ ...draft, name: e.target.value });
                  }}
                  onFocus={() => EventBus.emit(GameEvents.SET_INPUT_FOCUSED, true)}
                  onBlur={() => EventBus.emit(GameEvents.SET_INPUT_FOCUSED, false)}
                  className={`w-52 border-2 border-[#3e2226] px-3 py-1.5 font-bold focus:outline-none ${
                    allowNameChange
                      ? 'bg-[#f5eedc] text-[#3e2226]'
                      : 'bg-[#e6dcc8] text-[#6b3e2e] cursor-not-allowed opacity-85'
                  }`}
                />
              </div>
              <div>
                <span className="block text-[#3e2226] mb-1 font-bold">
                  {lang === 'pt-BR' ? 'Gênero' : 'Gender'}
                </span>
                <div className="flex gap-2">
                  {(
                    [
                      { id: 'male', label: lang === 'pt-BR' ? 'Homem' : 'Male' },
                      { id: 'female', label: lang === 'pt-BR' ? 'Mulher' : 'Female' },
                    ] as const
                  ).map((g) => {
                    const active = (draft.gender ?? 'male') === g.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            gender: g.id,
                            beardStyle: g.id === 'female' ? 'none' : draft.beardStyle,
                          })
                        }
                        className={`px-3 py-1 text-xs font-bold border-2 cursor-pointer ${
                          active
                            ? 'border-[#3e2226] bg-[#fae078] text-[#3e2226]'
                            : 'border-[#6b3e2e]/40 bg-[#f5eedc] text-[#6b3e2e]'
                        }`}
                      >
                        {g.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <span className="block text-[#3e2226] mb-1.5 font-bold">{t.skinTone}</span>
              <div className="flex flex-wrap gap-2">
                {SKIN_PALETTE.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setDraft({ ...draft, skinColor: c })}
                    className={`w-6 h-6 border-2 cursor-pointer ${
                      draft.skinColor === c ? 'border-[#3e2226] scale-110' : 'border-[#6b3e2e]/40'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <div>
              <span className="block text-[#3e2226] mb-1.5 font-bold">{t.hairColor}</span>
              <div className="flex flex-wrap gap-2">
                {HAIR_PALETTE.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setDraft({ ...draft, hairColor: c })}
                    className={`w-6 h-6 border-2 cursor-pointer ${
                      draft.hairColor === c ? 'border-[#3e2226] scale-110' : 'border-[#6b3e2e]/40'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div>
            <span className="block text-[#3e2226] mb-1.5 font-bold">{t.hairStyle}</span>
            <div className="flex flex-wrap gap-1.5">
              {HAIR_STYLES_BY_LANG[lang].map((hs) => (
                <button
                  key={hs.id}
                  type="button"
                  onClick={() => setDraft({ ...draft, hairStyle: hs.id })}
                  className={`px-3 py-1 border-2 border-[#3e2226] cursor-pointer font-bold ${
                    draft.hairStyle === hs.id ? 'bg-[#fae078]' : 'bg-[#cf9359]/40'
                  }`}
                >
                  {hs.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-[#3e2226] mb-1.5 font-bold">{t.beardStyle}</span>
            <div className="flex flex-wrap gap-1.5">
              {BEARD_STYLES_BY_LANG[lang].map((bs) => (
                <button
                  key={bs.id}
                  type="button"
                  onClick={() => setDraft({ ...draft, beardStyle: bs.id })}
                  className={`px-3 py-1 border-2 border-[#3e2226] cursor-pointer font-bold ${
                    (draft.beardStyle ?? 'none') === bs.id ? 'bg-[#fae078]' : 'bg-[#cf9359]/40'
                  }`}
                >
                  {bs.label}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t-2 border-[#cf9359] pt-3 space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <span className="block text-[#6b3e2e] mb-1 font-bold">
                  {lang === 'pt-BR' ? 'Camiseta' : 'Shirt'}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {OUTFIT_PALETTE.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setDraft({ ...draft, shirtColor: c })}
                      className={`w-5 h-5 border-2 cursor-pointer ${
                        draft.shirtColor === c ? 'border-[#3e2226] scale-110' : 'border-[#6b3e2e]/40'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[#6b3e2e] font-bold">
                    {lang === 'pt-BR'
                      ? (draft.bottomStyle ?? 'pants') === 'skirt'
                        ? 'Saia'
                        : 'Calça'
                      : (draft.bottomStyle ?? 'pants') === 'skirt'
                      ? 'Skirt'
                      : 'Pants'}
                  </span>
                  <div className="flex gap-1">
                    {(['pants', 'skirt'] as const).map((bs) => (
                      <button
                        key={bs}
                        type="button"
                        onClick={() => setDraft({ ...draft, bottomStyle: bs })}
                        className={`px-1.5 py-0.5 text-[10px] border border-[#3e2226] cursor-pointer font-bold ${
                          (draft.bottomStyle ?? 'pants') === bs ? 'bg-[#fae078]' : 'bg-[#cf9359]/40'
                        }`}
                      >
                        {bs === 'pants'
                          ? lang === 'pt-BR'
                            ? 'Calça'
                            : 'Pants'
                          : lang === 'pt-BR'
                          ? 'Saia'
                          : 'Skirt'}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {PANTS_PALETTE.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setDraft({ ...draft, pantsColor: c })}
                      className={`w-5 h-5 border-2 cursor-pointer ${
                        draft.pantsColor === c ? 'border-[#3e2226] scale-110' : 'border-[#6b3e2e]/40'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div className="sm:col-span-3 space-y-2.5 pt-1 border-t border-[#cf9359]/60">
                <div>
                  <span className="block text-[#6b3e2e] mb-1 font-bold">
                    {lang === 'pt-BR' ? 'Chapéu / Cabeça' : 'Hat / Head'}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setDraft({ ...draft, hat: 'none' })}
                      className={`px-2.5 py-1 text-[11px] border-2 border-[#3e2226] font-bold cursor-pointer ${
                        draft.hat === 'none' ? 'bg-[#fae078]' : 'bg-[#cf9359]/35'
                      }`}
                    >
                      {lang === 'pt-BR' ? 'Nenhum' : 'None'}
                    </button>
                    {CHRISTMAS_THEME && (
                      <button
                        type="button"
                        onClick={() => setDraft({ ...draft, hat: 'natal' })}
                        className={`px-2.5 py-1 text-[11px] border-2 border-[#3e2226] font-bold cursor-pointer ${
                          draft.hat === 'natal' ? 'bg-[#fae078]' : 'bg-[#cf9359]/35'
                        }`}
                      >
                        {lang === 'pt-BR' ? '🎅 Chapéu de Natal' : '🎅 Santa Hat'}
                      </button>
                    )}
                    {hatOptions.map((h) => (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => setDraft({ ...draft, hat: h.styleId as HatStyleId })}
                        className={`px-2.5 py-1 text-[11px] border-2 border-[#3e2226] font-bold cursor-pointer ${
                          draft.hat === h.styleId ? 'bg-[#fae078]' : 'bg-[#cf9359]/35'
                        }`}
                      >
                        {h.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-[#6b3e2e] mb-1 font-bold">
                    {lang === 'pt-BR' ? 'Óculos' : 'Glasses'}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setDraft({ ...draft, glasses: 'none' })}
                      className={`px-2.5 py-1 text-[11px] border-2 border-[#3e2226] font-bold cursor-pointer ${
                        draft.glasses === 'none' ? 'bg-[#fae078]' : 'bg-[#cf9359]/35'
                      }`}
                    >
                      {lang === 'pt-BR' ? 'Nenhum' : 'None'}
                    </button>
                    {glassesOptions.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setDraft({ ...draft, glasses: g.styleId as GlassesStyleId })}
                        className={`px-2.5 py-1 text-[11px] border-2 border-[#3e2226] font-bold cursor-pointer ${
                          draft.glasses === g.styleId ? 'bg-[#fae078]' : 'bg-[#cf9359]/35'
                        }`}
                      >
                        {g.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-[#6b3e2e] mb-1 font-bold">
                    {lang === 'pt-BR' ? 'Casaco / Jaqueta' : 'Coat / Jacket'}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setDraft({ ...draft, coat: 'none' })}
                      className={`px-2.5 py-1 text-[11px] border-2 border-[#3e2226] font-bold cursor-pointer ${
                        draft.coat === 'none' ? 'bg-[#fae078]' : 'bg-[#cf9359]/35'
                      }`}
                    >
                      {lang === 'pt-BR' ? 'Nenhum' : 'None'}
                    </button>
                    {coatOptions.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setDraft({ ...draft, coat: c.styleId as CoatStyleId })}
                        className={`px-2.5 py-1 text-[11px] border-2 border-[#3e2226] font-bold cursor-pointer ${
                          draft.coat === c.styleId ? 'bg-[#fae078]' : 'bg-[#cf9359]/35'
                        }`}
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="px-4 py-3 border-t-2 border-[#cf9359] flex justify-end gap-2">
          <button type="button" onClick={onClose} className="pixel-btn px-3.5 py-1.5 text-xs font-bold cursor-pointer">
            {t.cancel}
          </button>
          <button type="button" onClick={handleApply} className="pixel-btn px-4 py-1.5 text-xs font-bold cursor-pointer">
            {t.saveCharacter}
          </button>
        </div>
      </div>
    </div>
  );
}
