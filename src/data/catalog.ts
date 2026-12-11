import type {
  AvatarAppearance,
  ClothingUnlockItem,
  FloorStyleId,
  FoodItemDefinition,
  FurnitureCategory,
  FurnitureDefinition,
  GiftItemDefinition,
  PlayerSaveState,
  RoomSurfaceDefinition,
  Rotation,
  Season,
  WallStyleId,
  Weather,
} from '../types/game';

export const ROOM_COLS = 14;
export const ROOM_ROWS = 10;
export const TILE_SIZE = 16;
export const WALL_HEIGHT_TILES = 3; // 2.5D top wall depth (cap + wallpaper + baseboard)

export const CATEGORY_LABELS: Record<FurnitureCategory, string> = {
  assentos: 'Assentos',
  mesas: 'Mesas',
  plantas: 'Plantas',
  tapetes: 'Tapetes',
  iluminacao: 'Iluminação',
  eletronicos: 'Eletrônicos',
  pisos_paredes: 'Pisos & Paredes',
};

export const FURNITURE_CATALOG: FurnitureDefinition[] = [
  // Assentos
  {
    id: 'sofa_cozy',
    name: 'Sofá Aconchegante',
    category: 'assentos',
    layer: 'solid',
    width: 2,
    height: 1,
    visualHeightTiles: 1.5,
    price: 320,
    description: 'Sofá macio de 2 lugares com almofadas fofinhas.',
    rotatableDirections: 4,
  },
  {
    id: 'cadeira_madeira',
    name: 'Cadeira de Carvalho',
    category: 'assentos',
    layer: 'solid',
    width: 1,
    height: 1,
    visualHeightTiles: 1.35,
    price: 110,
    description: 'Cadeira artesanal em madeira quente.',
    rotatableDirections: 4,
  },
  {
    id: 'poltrona_puff',
    name: 'Poltrona Pufe',
    category: 'assentos',
    layer: 'solid',
    width: 1,
    height: 1,
    visualHeightTiles: 1.25,
    price: 160,
    description: 'Pufe redondo perfeito para ler um livro.',
    rotatableDirections: 4,
  },
  // Mesas
  {
    id: 'mesa_madeira',
    name: 'Mesa de Jantar',
    category: 'mesas',
    layer: 'solid',
    width: 2,
    height: 1,
    visualHeightTiles: 1.35,
    price: 240,
    description: 'Mesa rústica espaçosa para refeições ou jogos.',
    rotatableDirections: 2,
  },
  {
    id: 'mesinha_centro',
    name: 'Mesa de Centro',
    category: 'mesas',
    layer: 'solid',
    width: 2,
    height: 1,
    visualHeightTiles: 1.1,
    price: 180,
    description: 'Mesinha baixa com caneca de café quentinho.',
    rotatableDirections: 2,
  },
  {
    id: 'estante_livros',
    name: 'Estante de Livros',
    category: 'mesas',
    layer: 'solid',
    width: 2,
    height: 1,
    visualHeightTiles: 2,
    price: 290,
    description: 'Estante cheia de livros coloridos e lembranças.',
    rotatableDirections: 4,
  },
  // Plantas
  {
    id: 'planta_vaso',
    name: 'Monstera no Vaso',
    category: 'plantas',
    layer: 'solid',
    width: 1,
    height: 1,
    visualHeightTiles: 1.6,
    price: 95,
    description: 'Planta tropical vibrante em vaso de terracota.',
    rotatableDirections: 2,
  },
  {
    id: 'cacto_fofo',
    name: 'Cacto Florido',
    category: 'plantas',
    layer: 'solid',
    width: 1,
    height: 1,
    visualHeightTiles: 1.3,
    price: 75,
    description: 'Pequeno cacto com uma flor rosa no topo.',
    rotatableDirections: 2,
  },
  // Tapetes (floor layer - walkable & allows solid furniture on top)
  {
    id: 'tapete_cozy',
    name: 'Tapete Persa Quente',
    category: 'tapetes',
    layer: 'floor',
    width: 3,
    height: 2,
    visualHeightTiles: 2,
    price: 150,
    description: 'Tapete bordado que deixa qualquer sala acolhedora.',
    rotatableDirections: 2,
  },
  {
    id: 'tapete_redondo',
    name: 'Tapete Nuvem Pastel',
    category: 'tapetes',
    layer: 'floor',
    width: 2,
    height: 2,
    visualHeightTiles: 2,
    price: 130,
    description: 'Tapete macio em tons pastel para o cantinho.',
    rotatableDirections: 2,
  },
  // Iluminação
  {
    id: 'abajur_chao',
    name: 'Luminária de Chão',
    category: 'iluminacao',
    layer: 'solid',
    width: 1,
    height: 1,
    visualHeightTiles: 1.9,
    price: 140,
    description: 'Luz amarela suave para noites tranquilas.',
    rotatableDirections: 2,
  },
  {
    id: 'vela_suporte',
    name: 'Candelabro Rústico',
    category: 'iluminacao',
    layer: 'solid',
    width: 1,
    height: 1,
    visualHeightTiles: 1.5,
    price: 120,
    description: 'Velas cintilantes em suporte de ferro.',
    rotatableDirections: 2,
  },
  {
    id: 'lareira_aconchegante',
    name: 'Lareira Aconchegante',
    category: 'iluminacao',
    layer: 'solid',
    width: 2,
    height: 1,
    visualHeightTiles: 2,
    price: 420,
    description: 'Clique nela para ligar/desligar o som de fogo crepitando.',
    rotatableDirections: 4,
  },
  // Eletrônicos
  {
    id: 'tv_retro',
    name: 'TV Retrô Tubo',
    category: 'eletronicos',
    layer: 'solid',
    width: 1,
    height: 1,
    visualHeightTiles: 1.4,
    price: 380,
    description: 'Televisão clássica com anteninha e tela brilhante.',
    rotatableDirections: 4,
  },
  {
    id: 'pc_setup',
    name: 'Escrivaninha Gamer',
    category: 'eletronicos',
    layer: 'solid',
    width: 2,
    height: 1,
    visualHeightTiles: 1.6,
    price: 450,
    description: 'Computador pixelado com monitor luminoso e teclado.',
    rotatableDirections: 4,
  },
  {
    id: 'vitrola_vinil',
    name: 'Vitrola Vintage',
    category: 'eletronicos',
    layer: 'solid',
    width: 1,
    height: 1,
    visualHeightTiles: 1.4,
    price: 220,
    description: 'Toca-discos de madeira para músicas lo-fi.',
    rotatableDirections: 4,
  },
];

