import { useEffect, useState } from 'react';
import {
  ArrowDown,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Compass,
  DoorOpen,
  Heart,
  MapPin,
  Shirt,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { Language } from '../i18n/translations';
import { PortraitCanvas } from './PortraitCanvas';

interface TutorialOverlayProps {
  lang: Language;
  phase: 'intro' | 'post_intro';
  onDismiss: () => void;
}

export function TutorialOverlay({ lang, phase, onDismiss }: TutorialOverlayProps) {
  const isPt = lang === 'pt-BR';
  const [step, setStep] = useState(0);
  const TOTAL_STEPS = phase === 'intro' ? 1 : 4;

  useEffect(() => {
    setStep(0);
  }, [phase]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onDismiss();
      } else if (e.key === 'ArrowRight' && TOTAL_STEPS > 1) {
        e.preventDefault();
        setStep((s) => Math.min(TOTAL_STEPS - 1, s + 1));
      } else if (e.key === 'ArrowLeft' && TOTAL_STEPS > 1) {
        e.preventDefault();
        setStep((s) => Math.max(0, s - 1));
      } else if (e.key === 'Enter' || e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        if (step >= TOTAL_STEPS - 1) onDismiss();
        else setStep((s) => s + 1);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [TOTAL_STEPS, onDismiss, step]);

  if (phase === 'intro') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1e2136]/75 p-3 sm:p-4">
        <div className="pixel-panel w-full max-w-lg max-h-[92dvh] overflow-y-auto p-4 sm:p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 border-b-2 border-[#cf9359] pb-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#ab6527] shrink-0" />
              <h2 className="font-pixel-title font-bold text-xs sm:text-sm text-[#3e2226]">
                {isPt ? 'Bem-vindo a Yarville!' : 'Welcome to Yarville!'}
              </h2>
            </div>
            <span className="bg-[#fae078] border-2 border-[#3e2226] px-2 py-0.5 text-[11px] font-bold text-[#3e2226] shrink-0">
              {isPt ? 'Primeiros Passos' : 'First Steps'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div className="bg-[#cf9359]/20 border-2 border-[#6b3e2e] p-3">
              <div className="font-bold text-[#3e2226] mb-1">
                🎮 {isPt ? 'Como Andar' : 'How to Move'}
              </div>
              <p className="font-pixel-body text-sm text-[#6b3e2e]">
                {isPt
                  ? 'Use WASD ou as Setas do teclado no PC (ou o Joystick na tela do celular) para caminhar pelo apartamento e pela cidade.'
                  : 'Use WASD or Arrow keys on PC (or the on-screen Joystick on mobile) to walk around.'}
              </p>
            </div>
            <div className="bg-[#cf9359]/20 border-2 border-[#6b3e2e] p-3">
              <div className="font-bold text-[#3e2226] mb-1">
                ✋ {isPt ? 'Como Interagir' : 'How to Interact'}
              </div>
              <p className="font-pixel-body text-sm text-[#6b3e2e]">
                {isPt
                  ? 'Chegue perto de portas, móveis ou pessoas e aperte ESPAÇO (ou toque em AÇÃO no celular) — ou clique direto neles!'
                  : 'Walk near doors, furniture, or people and press SPACE (or tap ACTION on mobile) — or click directly on them!'}
              </p>
            </div>
          </div>

          <div className="bg-[#fae078]/35 border-2 border-[#3e2226] p-3 flex items-center gap-3">
            <div className="w-10 h-10 bg-[#ab6527] border-2 border-[#3e2226] flex items-center justify-center shrink-0 text-[#f5eedc]">
              <DoorOpen className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-xs text-[#3e2226]">
                {isPt ? 'Tem alguém batendo na porta!' : 'Someone is knocking at the door!'}
              </div>
              <p className="font-pixel-body text-sm text-[#6b3e2e] mt-0.5">
                {isPt
                  ? 'A porta fica lá embaixo, no centro do quarto (no tapete marrom). Vá até lá e aperte Espaço para abrir!'
                  : 'The door is at the bottom center of your room (on the brown rug). Walk there and press Space to open it!'}
              </p>
            </div>
            <ArrowDown className="w-6 h-6 text-[#7a333d] animate-bounce shrink-0" />
          </div>

          <button
            type="button"
            onClick={onDismiss}
            className="pixel-btn py-2 px-4 text-xs font-bold cursor-pointer self-end bg-[#92c956]"
          >
            {isPt ? 'Entendi! Ir até a porta →' : 'Got it! Go to the door →'}
          </button>
        </div>
      </div>
    );
  }

  const titles = isPt
    ? [
        '1. Onde Fica Tudo na Tela',
        '2. Tudo que é Interativo',
        '3. O que Fazer em Yarville',
        '4. Energia, Horários & Roupas',
      ]
    : [
        '1. Where Everything Is on Screen',
        '2. Everything Interactive',
        '3. What to Do in Yarville',
        '4. Energy, Schedules & Outfits',
      ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1e2136]/80 p-3 sm:p-4">
      <div className="pixel-panel w-full max-w-xl max-h-[92dvh] overflow-y-auto p-4 sm:p-5 flex flex-col gap-3">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b-2 border-[#cf9359] pb-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#ab6527] shrink-0" />
            <h2 className="font-pixel-title font-bold text-xs sm:text-sm text-[#3e2226]">
              {titles[step]}
            </h2>
          </div>
          <span className="bg-[#fae078] border-2 border-[#3e2226] px-2 py-0.5 text-[11px] font-bold text-[#3e2226] shrink-0">
            {step + 1}/{TOTAL_STEPS}
          </span>
        </div>

        {step === 0 && (
          <div className="flex flex-col gap-2.5 text-xs">
            <div className="flex items-center gap-3 bg-[#cf9359]/25 border-2 border-[#6b3e2e] p-2.5">
              <div className="pixel-slot p-1 shrink-0 bg-[#f5eedc]">
                <PortraitCanvas npcId="matt" size={48} />
              </div>
              <p className="font-pixel-body text-sm text-[#3e2226] leading-snug">
                {isPt
                  ? '"Agora que nos conhecemos, veja onde ficam seus botões principais na tela para não se perder!"'
                  : '"Now that we’ve met, here’s where your main HUD buttons are on screen!"'}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="bg-[#f5eedc] border-2 border-[#6b3e2e] p-2.5">
                <div className="font-bold text-[#3e2226] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#7a333d]" />
                  <span>{isPt ? '🗺️ Mapa (Canto Superior Direito)' : '🗺️ Map (Top Right)'}</span>
                </div>
                <p className="font-pixel-body text-sm text-[#6b3e2e] mt-1">
                  {isPt
                    ? 'Aperte M ou clique no botão do Mapa no topo direito para ver toda a cidade, casas, lojas e fazendas!'
                    : 'Press M or click the Map button at the top right to see the whole city, houses, shops, and farms!'}
                </p>
              </div>
              <div className="bg-[#f5eedc] border-2 border-[#6b3e2e] p-2.5">
                <div className="font-bold text-[#3e2226] flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-[#2b4570]" />
                  <span>{isPt ? '📜 Tarefas (Canto Esquerdo)' : '📜 Tasks (Left Side)'}</span>
                </div>
                <p className="font-pixel-body text-sm text-[#6b3e2e] mt-1">
                  {isPt
                    ? 'No ícone de pergaminho à esquerda ficam todas as suas missões. Primeiro passo: vá à Fazenda do Prefeito Matt no norte!'
                    : 'The scroll icon on the left tracks all your missions. First step: visit Mayor Matt’s Farm up north!'}
                </p>
              </div>
              <div className="bg-[#f5eedc] border-2 border-[#6b3e2e] p-2.5 sm:col-span-2">
                <div className="font-bold text-[#3e2226]">
                  🎒 {isPt ? 'Mochila, Energia & Sugestões' : 'Bag, Energy & Suggestions'}
                </div>
                <p className="font-pixel-body text-sm text-[#6b3e2e] mt-1">
                  {isPt
                    ? 'No topo esquerdo ficam seu Dinheiro ($) e Energia (EN). Embaixo fica a barra de itens (teclas 1-3 e I para abrir a Mochila). No topo direito ficam Relógio, Mapa, Sugestões, Ajuda (?) e Som.'
                    : 'Top left shows Coins ($) and Energy (EN). Bottom holds your hotbar (1-3 and I for Bag). Top right has Clock, Map, Suggestions, Help (?), and Sound.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="bg-[#cf9359]/20 border-2 border-[#6b3e2e] p-2.5">
              <div className="font-bold text-[#3e2226]">🚪 {isPt ? 'Portas & Prédios' : 'Doors & Buildings'}</div>
              <p className="font-pixel-body text-sm text-[#6b3e2e] mt-1">
                {isPt
                  ? 'Ande direto até qualquer porta ou tapete de saída para entrar ou sair automaticamente.'
                  : 'Walk straight onto any door or exit mat to enter or leave automatically.'}
              </p>
            </div>
            <div className="bg-[#cf9359]/20 border-2 border-[#6b3e2e] p-2.5">
              <div className="font-bold text-[#3e2226]">💬 {isPt ? 'Moradores & Balcões' : 'Residents & Counters'}</div>
              <p className="font-pixel-body text-sm text-[#6b3e2e] mt-1">
                {isPt
                  ? 'Aperte Espaço (ou clique) nos moradores e nos balcões das lojas para conversar, dar presentes e entregar cartas!'
                  : 'Press Space (or click) on residents and shop counters to talk, give gifts, and deliver letters!'}
              </p>
            </div>
            <div className="bg-[#cf9359]/20 border-2 border-[#6b3e2e] p-2.5">
              <div className="font-bold text-[#3e2226]">🛏️ {isPt ? 'Cama, Armário & Geladeira' : 'Bed, Wardrobe & Fridge'}</div>
              <p className="font-pixel-body text-sm text-[#6b3e2e] mt-1">
                {isPt
                  ? 'Em casa, interaja com a Cama para dormir/salvar, com o Armário para trocar de roupa e com a Geladeira!'
                  : 'At home, interact with the Bed to sleep/save, the Wardrobe to change outfits, and the Fridge!'}
              </p>
            </div>
            <div className="bg-[#cf9359]/20 border-2 border-[#6b3e2e] p-2.5">
              <div className="font-bold text-[#3e2226]">🐮 {isPt ? 'Animais, Árvores, Lago & PCs' : 'Animals, Trees, Lake & PCs'}</div>
              <p className="font-pixel-body text-sm text-[#6b3e2e] mt-1">
                {isPt
                  ? 'Vacas (ordenha), galinhas/ninhos (minigame dos ovos), pets (carinho), lago (pesca), árvores (machado) e PCs (programar)!'
                  : 'Cows (milk), hens/nests (egg minigame), pets (petting), lake (fishing), trees (axe), and PCs (coding)!'}
              </p>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="bg-[#f5eedc] border-2 border-[#6b3e2e] p-2.5">
              <div className="font-bold text-[#3e2226] flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-[#ab6527]" />
                <span>{isPt ? 'Cafeteria & Tecnologia' : 'Café & Tech Center'}</span>
              </div>
              <p className="font-pixel-body text-sm text-[#6b3e2e] mt-1">
                {isPt
                  ? 'Trabalhe com o Will na Cafeteria ou programe códigos de segurança com o Lucas no Centro de Tecnologia!'
                  : 'Work barista shifts with Will at the Café or code security patches with Lucas at the Tech Center!'}
              </p>
            </div>
            <div className="bg-[#f5eedc] border-2 border-[#6b3e2e] p-2.5">
              <div className="font-bold text-[#3e2226]">📬 {isPt ? 'Correios (Jairo)' : 'Post Office (Jairo)'}</div>
              <p className="font-pixel-body text-sm text-[#6b3e2e] mt-1">
                {isPt
                  ? 'Pegue cartas nos Correios e entregue na ordem certa para os moradores (inclusive pelo balcão das lojas!).'
                  : 'Pick up letters at the Post Office and deliver them in order to residents (including at shop counters!).'}
              </p>
            </div>
            <div className="bg-[#f5eedc] border-2 border-[#6b3e2e] p-2.5">
              <div className="font-bold text-[#3e2226]">🐮🐔 {isPt ? 'Fazenda & Mercado' : 'Farm & Market'}</div>
              <p className="font-pixel-body text-sm text-[#6b3e2e] mt-1">
                {isPt
                  ? 'Ordenhe vacas, colha 6 ovos no minigame da cascata e venda tudo no Mercado da Marta!'
                  : 'Milk cows, catch 6 eggs in the wooden cascade minigame, and sell produce at Marta’s Market!'}
              </p>
            </div>
            <div className="bg-[#f5eedc] border-2 border-[#6b3e2e] p-2.5">
              <div className="font-bold text-[#3e2226]">🎣🪵 {isPt ? 'Pesca, Café & Madeira' : 'Fishing, Coffee & Wood'}</div>
              <p className="font-pixel-body text-sm text-[#6b3e2e] mt-1">
                {isPt
                  ? 'Compre vara, foice ou machado no Mercado para pescar no lago, colher café no norte e vender madeira ao Rufus.'
                  : 'Buy a rod, scythe, or axe at the Market to fish at the lake, harvest coffee up north, and sell wood to Rufus.'}
              </p>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-2 text-xs">
            <div className="bg-[#cf9359]/20 border-2 border-[#6b3e2e] p-2.5 flex items-start gap-2">
              <Zap className="w-4 h-4 text-[#ab6527] shrink-0 mt-0.5" />
              <p className="font-pixel-body text-sm text-[#6b3e2e]">
                {isPt
                  ? 'Energia & Horários: Compre comidas no Mercado e coma pela Mochila para recuperar energia. Lojas fecham entre 18h e 19h, e casas às 20h. Durma na cama para passar o dia!'
                  : 'Energy & Schedules: Buy snacks at the Market and eat from your Bag to restore energy. Shops close 6–7 PM, houses at 8 PM. Sleep in bed to advance the day!'}
              </p>
            </div>
            <div className="bg-[#f5eedc] border-2 border-[#6b3e2e] p-2.5 flex items-start gap-2">
              <Heart className="w-4 h-4 text-[#7a333d] shrink-0 mt-0.5" />
              <p className="font-pixel-body text-sm text-[#6b3e2e]">
                {isPt
                  ? 'Amizades & Presentes: Converse todo dia e dê presentes comprados no Mercado. (Moradores casados ou namorando não aceitam flerte.)'
                  : 'Friendships & Gifts: Chat daily and give Market gifts. (Married or taken residents won’t flirt.)'}
              </p>
            </div>
            <div className="bg-[#f5eedc] border-2 border-[#6b3e2e] p-2.5 flex items-start gap-2">
              <Shirt className="w-4 h-4 text-[#2b4570] shrink-0 mt-0.5" />
              <p className="font-pixel-body text-sm text-[#6b3e2e]">
                {isPt
                  ? 'Provador da Alfaiataria: Na Loja de Costura da Gina, experimente roupas no Provador antes de comprar e troque de visual nos armários!'
                  : 'Tailor Fitting Room: At Gina’s Tailor Shop, try outfits on in the Fitting Room before buying and swap styles at wardrobes!'}
              </p>
            </div>
          </div>
        )}

        {/* Step dots + Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t-2 border-[#cf9359]">
          <div className="flex items-center gap-1.5">
            {Array.from({ length: TOTAL_STEPS }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setStep(idx)}
                className={`w-3 h-3 border border-[#3e2226] cursor-pointer transition-colors ${
                  idx === step ? 'bg-[#fae078]' : 'bg-[#cf9359]/40'
                }`}
                aria-label={`Step ${idx + 1}`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {step > 0 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="pixel-btn px-3 py-1.5 text-xs font-bold cursor-pointer flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>{isPt ? 'Anterior' : 'Back'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onDismiss}
                className="px-2.5 py-1.5 text-xs font-bold text-[#6b3e2e] hover:text-[#3e2226] cursor-pointer"
              >
                {isPt ? 'Pular' : 'Skip'}
              </button>
            )}

            {step < TOTAL_STEPS - 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(TOTAL_STEPS - 1, s + 1))}
                className="pixel-btn px-4 py-1.5 text-xs font-bold cursor-pointer bg-[#fae078] flex items-center gap-1"
              >
                <span>{isPt ? 'Próximo' : 'Next'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onDismiss}
                className="pixel-btn px-4 py-1.5 text-xs font-bold cursor-pointer bg-[#92c956]"
              >
                {isPt ? 'Começar a Jogar! →' : 'Start Playing! →'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
