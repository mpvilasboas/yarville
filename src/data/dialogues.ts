import type { NpcId } from '../types/game';

export interface DialogueBeat {
  id: string;
  speakerId: NpcId;
  speakerName: string;
  speakerTitle: string;
  portraitId?: string;
  text: string;
  choices?: Array<{ label: string; replyText: string }>;
}

export interface TriviaQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  rewardCoins: number;
}

/**
 * Modular Opening Cutscene Script
 * Supports `{playerName}` variable interpolation and interactive choices.
 */
export const INTRO_MAYOR_CUTSCENE: DialogueBeat[] = [
  {
    id: 'intro_1',
    speakerId: 'matt',
    speakerName: 'Mayor Matt',
    speakerTitle: 'Mayor of Yarville',
    portraitId: 'portrait_mayor_matt_bearded',
    text: 'Saudações, {playerName}. Eu e minha excelentíssima esposa estamos perto de nos aposentar da vida política, e queremos lhe fazer um convite!',
  },
  {
    id: 'intro_2',
    speakerId: 'matt',
    speakerName: 'Mayor Matt',
    speakerTitle: 'Mayor of Yarville',
    portraitId: 'portrait_mayor_matt_bearded',
    text: 'Gostaríamos que você fosse meu sucessor no comando da cidade. Pois queremos aproveitar nosso tempo na nossa fazenda.',
  },
  {
    id: 'intro_3',
    speakerId: 'well',
    speakerName: 'First Lady Well',
    speakerTitle: 'First Lady of Yarville',
    portraitId: 'portrait_first_lady_well',
    text: 'Onde vou poder pintar, bordar quadros, e cuidar da minha horta! Nossa vida dos sonhos!',
  },
  {
    id: 'intro_4',
    speakerId: 'matt',
    speakerName: 'Mayor Matt',
    speakerTitle: 'Mayor of Yarville',
    portraitId: 'portrait_mayor_matt_bearded',
    text: 'Só que para você me suceder, você precisa conhecer bem a cidade, as empresas, os trabalhos e também os moradores. Você estará encarregado de uma série de atividades que vão te fazer virar um verdadeiro cidadão de Yarville. E quando as eleições chegarem, tenho certeza de que vão votar em você para prefeito!',
  },
  {
    id: 'intro_5',
    speakerId: 'well',
    speakerName: 'First Lady Well',
    speakerTitle: 'First Lady of Yarville',
    portraitId: 'portrait_first_lady_well',
    text: 'E aí, você aceita esse desafio?',
    choices: [
      {
        label: 'Sim',
        replyText: 'Excelente! Yarville está em ótimas mãos com você, {playerName}. Boa sorte no Capítulo 1!',
      },
      {
        label: 'Sim',
        replyText: 'Maravilha! Sabíamos que podíamos contar com você, {playerName}. Bem-vindo ao Capítulo 1!',
      },
    ],
  },
];

export const TOURIST_TRIVIA_QUESTIONS: TriviaQuestion[] = [
  {
    id: 'trivia_founder',
    question: 'What is the name of the lake in Yarville East Park?',
    options: ['Mirror Lake', 'Emerald Pond', 'Maple Basin'],
    correctIndex: 0,
    rewardCoins: 45,
  },
  {
    id: 'trivia_library',
    question: 'Which civic building preserves Yarville’s earliest town charters?',
    options: ['Town Library', 'City Market', 'Coffee Shop'],
    correctIndex: 0,
    rewardCoins: 45,
  },
  {
    id: 'trivia_mayor',
    question: 'Where are Mayor Matt and First Lady Well retiring to?',
    options: ['A quiet outskirts farm', 'A coastal lighthouse', 'The big city'],
    correctIndex: 0,
    rewardCoins: 45,
  },
];