export const SURFACE_CATALOG: RoomSurfaceDefinition[] = [
  {
    id: 'floor_madeira_clara',
    kind: 'floor',
    styleId: 'madeira_clara' as FloorStyleId,
    name: 'Madeira Clara',
    price: 0,
    description: 'Tábuas de pinho claras e aconchegantes.',
    primaryColor: '#d9a066',
    secondaryColor: '#b87f47',
  },
  {
    id: 'floor_madeira_escura',
    kind: 'floor',
    styleId: 'madeira_escura' as FloorStyleId,
    name: 'Madeira Escura',
    price: 180,
    description: 'Nogueira nobre de tom profundo e elegante.',
    primaryColor: '#7a4b31',
    secondaryColor: '#54311e',
  },
  {
    id: 'floor_xadrez_retro',
    kind: 'floor',
    styleId: 'xadrez_retro' as FloorStyleId,
    name: 'Xadrez Retrô',
    price: 220,
    description: 'Ladrilho clássico preto e creme estilo lanchonete.',
    primaryColor: '#efe6d5',
    secondaryColor: '#3a3347',
  },
  {
    id: 'floor_marmore',
    kind: 'floor',
    styleId: 'marmore' as FloorStyleId,
    name: 'Mármore Claro',
    price: 300,
    description: 'Piso polido com veios suaves e brilho sutil.',
    primaryColor: '#e8edf2',
    secondaryColor: '#c2ccd6',
  },
  {
    id: 'wall_creme',
    kind: 'wall',
    styleId: 'creme' as WallStyleId,
    name: 'Papel Creme',
    price: 0,
    description: 'Parede clássica em tom baunilha suave.',
    primaryColor: '#f3e5c8',
    secondaryColor: '#d8c29d',
  },
  {
    id: 'wall_azul_pastel',
    kind: 'wall',
    styleId: 'azul_pastel' as WallStyleId,
    name: 'Azul Céu Pastel',
    price: 150,
    description: 'Papel de parede listrado em azul sereno.',
    primaryColor: '#b8d8eb',
    secondaryColor: '#91bbd6',
  },
  {
    id: 'wall_verde_salvia',
    kind: 'wall',
    styleId: 'verde_salvia' as WallStyleId,
    name: 'Verde Sálvia',
    price: 160,
    description: 'Tom botânico relaxante que combina com plantas.',
    primaryColor: '#b7d1b0',
    secondaryColor: '#8fb388',
  },
  {
    id: 'wall_tijolinho',
    kind: 'wall',
    styleId: 'tijolinho' as WallStyleId,
    name: 'Tijolinho Quente',
    price: 240,
    description: 'Tijolos aparentes estilo loft aconchegante.',
    primaryColor: '#b85d43',
    secondaryColor: '#8f412c',
  },
];

