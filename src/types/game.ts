export type Direction = 'down' | 'up' | 'left' | 'right';
export type Rotation = 0 | 1 | 2 | 3;

export type Season = 'Primavera' | 'Verão' | 'Outono' | 'Inverno';
export type Weather = 'Ensolarado' | 'Nublado' | 'Chuvoso';

export type FurnitureCategory =
  | 'assentos'
  | 'mesas'
  | 'plantas'
  | 'tapetes'
  | 'iluminacao'
  | 'eletronicos'
  | 'pisos_paredes';

export type FurnitureLayer = 'floor' | 'solid';

export type FloorStyleId =
  | 'madeira_clara'
  | 'madeira_escura'
  | 'xadrez_retro'
  | 'marmore';

export type WallStyleId =
  | 'creme'
  | 'azul_pastel'
  | 'verde_salvia'
  | 'tijolinho';

export interface FurnitureDefinition {
  id: string;
  name: string;
  category: Exclude<FurnitureCategory, 'pisos_paredes'>;
  layer: FurnitureLayer;
  width: number;
  height: number;
  visualHeightTiles?: number;
  price: number;
  description: string;
  rotatableDirections: 2 | 4;
}

export interface RoomSurfaceDefinition {
  id: string;
  kind: 'floor' | 'wall';
  styleId: FloorStyleId | WallStyleId;
  name: string;
  price: number;
  description: string;
  primaryColor: string;
  secondaryColor: string;
}

export interface PlacedFurniture {
  instanceId: string;
  itemId: string;
  gridX: number;
  gridY: number;
  rotation: Rotation;
}

export type HairStyleId = 'curto' | 'franja' | 'longo' | 'moicano' | 'coque';
export type BeardStyleId = 'none' | 'stubble' | 'full' | 'goatee';
export type BottomStyleId = 'pants' | 'skirt';
export type PlayerGender = 'male' | 'female';
export type HatStyleId = 'none' | 'bone' | 'gorro' | 'natal';
export type GlassesStyleId = 'none' | 'redondo' | 'quadrado';
export type CoatStyleId = 'none' | 'jaqueta' | 'sobretudo';

export interface AvatarAppearance {
  name: string;
  gender?: PlayerGender;
  skinColor: string;
  hairStyle: HairStyleId;
  hairColor: string;
  beardStyle?: BeardStyleId;
  hat: HatStyleId;
  hatColor: string;
  glasses: GlassesStyleId;
  shirtColor: string;
  coat: CoatStyleId;
  coatColor: string;
  bottomStyle?: BottomStyleId;
  pantsColor: string;
  shoesColor: string;
}

export interface ClothingUnlockItem {
  id: string;
  name: string;
  slot: 'hat' | 'glasses' | 'coat';
  styleId: string;
  price: number;
  description: string;
}

export interface FoodItemDefinition {
  id: string;
  name: string;
  hungerRestore: number;
  healthRestore: number;
  price: number;
  description: string;
  emoji: string;
}

export interface GiftItemDefinition {
  id: string;
  name: string;
  price: number;
  friendshipGain: number;
  romanceGain: number;
  description: string;
  emoji: string;
}

export type EmoteType = 'heart' | 'music' | 'coffee' | 'wave';
export type GameLocation =
  | 'room'
  | 'town'
  | 'cafeteria'
  | 'supermarket'
  | 'office'
  | 'post_office'
  | 'library'
  | 'tailor_shop'
  | 'construction_shop'
  | 'farmhouse'
  | 'chicken_coop'
  | 'cow_barn'
  | 'family_house'
  | 'mechanic_shop'
  | 'art_atelier'
  | 'town_hall_1'
  | 'town_hall_2'
  | 'npc_house_bento'
  | 'npc_house_marina'
  | 'npc_house_clara'
  | 'npc_house_lucas'
  | 'npc_house_maya'
  | 'npc_house_leo'
  | 'npc_house_sofia'
  | 'npc_house_gina';

