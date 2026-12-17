import type {
  AvatarAppearance,
  EmoteType,
  FloorStyleId,
  GameLocation,
  NpcContextMenuState,
  NpcId,
  PlacedFurniture,
  Rotation,
  Season,
  WallStyleId,
  Weather,
} from '../types/game';

type Listener<T = unknown> = (payload: T) => void;

class SimpleEventEmitter {
  private listeners = new Map<string, Set<Listener>>();

  on<T = unknown>(event: string, fn: Listener<T>): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(fn as Listener);
  }

  off<T = unknown>(event: string, fn: Listener<T>): void {
    this.listeners.get(event)?.delete(fn as Listener);
  }

  emit<T = unknown>(event: string, payload?: T): void {
    this.listeners.get(event)?.forEach((fn) => fn(payload));
  }
}

export const EventBus = new SimpleEventEmitter();

export const GameEvents = {
  // React -> 3D Engine
  TOGGLE_DECO_MODE: 'toggle-deco-mode',
  SET_DECO_MODE: 'set-deco-mode',
  SELECT_INVENTORY_ITEM: 'select-inventory-item',
  CANCEL_SELECTION: 'cancel-selection',
  ROTATE_ACTIVE_ITEM: 'rotate-active-item',
  DELETE_SELECTED_OR_HOVERED: 'delete-selected-or-hovered',
  UPDATE_AVATAR: 'update-avatar',
  UPDATE_ROOM_SURFACE: 'update-room-surface',
  TRIGGER_EMOTE: 'trigger-emote',
  SET_INPUT_FOCUSED: 'set-input-focused',
  CHANGE_LOCATION: 'change-location',
  NPC_ACTION: 'npc-action',
  SYNC_WORLD_STATE: 'sync-world-state',
  SHOW_SPEECH_BUBBLE: 'show-speech-bubble',
  VIRTUAL_MOVE: 'virtual-move',
  VIRTUAL_INTERACT: 'virtual-interact',

  // 3D Engine -> React
  SCENE_READY: 'scene-ready',
  DECO_MODE_CHANGED: 'deco-mode-changed',
  SELECTION_CHANGED: 'selection-changed',
  FURNITURE_PLACED: 'furniture-placed',
  FURNITURE_MOVED: 'furniture-moved',
  FURNITURE_REMOVED: 'furniture-removed',
  LOCATION_CHANGED: 'location-changed',
  OPEN_NPC_MENU: 'open-npc-menu',
  OPEN_NPC_DIALOGUE: 'open-npc-dialogue',
  OPEN_PET_DIALOGUE: 'open-pet-dialogue',
  HARVEST_COFFEE: 'harvest-coffee',
  SLEEP_IN_BED: 'sleep-in-bed',
  OPEN_FRIDGE: 'open-fridge',
  TOGGLE_FIREPLACE: 'toggle-fireplace',
  OPEN_SUPERMARKET: 'open-supermarket',
  EQUIP_SCYTHE: 'equip-scythe',
  START_SHIFT: 'start-shift',
  OPEN_CAFE_MENU: 'open-cafe-menu',
  OPEN_AVATAR_CUSTOMIZER: 'open-avatar-customizer',
  CHILL_AT_CAFE_TABLE: 'chill-at-cafe-table',
  CLEAN_CAFE_TABLE: 'clean-cafe-table',
  SWIM_IN_POOL: 'swim-in-pool',
  SELECT_HOTBAR_ITEM: 'select-hotbar-item',
  TRIGGER_INTRO_DOOR: 'trigger-intro-door',
  INTRO_DOOR_OPENED: 'intro-door-opened',
  PLAY_INTRO_EXIT: 'play-intro-exit',
  COLLECT_LORE: 'collect-lore',
  OPEN_FISHING: 'open-fishing',
  OPEN_TRIVIA: 'open-trivia',
  COMPLETE_CHAPTER_TASK: 'complete-chapter-task',
  START_POSTAL_MISSION: 'start-postal-mission',
  HARVEST_RURAL_COFFEE: 'harvest-rural-coffee',
  CHOP_TREE: 'chop-tree',
  COLLECT_EGG: 'collect-egg',
  EGG_HARVESTED: 'egg-harvested',
  MILK_COW: 'milk-cow',
  OPEN_TAILOR_SHOP: 'open-tailor-shop',
  OPEN_CONSTRUCTION_SHOP: 'open-construction-shop',
  OPEN_LORE_BOOK: 'open-lore-book',
  INTERACTION_PROMPT: 'interaction-prompt',
  SHOW_TOAST: 'show-toast',
} as const;

export interface FurniturePlacedPayload {
  placed: PlacedFurniture;
  fromInventory: boolean;
}

export interface FurnitureMovedPayload {
  instanceId: string;
  gridX: number;
  gridY: number;
  rotation: Rotation;
}

export interface RoomSurfacePayload {
  floor: FloorStyleId;
  wall: WallStyleId;
}

export interface AvatarUpdatePayload {
  avatar: AvatarAppearance;
}

export interface EmotePayload {
  emote: EmoteType;
}

export interface NpcActionPayload {
  npcId: NpcId;
  action: 'talk' | 'wave' | 'work' | 'gift' | 'flirt' | 'compliment';
}

export type OpenNpcMenuPayload = NpcContextMenuState;

export interface OpenNpcDialoguePayload {
  npcId: NpcId;
}

export interface SyncWorldStatePayload {
  isCafeteriaEmployee: boolean;
  hasScythe: boolean;
  hasFishingRod?: boolean;
  hasAxe?: boolean;
  bikeOwned?: boolean;
  introCompleted?: boolean;
  townHallChallengeAccepted?: boolean;
  coffeeQuestActive?: boolean;
  cafeCleanTaskActive?: boolean;
  lang?: 'en' | 'pt-BR';
  day?: number;
  timeMinutes: number;
  weather: Weather;
  season: Season;
  fireplaceOn: boolean;
}

export interface StartShiftPayload {
  job: 'cafeteria' | 'store' | 'office';
}

export interface SpeechBubblePayload {
  target: 'player' | NpcId;
  text: string;
  durationMs?: number;
}

export type LocationPayload = GameLocation;
