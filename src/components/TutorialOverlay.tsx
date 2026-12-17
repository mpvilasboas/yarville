import { useEffect, useState } from 'react';
import {
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Compass,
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
  onDismiss: () => void;
}

export function TutorialOverlay({ lang, onDismiss }: TutorialOverlayProps) {
  const isPt = lang === 'pt-BR';
  const [step, setStep] = useState(0);
  const TOTAL_STEPS = 5;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onDismiss();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setStep((s) => Math.min(TOTAL_STEPS - 1, s + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setStep((s) => Math.max(0, s - 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (step >= TOTAL_STEPS - 1) onDismiss();
        else setStep((s) => s + 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onDismiss, step]);

  const titles = isPt
    ? [
        '1. Bem-vindo a Yarville!',
        '2. Controles & Mapa',
        '3. O que Fazer na Cidade',
        '4. Energia, Horários & Sono',
        '5. Amizades, Roupas & Dicas',
      ]
    : [
        '1. Welcome to Yarville!',
        '2. Controls & Map',
        '3. What to Do in Town',
        '4. Energy, Schedules & Sleep',
        '5. Friends, Outfits & Tips',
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

        {/* Step Content */}
        {step === 0 && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3 bg-[#cf9359]/25 border-2 border-[#6b3e2e] p-3">
              <div className="pixel-slot p-1 shrink-0 bg-[#f5eedc]">
                <PortraitCanvas npcId="matt" size={56} />
              </div>
              <p className="font-pixel-body text-sm sm:text-base text-[#3e2226] leading-snug">
                {isPt
                  ? '"Olá! Eu sou o Prefeito Matt. Yarville precisa da sua ajuda para crescer — conheça os moradores, cumpra as missões e conquiste a cidade!"'
                  : '"Hello! I am Mayor Matt. Yarville needs your help to grow — meet the townsfolk, complete missions, and win over the city!"'}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="bg-[#f5eedc] border-2 border-[#6b3e2e] p-2.5">
                <div className="font-bold text-[#3e2226] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#7a333d]" />
                  <span>{isPt ? 'Primeiro Passo' : 'First Step'}</span>
                </div>
                <p className="font-pixel-body text-sm text-[#6b3e2e] mt-1">
                  {isPt
                    ? 'Atenda a porta do apartamento e depois visite a Fazenda do Prefeito Matt (no norte) para aceitar as missões do Capítulo 1!'
                    : "Answer your apartment door, then visit Mayor Matt's Farm (up north) to accept Chapter 1 missions!"}
                </p>
              </div>
              <div className="bg-[#f5eedc] border-2 border-[#6b3e2e] p-2.5">
                <div className="font-bold text-[#3e2226] flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-[#2b4570]" />
                  <span>{isPt ? 'Lista de Missões (📜)' : 'Mission List (📜)'}</span>
                </div>
                <p className="font-pixel-body text-sm text-[#6b3e2e] mt-1">
                  {isPt
                    ? 'Acompanhe tudo o que falta fazer no painel de tarefas à esquerda da tela.'
                    : 'Track everything you need to do in the task list on the left side of your screen.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div className="bg-[#cf9359]/20 border-2 border-[#6b3e2e] p-3">
              <div className="font-bold text-[#3e2226] mb-1">
                🎮 {isPt ? 'Andar & Entrar' : 'Walk & Enter'}
              </div>
              <p className="font-pixel-body text-sm text-[#6b3e2e]">
                {isPt
                  ? 'Use WASD / Setas no PC (ou o Joystick no celular). Caminhe até qualquer porta para entrar ou sair automaticamente.'
                  : 'Use WASD / Arrows on PC (or Joystick on mobile). Walk into any door to enter or exit automatically.'}
              </p>
            </div>
            <div className="bg-[#cf9359]/20 border-2 border-[#6b3e2e] p-3">
              <div className="font-bold text-[#3e2226] mb-1">
                ✋ {isPt ? 'Interagir (Espaço / Ação)' : 'Interact (Space / Action)'}
              </div>
              <p className="font-pixel-body text-sm text-[#6b3e2e]">
                {isPt
                  ? 'Aperte Espaço (ou o botão AÇÃO no celular) perto de NPCs, balcões, camas, animais e livros. Você também pode clicar neles!'
                  : 'Press Space (or the ACTION button on mobile) near NPCs, counters, beds, animals, and books. You can also click them!'}
              </p>
            </div>
            <div className="bg-[#cf9359]/20 border-2 border-[#6b3e2e] p-3">
              <div className="font-bold text-[#3e2226] mb-1">
                🗺️ {isPt ? 'Mapa da Cidade (M)' : 'City Map (M)'}
              </div>
              <p className="font-pixel-body text-sm text-[#6b3e2e]">
                {isPt
                  ? 'Aperte M (ou toque no ícone do Mapa no topo) para localizar fazendas, lojas, casas e pontos de trabalho.'
                  : 'Press M (or tap the Map icon at the top) to find farms, shops, houses, and workplaces.'}
              </p>
            </div>
            <div className="bg-[#cf9359]/20 border-2 border-[#6b3e2e] p-3">
              <div className="font-bold text-[#3e2226] mb-1">
                🎒 {isPt ? 'Mochila & Atalhos (I / 1-3)' : 'Bag & Hotbar (I / 1-3)'}
              </div>
              <p className="font-pixel-body text-sm text-[#6b3e2e]">
                {isPt
                  ? 'Abra sua Mochila para equipar ferramentas, comer alimentos e ver seus presentes.'
                  : 'Open your Bag to equip tools, eat food, and check your gifts.'}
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
                  ? 'Pegue cartas nos Correios e entregue na ordem para os moradores (inclusive direto pelo balcão dos lojistas!).'
                  : 'Pick up letters at the Post Office and deliver them in order to residents (including right at shop counters!).'}
              </p>
            </div>
            <div className="bg-[#f5eedc] border-2 border-[#6b3e2e] p-2.5">
              <div className="font-bold text-[#3e2226]">🐮🐔 {isPt ? 'Fazenda & Minigames' : 'Farm & Minigames'}</div>
              <p className="font-pixel-body text-sm text-[#6b3e2e] mt-1">
                {isPt
                  ? 'Ordenhe vacas no estábulo, pegue ovos no minigame do galinheiro e venda tudo no Mercado da Marta!'
                  : 'Milk cows in the barn, catch eggs in the coop minigame, and sell produce at Marta’s Market!'}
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
          <div className="flex flex-col gap-2.5 text-xs">
            <div className="bg-[#cf9359]/20 border-2 border-[#6b3e2e] p-3 flex items-start gap-2.5">
              <Zap className="w-5 h-5 text-[#ab6527] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-[#3e2226]">
                  {isPt ? 'Cuide da sua Energia!' : 'Watch Your Energy!'}
                </div>
                <p className="font-pixel-body text-sm text-[#6b3e2e] mt-0.5">
                  {isPt
                    ? 'Trabalhar, entregar cartas e explorar consome energia. Compre comidas no Mercado e coma pela Mochila, ou vá dormir em casa para recuperar!'
                    : 'Working, delivering mail, and exploring use energy. Buy snacks at the Market and eat them from your Bag, or sleep at home to recover!'}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="bg-[#f5eedc] border-2 border-[#6b3e2e] p-2.5">
                <div className="font-bold text-[#3e2226]">🕒 {isPt ? 'Horários das Lojas' : 'Shop Schedules'}</div>
                <p className="font-pixel-body text-sm text-[#6b3e2e] mt-1">
                  {isPt
                    ? 'Lojas fecham à noite (18h–19h) e casas após as 20h. Se passar das 02:00 da madrugada, você desmaia e acorda no dia seguinte!'
                    : 'Shops close in the evening (6–7 PM) and houses after 8 PM. Staying past 2:00 AM makes you pass out until morning!'}
                </p>
              </div>
              <div className="bg-[#f5eedc] border-2 border-[#6b3e2e] p-2.5">
                <div className="font-bold text-[#3e2226]">🛏️ {isPt ? 'Dormir & Salvar' : 'Sleep & Save'}</div>
                <p className="font-pixel-body text-sm text-[#6b3e2e] mt-1">
                  {isPt
                    ? 'Interaja com a cama no seu apartamento para dormir. Cada novo dia renova vacas, ovos, conversas e o clima!'
                    : 'Interact with your apartment bed to sleep. Each new day refreshes cows, eggs, daily chats, and weather!'}
                </p>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="flex flex-col gap-2.5 text-xs">
            <div className="bg-[#f5eedc] border-2 border-[#6b3e2e] p-3 flex items-start gap-2.5">
              <Heart className="w-5 h-5 text-[#7a333d] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-[#3e2226]">
                  {isPt ? 'Amizades & Presentes' : 'Friendships & Gifts'}
                </div>
                <p className="font-pixel-body text-sm text-[#6b3e2e] mt-0.5">
                  {isPt
                    ? 'Converse com os moradores e dê presentes comprados no Mercado para ganhar amizade e reputação! (Moradores casados ou namorando não aceitam flerte.)'
                    : 'Chat with residents and give gifts from the Market to build friendship and reputation! (Married or taken residents won’t flirt.)'}
                </p>
              </div>
            </div>
            <div className="bg-[#f5eedc] border-2 border-[#6b3e2e] p-3 flex items-start gap-2.5">
              <Shirt className="w-5 h-5 text-[#2b4570] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-[#3e2226]">
                  {isPt ? 'Provador da Alfaiataria & Armários' : 'Tailor Fitting Room & Wardrobes'}
                </div>
                <p className="font-pixel-body text-sm text-[#6b3e2e] mt-0.5">
                  {isPt
                    ? 'Na Loja de Costura da Gina, use o Provador para testar chapéus, óculos e casacos no seu personagem antes de comprar! Depois troque de roupa nos armários das casas.'
                    : 'At Gina’s Tailor Shop, use the Fitting Room to preview hats, glasses, and coats before buying! Change outfits anytime at wardrobes inside houses.'}
                </p>
              </div>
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