export type NpcId =
  | 'bento'
  | 'clara'
  | 'marina'
  | 'lucas'
  | 'maya'
  | 'leo'
  | 'sofia'
  | 'gina'
  | 'sara'
  | 'claud'
  | 'kai'
  | 'jean'
  | 'rufus'
  | 'matt'
  | 'well'
  | 'claudir'
  | 'cleci'
  | 'arthur'
  | 'roberta';

export interface NpcDefinition {
  id: NpcId;
  name: string;
  role: string;
  romanceable: boolean;
  avatar: AvatarAppearance;
  homeX: number;
  homeZ: number;
  dayX: number;
  dayZ: number;
}

export interface NpcRelation {
  friendship: number; // 0..100
  romance: number; // 0..100
  giftedToday: boolean;
  talkedToday?: boolean;
}

export interface QuestDefinition {
  id: string;
  title: string;
  description: string;
  objectiveText: string;
  npcId: NpcId;
  rewardCoins: number;
  rewardReputation: number;
  minFriendship?: number;
}

export interface NpcContextMenuState {
  npcId: NpcId;
  npcName: string;
  npcRole: string;
  screenX: number;
  screenY: number;
}

export interface DialogueState {
  npcId: NpcId;
  petId?: 'capitu' | 'megan' | 'serrano' | 'illa_maria' | 'emma';
  npcName: string;
  npcRole: string;
  text: string;
  relation: NpcRelation;
  romanceable: boolean;
  questOffer?: QuestDefinition;
  canCompleteQuest?: boolean;
  canGetHired?: boolean;
  canGetHiredOffice?: boolean;
  canAcceptMayorChallenge?: boolean;
  canSellWood?: boolean;
  woodCount?: number;
  canDeliverEggs?: boolean;
  eggsCount?: number;
  canDeliverCoffee?: boolean;
  canStartMailQuest?: boolean;
  canDeliverMail?: boolean;
}

export interface PlayerSaveState {
  version: number;
  coins: number;
  health: number;
  hunger: number;
  day: number;
  timeMinutes: number;
  season: Season;
  weather: Weather;
  reputation: number;
  isCafeteriaEmployee: boolean;
  isOfficeEmployee?: boolean;
  officeDaysWorked?: number;
  officeLastWorkedDay?: number;
  hasScythe: boolean;
  hasFishingRod?: boolean;
  hasAxe?: boolean;
  coffeeBeans: number;
  bikeOwned?: boolean;
  bedUpgraded?: boolean;
  shiftsCompleted?: number;
  lastLocation?: GameLocation;
  introCompleted?: boolean;
  townHallChallengeAccepted?: boolean;
  currentChapter?: number;
  acceptedQuests?: string[];
  chapterTasksDone?: string[];
  collectedLoreIds?: string[];
  fishCaught?: number;
  fishToSell?: number;
  fishToSellValue?: number;
  woodCount?: number;
  eggsCount?: number;
  milkCount?: number;
  eggStreakDays?: number;
  eggLastDay?: number;
  milkStreakDays?: number;
  milkLastDay?: number;
  friendshipInteractions?: number;
  mailDelivered?: number;
  mailQueue?: NpcId[];
  mailDeliveredCount?: number;
  coffeeQuestActive?: boolean;
  cafeCleanTaskActive?: boolean;
  triviaAnswered?: number;
  fridgeFood: number;
  fireplaceOn: boolean;
  unlockedClothes: string[];
  inventory: Record<string, number>;
  foodInventory: Record<string, number>;
  giftsInventory: Record<string, number>;
  unlockedFloors: FloorStyleId[];
  unlockedWalls: WallStyleId[];
  activeFloor: FloorStyleId;
  activeWall: WallStyleId;
  placedFurniture: PlacedFurniture[];
  avatar: AvatarAppearance;
  npcRelations: Record<NpcId, NpcRelation>;
  currentQuestIndex: number;
  completedQuests: string[];
  xmasGiftedNpcs?: NpcId[];
  tutorialDismissed: boolean;
}