export const FURNITURE_BY_ID: Record<string, FurnitureDefinition> = Object.fromEntries(
  FURNITURE_CATALOG.map((item) => [item.id, item])
);

export function getRotatedSize(
  item: FurnitureDefinition,
  rotation: Rotation
): { width: number; height: number } {
  if (rotation % 2 === 1) {
    return { width: item.height, height: item.width };
  }
  return { width: item.width, height: item.height };
}

export function normalizeRotation(item: FurnitureDefinition, rotation: Rotation): Rotation {
  if (item.rotatableDirections === 2) {
    return (rotation % 2) as Rotation;
  }
  return rotation;
}

export const SKIN_PALETTE = [
  '#fde0c8',
  '#f4c29f',
  '#d99b72',
  '#a66a46',
  '#6e4129',
];

export const HAIR_PALETTE = [
  '#2b1d1a',
  '#6b3e26',
  '#f5d142',
  '#d49b3b',
  '#c94a38',
  '#4e6eb8',
  '#9c5bb5',
  '#e6e2dc',
];

export const OUTFIT_PALETTE = [
  '#d95763',
  '#4f8fba',
  '#5aa869',
  '#e09f3e',
  '#8c5eb5',
  '#3f3f52',
  '#e67e51',
  '#f472b6',
];

export const PANTS_PALETTE = [
  '#334e73',
  '#2c2c38',
  '#6b4c35',
  '#d95763',
  '#4f8fba',
  '#5aa869',
  '#e09f3e',
  '#8c5eb5',
  '#3f3f52',
  '#e67e51',
  '#f472b6',
];

export const DEFAULT_AVATAR: AvatarAppearance = {
  name: 'Aldeão',
  gender: 'male',
  skinColor: '#f4c29f',
  hairStyle: 'curto',
  hairColor: '#6b3e26',
  hat: 'none',
  hatColor: '#d95763',
  glasses: 'none',
  shirtColor: '#4f8fba',
  coat: 'none',
  coatColor: '#7a4b31',
  bottomStyle: 'pants',
  pantsColor: '#334e73',
  shoesColor: '#2a2033',
};

export const FOOD_CATALOG: FoodItemDefinition[] = [
  {
    id: 'maca_fresca',
    name: 'Maçã Fresca',
    hungerRestore: 20,
    healthRestore: 5,
    price: 25,
    description: 'Fruta crocante para um lanche rápido.',
    emoji: '🍎',
  },
  {
    id: 'pao_caseiro',
    name: 'Pão Caseiro',
    hungerRestore: 35,
    healthRestore: 10,
    price: 45,
    description: 'Assado de manhã no mercado da vila.',
    emoji: '🍞',
  },
  {
    id: 'sanduiche',
    name: 'Sanduíche Natural',
    hungerRestore: 55,
    healthRestore: 20,
    price: 75,
    description: 'Refeição completa para aguentar o trabalho.',
    emoji: '🥪',
  },
  {
    id: 'cafe_expresso',
    name: 'Café Expresso',
    hungerRestore: 15,
    healthRestore: 25,
    price: 40,
    description: 'Energia pura feita com grãos locais.',
    emoji: '☕',
  },
];

export const CLOTHING_CATALOG: ClothingUnlockItem[] = [
  {
    id: 'hat_bone',
    name: 'Boné Casual',
    slot: 'hat',
    styleId: 'bone',
    price: 90,
    description: 'Boné estiloso para passeios na praça.',
  },
  {
    id: 'hat_gorro',
    name: 'Gorro de Lã',
    slot: 'hat',
    styleId: 'gorro',
    price: 110,
    description: 'Mantém a cabeça quentinha nos dias frios.',
  },
  {
    id: 'glasses_redondo',
    name: 'Óculos Redondo',
    slot: 'glasses',
    styleId: 'redondo',
    price: 120,
    description: 'Armação clássica estilo indie.',
  },
  {
    id: 'glasses_quadrado',
    name: 'Óculos Escuro',
    slot: 'glasses',
    styleId: 'quadrado',
    price: 140,
    description: 'Perfeito para dias ensolarados.',
  },
  {
    id: 'coat_jaqueta',
    name: 'Jaqueta Jeans',
    slot: 'coat',
    styleId: 'jaqueta',
    price: 180,
    description: 'Camada extra estilosa por cima da camiseta.',
  },
  {
    id: 'coat_sobretudo',
    name: 'Sobretudo Cozy',
    slot: 'coat',
    styleId: 'sobretudo',
    price: 250,
    description: 'Casaco longo elegante para o outono e inverno.',
  },
];

export const GIFT_CATALOG: GiftItemDefinition[] = [
  {
    id: 'presente_flor',
    name: 'Buquê de Flores',
    price: 60,
    friendshipGain: 15,
    romanceGain: 12,
    description: 'Um clássico que alegra qualquer morador.',
    emoji: '💐',
  },
  {
    id: 'presente_chocolate',
    name: 'Caixa de Chocolate',
    price: 95,
    friendshipGain: 18,
    romanceGain: 20,
    description: 'Doce artesanal perfeito para romance ou amizade.',
    emoji: '🍫',
  },
  {
    id: 'presente_bola',
    name: 'Bola de Futebol',
    price: 110,
    friendshipGain: 25,
    romanceGain: 5,
    description: 'Ótimo presente de amizade para quem curte esportes.',
    emoji: '⚽',
  },
];

export const SEASONS: Season[] = ['Primavera', 'Verão', 'Outono', 'Inverno'];

export function rollRandomSeason(current?: Season): Season {
  const pool = current ? SEASONS.filter((s) => s !== current) : SEASONS;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function rollWeatherForSeason(season: Season): Weather {
  const r = Math.random();
  if (season === 'Verão') {
    if (r < 0.6) return 'Ensolarado';
    if (r < 0.8) return 'Nublado';
    return 'Chuvoso';
  }
  if (season === 'Inverno') {
    if (r < 0.25) return 'Ensolarado';
    if (r < 0.6) return 'Nublado';
    return 'Chuvoso';
  }
  // Primavera / Outono
  if (r < 0.45) return 'Ensolarado';
  if (r < 0.72) return 'Nublado';
  return 'Chuvoso';
}

export const DEFAULT_SAVE_STATE: PlayerSaveState = {
  version: 2,
  coins: 200,
  health: 100,
  hunger: 85,
  day: 1,
  timeMinutes: 480, // 08:00
  season: 'Primavera',
  weather: 'Ensolarado',
  reputation: 0,
  isCafeteriaEmployee: false,
  isOfficeEmployee: false,
  officeDaysWorked: 0,
  officeLastWorkedDay: 0,
  hasScythe: false,
  hasFishingRod: false,
  hasAxe: false,
  townHallChallengeAccepted: false,
  acceptedQuests: [],
  coffeeBeans: 0,
  fishToSell: 0,
  fishToSellValue: 0,
  eggsCount: 0,
  milkCount: 0,
  fridgeFood: 0,
  fireplaceOn: true,
  unlockedClothes: [],
  inventory: {},
  foodInventory: {},
  giftsInventory: {},
  unlockedFloors: ['madeira_clara'],
  unlockedWalls: ['creme'],
  activeFloor: 'madeira_clara',
  activeWall: 'creme',
  placedFurniture: [],
  avatar: DEFAULT_AVATAR,
  npcRelations: {
    bento: { friendship: 0, romance: 0, giftedToday: false },
    clara: { friendship: 0, romance: 0, giftedToday: false },
    marina: { friendship: 0, romance: 0, giftedToday: false },
    lucas: { friendship: 0, romance: 0, giftedToday: false },
    maya: { friendship: 0, romance: 0, giftedToday: false },
    leo: { friendship: 0, romance: 0, giftedToday: false },
    sofia: { friendship: 0, romance: 0, giftedToday: false },
    gina: { friendship: 0, romance: 0, giftedToday: false },
    sara: { friendship: 0, romance: 0, giftedToday: false },
    claud: { friendship: 0, romance: 0, giftedToday: false },
    kai: { friendship: 0, romance: 0, giftedToday: false },
    jean: { friendship: 0, romance: 0, giftedToday: false },
    rufus: { friendship: 0, romance: 0, giftedToday: false },
    matt: { friendship: 0, romance: 0, giftedToday: false },
    well: { friendship: 0, romance: 0, giftedToday: false },
    claudir: { friendship: 0, romance: 0, giftedToday: false },
    cleci: { friendship: 0, romance: 0, giftedToday: false },
    arthur: { friendship: 0, romance: 0, giftedToday: false },
    roberta: { friendship: 0, romance: 0, giftedToday: false },
  },
  currentQuestIndex: 0,
  completedQuests: [],
  tutorialDismissed: false,
};
