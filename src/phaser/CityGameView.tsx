import React, { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { CHRISTMAS_THEME } from '../config/theme';
import {
  FURNITURE_CATALOG,
  SURFACE_CATALOG,
} from '../data/catalog';
import { TOWN_COLLECTIBLES } from '../data/collectibles';
import { NPCS } from '../data/quests';
import { getNpcDisplay, getStoredLanguage, TEXT, type Language } from '../i18n/translations';
import { audioService } from '../services/audioService';
import {
  type AvatarUpdatePayload,
  type EmotePayload,
  EventBus,
  GameEvents,
  type LocationPayload,
  type NpcActionPayload,
  type RoomSurfacePayload,
  type SpeechBubblePayload,
  type SyncWorldStatePayload,
} from '../game/EventBus';
import type {
  AvatarAppearance,
  Direction,
  GameLocation,
  NpcId,
  PlacedFurniture,
  PlayerSaveState,
  Season,
  Weather,
} from '../types/game';
import {
  type HotbarItemId,
  RAMP,
  createAtelierPropSprite,
  createBushSprite,
  createCatSprite,
  createDogBedSprite,
  createDogSprite,
  createGta6TvSprite,
  createHorseSprite,
  createParkedCarSprite,
  createPickupTruckSprite,
  createPs5Sprite,
  createWorkshopPropSprite,
  createCafeMenuBoardSprite,
  createCafeTableSprite,
  createCharacterSprite,
  createChickenSprite,
  createChristmasTreeSprite,
  createGiantChristmasTreeSprite,
  createCityBuildingSprite,
  createCoffeeBushSprite,
  createCoffeeGrinderSprite,
  createCollectibleSprite,
  createCountryRoadTile,
  createCowSprite,
  createDirtyCafeTableSprite,
  createEspressoMachineSprite,
  createFenceSprite,
  createFurnitureSprite,
  createGamingStationSprite,
  createGateSprite,
  createGrassTile,
  createHospitalSprite,
  createItemSprite,
  createKidsBedSprite,
  createLogPileSprite,
  createMailRackSprite,
  createNestSprite,
  createNerdPosterSprite,
  createParcelStackSprite,
  createPigSprite,
  createTilledSoilTile,
  createTownHallStairsSprite,
  createTractorSprite,
  createTreasurySafeSprite,
  createWorkbenchSprite,
  createLumberRackSprite,
  createMarketFridgeSprite,
  createMarketShelfSprite,
  createProduceBinSprite,
  createRadioStationSprite,
  createRoadTile,
  createSadiaFactorySprite,
  createSchoolSprite,
  createSewingTableSprite,
  createSidewalkTile,
  createSignSprite,
  createSleepingCharacterSprite,
  createSnowmanSprite,
  createSwineResearchSprite,
  createTailorMannequinSprite,
  createTileFloorTile,
  createTreeSprite,
  createTreeStumpSprite,
  createUmbrellaSprite,
  createWardrobeSprite,
  createFittingRoomSprite,
  createWaterFishTile,
  createWaterTile,
  createWoodFloorTile,
} from './PixelArtAtlas';

interface CityGameViewProps {
  initialState: PlayerSaveState;
  previewMode?: boolean;
}

interface SolidBox {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

interface DoorTrigger {
  x: number;
  y: number;
  radius: number;
  target: GameLocation;
}

interface InteractablePoint {
  x: number;
  y: number;
  radius: number;
  prompt: string;
  onInteract: () => void;
}

interface NpcRuntime {
  id: NpcId;
  name: string;
  role: string;
  sprite: Phaser.GameObjects.Image;
  umbrellaSprite: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  bubbleBg: Phaser.GameObjects.Graphics;
  bubbleTxt: Phaser.GameObjects.Text;
  x: number;
  y: number;
  dir: Direction;
  targetX: number;
  targetY: number;
  homeDoorX: number;
  homeDoorY: number;
  curfewMinutes: number;
  isAtHome: boolean;
  waitTimer: number;
  walkTime: number;
  bubbleTimer: number;
  targetVenue?: CommercialVenue;
}

type CommercialVenue =
  | 'cafeteria'
  | 'supermarket'
  | 'office'
  | 'post_office'
  | 'library'
  | 'tailor_shop'
  | 'construction_shop'
  | 'art_atelier';

const COMMERCIAL_VENUES: Record<
  CommercialVenue,
  {
    doorX: number;
    doorY: number;
    closeMin: number;
    keeperId?: NpcId;
    spots: Array<{ x: number; y: number }>;
  }
> = {
  supermarket: {
    doorX: 21.0,
    doorY: 31.3,
    closeMin: 1080,
    keeperId: 'marina',
    spots: [
      { x: 4.3, y: 6.2 },
      { x: 4.3, y: 9.2 },
      { x: 8.8, y: 6.2 },
      { x: 13.0, y: 6.2 },
      { x: 13.0, y: 9.2 },
    ],
  },
  cafeteria: {
    doorX: 33.5,
    doorY: 31.3,
    closeMin: 1140,
    keeperId: 'bento',
    spots: [
      { x: 2.5, y: 4.3 },
      { x: 2.5, y: 7.2 },
      { x: 13.3, y: 4.3 },
      { x: 13.3, y: 7.2 },
      { x: 7.5, y: 3.7 },
      { x: 1.5, y: 2.3 },
    ],
  },
  office: {
    doorX: 41.5,
    doorY: 31.3,
    closeMin: 1110,
    keeperId: 'kai',
    spots: [
      { x: 3.0, y: 4.2 },
      { x: 6.0, y: 4.2 },
      { x: 15.5, y: 2.2 },
      { x: 15.5, y: 6.6 },
    ],
  },
  post_office: {
    doorX: 49.0,
    doorY: 31.3,
    closeMin: 1080,
    keeperId: 'claud',
    spots: [
      { x: 4.0, y: 5.0 },
      { x: 7.0, y: 3.8 },
      { x: 10.0, y: 5.5 },
    ],
  },
  library: {
    doorX: 55.5,
    doorY: 31.3,
    closeMin: 1080,
    keeperId: 'sara',
    spots: [
      { x: 4.0, y: 3.5 },
      { x: 13.0, y: 3.5 },
      { x: 5.0, y: 7.0 },
      { x: 13.0, y: 7.0 },
    ],
  },
  tailor_shop: {
    doorX: 62.0,
    doorY: 31.3,
    closeMin: 1140,
    keeperId: 'gina',
    spots: [
      { x: 4.0, y: 4.5 },
      { x: 10.0, y: 4.5 },
      { x: 7.0, y: 6.0 },
    ],
  },
  construction_shop: {
    doorX: 68.0,
    doorY: 31.3,
    closeMin: 1080,
    keeperId: 'rufus',
    spots: [
      { x: 4.5, y: 5.0 },
      { x: 7.0, y: 3.8 },
      { x: 10.0, y: 5.0 },
    ],
  },
  art_atelier: {
    doorX: 65.5,
    doorY: 55.3,
    closeMin: 1140,
    keeperId: 'roberta',
    spots: [
      { x: 3.5, y: 5.8 },
      { x: 8.5, y: 5.8 },
      { x: 6.0, y: 6.8 },
    ],
  },
};

const TILE = 16;
const TOWN_COLS = 86;
const TOWN_ROWS = 64;
const APT_COLS = 20;
const APT_ROWS = 13;

interface FarmAnimal {
  kind: 'cow' | 'chicken' | 'pig' | 'capitu' | 'megan' | 'serrano' | 'illa_maria' | 'emma';
  sprite: Phaser.GameObjects.Image;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  dir: 'left' | 'right';
  waitTimer: number;
  stallIndex?: number;
  stallX?: number;
  stallY?: number;
  inStall?: boolean;
  returningToStall?: boolean;
}

const STARTER_APT_FURNITURE: PlacedFurniture[] = [
  // Living room: Fireplace + TV + Bookshelf on top wall, Rug + Sofa + Armchair aligned in front
  { instanceId: 'apt_fire', itemId: 'lareira_aconchegante', gridX: 5, gridY: 0, rotation: 0 },
  { instanceId: 'apt_tv', itemId: 'tv_retro', gridX: 8, gridY: 0, rotation: 0 },
  { instanceId: 'apt_book', itemId: 'estante_livros', gridX: 10, gridY: 0, rotation: 0 },
  { instanceId: 'apt_rug', itemId: 'tapete_cozy', gridX: 7, gridY: 2, rotation: 0 },
  { instanceId: 'apt_sofa', itemId: 'sofa_cozy', gridX: 7, gridY: 4, rotation: 0 },
  { instanceId: 'apt_puff', itemId: 'poltrona_puff', gridX: 10, gridY: 3, rotation: 0 },
  // Study / Computer corner with desk chair
  { instanceId: 'apt_pc', itemId: 'pc_setup', gridX: 16, gridY: 1, rotation: 0 },
  { instanceId: 'apt_pc_chair', itemId: 'cadeira_madeira', gridX: 16, gridY: 2, rotation: 0 },
  { instanceId: 'apt_lamp', itemId: 'abajur_chao', gridX: 18, gridY: 1, rotation: 0 },
  // Dining table with two chairs
  { instanceId: 'apt_tbl', itemId: 'mesa_madeira', gridX: 14, gridY: 8, rotation: 0 },
  { instanceId: 'apt_ch1', itemId: 'cadeira_madeira', gridX: 14, gridY: 7, rotation: 0 },
  { instanceId: 'apt_ch2', itemId: 'cadeira_madeira', gridX: 15, gridY: 9, rotation: 0 },
  // Entrance plants
  { instanceId: 'apt_plant', itemId: 'planta_vaso', gridX: 1, gridY: 11, rotation: 0 },
  { instanceId: 'apt_plant2', itemId: 'planta_vaso', gridX: 18, gridY: 11, rotation: 0 },
];

export const CityGameView: React.FC<CityGameViewProps> = ({ initialState, previewMode = false }) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let currentLocation: GameLocation = previewMode ? 'town' : (initialState.lastLocation || 'room');
    let currentFloor = initialState.activeFloor;
    let currentWall = initialState.activeWall;
    let currentAvatar = initialState.avatar;
    let bikeOwned = Boolean(initialState.bikeOwned);
    let hasScythe = Boolean(initialState.hasScythe);
    let hasFishingRod = Boolean(initialState.hasFishingRod);
    let hasAxe = Boolean(initialState.hasAxe);
    let isCastingFish = false;
    const treeHits = new Map<string, number>();
    let coffeeQuestActive = Boolean(initialState.coffeeQuestActive);
    let cafeCleanTaskActive = Boolean(initialState.cafeCleanTaskActive);
    let currentLang: Language = getStoredLanguage();
    let fireplaceOn = initialState.fireplaceOn;
    let currentDay = initialState.day;
    let currentChapter = initialState.currentChapter ?? 1;
    let timeMinutes = initialState.timeMinutes;
    let weather: Weather = initialState.weather;
    let currentSeason: Season = initialState.season;
    const eggsCollectedNests = new Set<number>();
    const cowsMilkedStalls = new Set<number>();
    const venueVisitors: Record<CommercialVenue, Set<NpcId>> = {
      cafeteria: new Set<NpcId>(),
      supermarket: new Set<NpcId>(),
      office: new Set<NpcId>(),
      post_office: new Set<NpcId>(),
      library: new Set<NpcId>(),
      tailor_shop: new Set<NpcId>(),
      construction_shop: new Set<NpcId>(),
      art_atelier: new Set<NpcId>(),
    };
    const isNpcInAnyVenue = (id: NpcId) =>
      (Object.keys(venueVisitors) as CommercialVenue[]).some((v) => venueVisitors[v].has(id));
    const townNpcState = new Map<
      NpcId,
      { x: number; y: number; targetX: number; targetY: number }
    >();
    let venueSimTimer = 18;
    let fishJumpTimer = 1.6;
    let smokeTimer: Phaser.Time.TimerEvent | null = null;
    let isInputFocused = false;
    let virtualMoveX = 0;
    let virtualMoveY = 0;
    let isSleeping = false;
    let sleepTimer = 0;
    const startLoc: GameLocation = previewMode ? 'town' : (initialState.lastLocation || 'room');
    let introInBed = !previewMode && !initialState.introCompleted && startLoc === 'room';
    let introCompleted = Boolean(initialState.introCompleted);
    let townHallChallengeAccepted = Boolean(initialState.townHallChallengeAccepted);
    let introGuestsSpawned = false;
    let introGuestsEntering = false;
    let introGuestsLeaving = false;
    let doorCooldown = 0;
    let closedToastCooldown = 0;
    let heldItemId: HotbarItemId | null = null;
    const choppedTreeTimes = new Map<string, number>(); // persists 3-min tree regrowth across scenes

    class CityScene extends Phaser.Scene {
      private worldLayer!: Phaser.GameObjects.Layer;
      private entityLayer!: Phaser.GameObjects.Layer;
      private playerSprite!: Phaser.GameObjects.Image;
      private playerUmbrellaSprite!: Phaser.GameObjects.Image;
      private heldItemSprite!: Phaser.GameObjects.Image;
      private toolSwingAngle = 0;
      private playerShadow!: Phaser.GameObjects.Ellipse;
      private playerBubbleBg!: Phaser.GameObjects.Graphics;
      private playerBubbleTxt!: Phaser.GameObjects.Text;
      private dayNightOverlay!: Phaser.GameObjects.Rectangle;

      private mapCols = APT_COLS;
      private mapRows = APT_ROWS;
      private solidBoxes: SolidBox[] = [];
      private doorTriggers: DoorTrigger[] = [];
      private interactables: InteractablePoint[] = [];
      private npcs: NpcRuntime[] = [];
      private farmAnimals: FarmAnimal[] = [];
      private choppableTrees: Array<{ key: string; gx: number; gy: number; sprite: Phaser.GameObjects.Image }> = [];
      private coffeeGateSprites: Phaser.GameObjects.Image[] = [];
      private cafeTableSprites: Phaser.GameObjects.Image[] = [];
      private cleanedCafeTables = new Set<number>();
      private coopNestSprites: Phaser.GameObjects.Image[] = [];
      private introDoorGuide: Phaser.GameObjects.GameObject[] = [];

      private playerX = 4.5;
      private playerY = 5.0;
      private playerDir: Direction = 'down';
      private walkTime = 0;
      private iceVelX = 0;
      private iceVelY = 0;
      private playerBubbleTimer = 0;
      private lastPrompt: string | null = null;

      private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
      private wasd!: Record<'W' | 'A' | 'S' | 'D', Phaser.Input.Keyboard.Key>;
      private spaceKey!: Phaser.Input.Keyboard.Key;
      private rainGraphics!: Phaser.GameObjects.Graphics;
      private rainDrops = Array.from(
        { length: typeof window !== 'undefined' && window.innerWidth < 768 ? 35 : 110 },
        () => ({
        x: Math.random() * 1920,
        y: Math.random() * 1080,
      }));

      constructor() {
        super({ key: 'CityScene' });
      }

      private registerCanvasTex(key: string, canvas: HTMLCanvasElement) {
        if (this.textures.exists(key)) {
          this.textures.remove(key);
        }
        const tex = this.textures.addCanvas(key, canvas);
        tex?.setFilter(Phaser.Textures.FilterMode.NEAREST);
      }

      private registerCharacterTextures(prefix: string, appearance: AvatarAppearance) {
        const dirs: Direction[] = ['down', 'up', 'left', 'right'];
        for (const d of dirs) {
          for (const f of [0, 1, 2] as const) {
            this.registerCanvasTex(
              `char_${prefix}_${d}_${f}`,
              createCharacterSprite(appearance, d, f),
            );
          }
        }
        if (prefix === 'player') {
          this.registerCanvasTex('char_player_sleep', createSleepingCharacterSprite(appearance));
        }
      }

      public updateCameraFit() {
        const cam = this.cameras.main;
        const viewW = this.scale.width;
        const viewH = this.scale.height;

        const isMobileScreen = viewW < 640 || viewH < 520;
        // Comfortable 3x integer zoom on desktop, 2x on narrow or landscape mobile screens
        const cityZoom = isMobileScreen ? 2 : 3;

        if (currentLocation === 'town') {
          cam.setZoom(cityZoom);
          cam.setBounds(0, 0, this.mapCols * TILE, this.mapRows * TILE);
          cam.startFollow(this.playerSprite, true, isMobileScreen ? 1 : 0.35, isMobileScreen ? 1 : 0.35);
        } else {
          // On mobile, zoom out enough to see the whole room (counter, NPCs, door) cleanly
          const worldW = this.mapCols * TILE;
          const worldH = (this.mapRows + 2) * TILE;
          const interiorZoom = isMobileScreen
            ? Math.min(2.2, Math.max(1.45, Math.min(viewW / worldW, viewH / worldH)))
            : cityZoom;
          cam.setZoom(interiorZoom);
          const camViewW = viewW / interiorZoom;
          const camViewH = viewH / interiorZoom;
          const padX = Math.max(0, (camViewW - worldW) / 2);
          const padY = Math.max(0, (camViewH - worldH) / 2);
          cam.setBounds(-padX, -TILE * 2 - padY, worldW + padX * 2, worldH + padY * 2);
          if (worldW * interiorZoom > viewW + 2 || worldH * interiorZoom > viewH + 2) {
            cam.startFollow(this.playerSprite, true, 0.35, 0.35);
          } else {
            cam.stopFollow();
            cam.centerOn(worldW / 2, (this.mapRows * TILE) / 2 - TILE);
          }
        }
        cam.setRoundPixels(true);
      }

      create() {
        this.registerCanvasTex('grass_0', createGrassTile(0));
        this.registerCanvasTex('grass_1', createGrassTile(1));
        this.registerCanvasTex('grass_2', createGrassTile(2));
        this.registerCanvasTex('sidewalk', createSidewalkTile());
        this.registerCanvasTex('country_road', createCountryRoadTile());
        this.registerCanvasTex('tilled_soil', createTilledSoilTile());
        this.registerCanvasTex('road', createRoadTile(false));
        this.registerCanvasTex('crosswalk', createRoadTile(true));
        this.registerCanvasTex('wood_light', createWoodFloorTile(false));
        this.registerCanvasTex('wood_dark', createWoodFloorTile(true));
        this.registerCanvasTex('tile_floor', createTileFloorTile());
        this.registerCanvasTex('water', createWaterTile(false));
        this.registerCanvasTex('water_edge', createWaterTile(true));
        this.registerCanvasTex('water_fish', createWaterFishTile());
        this.registerCanvasTex('cow_left', createCowSprite('left'));
        this.registerCanvasTex('cow_right', createCowSprite('right'));
        this.registerCanvasTex('chicken_left', createChickenSprite('left'));
        this.registerCanvasTex('chicken_right', createChickenSprite('right'));
        this.registerCanvasTex('pig_left', createPigSprite('left'));
        this.registerCanvasTex('pig_right', createPigSprite('right'));
        this.registerCanvasTex('capitu_left', createDogSprite('capitu', 'left'));
        this.registerCanvasTex('capitu_right', createDogSprite('capitu', 'right'));
        this.registerCanvasTex('megan_left', createDogSprite('megan', 'left'));
        this.registerCanvasTex('megan_right', createDogSprite('megan', 'right'));
        this.registerCanvasTex('dog_bed_capitu', createDogBedSprite('blue'));
        this.registerCanvasTex('dog_bed_megan', createDogBedSprite('rose'));
        this.registerCanvasTex('serrano_left', createHorseSprite('left'));
        this.registerCanvasTex('serrano_right', createHorseSprite('right'));
        this.registerCanvasTex('illa_maria_left', createDogSprite('illa_maria', 'left'));
        this.registerCanvasTex('illa_maria_right', createDogSprite('illa_maria', 'right'));
        this.registerCanvasTex('cat_emma', createCatSprite());
        this.registerCanvasTex('ranger_prata', createPickupTruckSprite());
        this.registerCanvasTex('car_red', createParkedCarSprite('#991b1b', '#dc2626', '#f87171'));
        this.registerCanvasTex('car_blue', createParkedCarSprite('#1e3a8a', '#2563eb', '#60a5fa'));
        this.registerCanvasTex('car_silver', createParkedCarSprite('#64748b', '#94a3b8', '#e2e8f0'));
        this.registerCanvasTex('car_yellow', createParkedCarSprite('#a16207', '#eab308', '#fde047'));
        this.registerCanvasTex('prop_motor', createWorkshopPropSprite('motor'));
        this.registerCanvasTex('prop_toolbox', createWorkshopPropSprite('toolbox'));
        this.registerCanvasTex('prop_tires', createWorkshopPropSprite('tires'));
        this.registerCanvasTex('tv_gta6', createGta6TvSprite());
        this.registerCanvasTex('ps5_console', createPs5Sprite());
        this.registerCanvasTex('bldg_family_house', createCityBuildingSprite(4, 3, RAMP.plaster, RAMP.wood));
        this.registerCanvasTex('bldg_mechanic_shop', createCityBuildingSprite(4, 3, RAMP.asphalt, RAMP.gold));
        this.registerCanvasTex('bldg_art_atelier', createCityBuildingSprite(3, 3, RAMP.plaster, RAMP.mint));
        this.registerCanvasTex('nest_egg', createNestSprite(true));
        this.registerCanvasTex('nest_empty', createNestSprite(false));
        this.registerCanvasTex('tractor', createTractorSprite());
        this.registerCanvasTex('furn_kids_bed', createKidsBedSprite());
        this.registerCanvasTex('bldg_barn', createCityBuildingSprite(4, 3, RAMP.crimson, RAMP.wood));
        this.registerCanvasTex('bldg_farmhouse', createCityBuildingSprite(4, 3, RAMP.plaster, RAMP.terracotta));
        this.registerCanvasTex('bldg_coop', createCityBuildingSprite(3, 2, RAMP.wood, RAMP.gold));
        this.registerCanvasTex('sign_cafe', createSignSprite('cafe'));
        this.registerCanvasTex('sign_market', createSignSprite('market'));
        this.registerCanvasTex('sign_office', createSignSprite('office'));
        this.registerCanvasTex('sign_post', createSignSprite('post'));
        this.registerCanvasTex('sign_atelier', createSignSprite('atelier'));
        this.registerCanvasTex('prop_pottery', createAtelierPropSprite('pottery'));
        this.registerCanvasTex('prop_easel', createAtelierPropSprite('easel'));
        this.registerCanvasTex('prop_hp', createAtelierPropSprite('harry_potter'));
        this.registerCanvasTex('prop_op', createAtelierPropSprite('one_piece'));
        this.registerCanvasTex('sign_library', createSignSprite('library'));
        this.registerCanvasTex('sign_tailor', createSignSprite('tailor'));
        this.registerCanvasTex('sign_construction', createSignSprite('construction'));
        this.registerCanvasTex('sign_townhall', createSignSprite('townhall'));
        this.registerCanvasTex('treasury_safe', createTreasurySafeSprite());
        this.registerCanvasTex('townhall_stairs', createTownHallStairsSprite());
        this.registerCanvasTex('coll_poster', createCollectibleSprite('poster'));
        this.registerCanvasTex('coll_plaque', createCollectibleSprite('plaque'));
        this.registerCanvasTex('bush', createBushSprite());
        this.registerCanvasTex('coffee_bush_full', createCoffeeBushSprite(true));
        this.registerCanvasTex('coffee_bush_empty', createCoffeeBushSprite(false));
        this.registerCanvasTex('tree', createTreeSprite());
        this.registerCanvasTex('tree_stump', createTreeStumpSprite());
        this.registerCanvasTex('market_shelf', createMarketShelfSprite());
        this.registerCanvasTex('market_fridge', createMarketFridgeSprite());
        this.registerCanvasTex('market_produce', createProduceBinSprite());
        this.registerCanvasTex('tailor_mannequin', createTailorMannequinSprite());
        this.registerCanvasTex('tailor_fitting_room', createFittingRoomSprite());
        this.registerCanvasTex('furn_wardrobe', createWardrobeSprite());
        this.registerCanvasTex('xmas_tree', createChristmasTreeSprite());
        this.registerCanvasTex('xmas_tree_giant', createGiantChristmasTreeSprite());
        this.registerCanvasTex('xmas_snowman', createSnowmanSprite());
        this.registerCanvasTex('sewing_table', createSewingTableSprite());
        this.registerCanvasTex('lumber_rack', createLumberRackSprite());
        this.registerCanvasTex('workbench', createWorkbenchSprite());
        this.registerCanvasTex('log_pile', createLogPileSprite());
        this.registerCanvasTex('cafe_espresso', createEspressoMachineSprite());
        this.registerCanvasTex('cafe_grinder', createCoffeeGrinderSprite());
        this.registerCanvasTex('cafe_menu', createCafeMenuBoardSprite());
        this.registerCanvasTex('cafe_table', createCafeTableSprite());
        this.registerCanvasTex('cafe_table_dirty', createDirtyCafeTableSprite());
        this.registerCanvasTex('mail_rack', createMailRackSprite());
        this.registerCanvasTex('parcel_stack', createParcelStackSprite());
        this.registerCanvasTex('poster_avengers', createNerdPosterSprite('avengers'));
        this.registerCanvasTex('poster_minecraft', createNerdPosterSprite('minecraft'));
        this.registerCanvasTex('poster_lol', createNerdPosterSprite('lol'));
        this.registerCanvasTex('gaming_station', createGamingStationSprite());
        this.registerCanvasTex('fence_h', createFenceSprite('h'));
        this.registerCanvasTex('fence_v', createFenceSprite('v'));
        this.registerCanvasTex('fence_tl', createFenceSprite('tl'));
        this.registerCanvasTex('fence_tr', createFenceSprite('tr'));
        this.registerCanvasTex('fence_bl', createFenceSprite('bl'));
        this.registerCanvasTex('fence_br', createFenceSprite('br'));
        this.registerCanvasTex('gate_closed', createGateSprite(false));
        this.registerCanvasTex('gate_open', createGateSprite(true));

        // Varied City Buildings (different sizes & styles, no floating text tags)
        this.registerCanvasTex('bldg_apt', createCityBuildingSprite(4, 3, RAMP.brick, RAMP.denim));
        this.registerCanvasTex('bldg_store', createCityBuildingSprite(6, 3, RAMP.plaster, RAMP.glass, RAMP.glass));
        this.registerCanvasTex('bldg_cafe', createCityBuildingSprite(5, 3, RAMP.terracotta, RAMP.wood, RAMP.crimson));
        this.registerCanvasTex('bldg_office', createCityBuildingSprite(5, 4, RAMP.steel, RAMP.asphalt));
        this.registerCanvasTex('bldg_post', createCityBuildingSprite(4, 3, RAMP.brick, RAMP.gold));
        this.registerCanvasTex('bldg_library', createCityBuildingSprite(5, 3, RAMP.wood, RAMP.terracotta));
        this.registerCanvasTex('bldg_tailor', createCityBuildingSprite(4, 3, RAMP.plaster, RAMP.crimson, RAMP.crimson));
        this.registerCanvasTex('bldg_construction', createCityBuildingSprite(4, 3, RAMP.wood, RAMP.gold));
        this.registerCanvasTex('bldg_townhall', createCityBuildingSprite(6, 4, RAMP.plaster, RAMP.crimson, RAMP.gold));
        this.registerCanvasTex('bldg_sadia', createSadiaFactorySprite());
        this.registerCanvasTex('bldg_radio', createRadioStationSprite());
        this.registerCanvasTex('bldg_swine_research', createSwineResearchSprite());
        this.registerCanvasTex('bldg_hospital', createHospitalSprite());
        this.registerCanvasTex('bldg_school_maint', createSchoolSprite(true));
        this.registerCanvasTex('bldg_school_complete', createSchoolSprite(false));
        this.registerCanvasTex('bldg_npc_0', createCityBuildingSprite(3, 3, RAMP.terracotta, RAMP.wood));
        this.registerCanvasTex('bldg_npc_1', createCityBuildingSprite(4, 3, RAMP.brick, RAMP.crimson));
        this.registerCanvasTex('bldg_npc_2', createCityBuildingSprite(5, 3, RAMP.plaster, RAMP.denim));
        this.registerCanvasTex('bldg_npc_3', createCityBuildingSprite(4, 3, RAMP.wood, RAMP.mint));

        const furnIds = [
          'bed', 'fridge', 'sofa_cozy', 'cadeira_madeira', 'poltrona_puff',
          'mesa_madeira', 'mesinha_centro', 'estante_livros', 'planta_vaso',
          'cacto_fofo', 'tapete_cozy', 'tapete_redondo', 'abajur_chao',
          'vela_suporte', 'lareira_aconchegante', 'tv_retro', 'pc_setup', 'vitrola_vinil',
        ];
        for (const id of furnIds) {
          this.registerCanvasTex(`furn_${id}`, createFurnitureSprite(id));
        }

        const itemIds: HotbarItemId[] = [
          'apt_key',
          'espresso',
          'city_map',
          'gift_box',
          'bike_bell',
          'fishing_rod',
          'scythe',
          'axe',
          'egg',
          'milk',
          'coffee_bean',
          'wood',
          'fish',
        ];
        for (const id of itemIds) {
          this.registerCanvasTex(`item_${id}`, createItemSprite(id));
        }
        this.registerCanvasTex('prop_umbrella', createUmbrellaSprite());

        this.registerCharacterTextures('player', currentAvatar);
        (Object.keys(NPCS) as NpcId[]).forEach((id) => {
          this.registerCharacterTextures(id, NPCS[id].avatar);
        });

        this.worldLayer = this.add.layer();
        this.entityLayer = this.add.layer();

        this.playerShadow = this.add.ellipse(0, 0, 12, 5, 0x1e2136, 0.35);
        this.playerSprite = this.add.image(0, 0, 'char_player_down_0').setOrigin(0.5, 0.92);
        this.heldItemSprite = this.add.image(0, 0, 'item_apt_key').setScale(0.65).setVisible(false);
        this.playerUmbrellaSprite = this.add.image(0, 0, 'prop_umbrella').setOrigin(0.5, 0.92).setVisible(false);
        this.entityLayer.add([this.playerShadow, this.playerSprite, this.heldItemSprite, this.playerUmbrellaSprite]);

        this.playerBubbleBg = this.add.graphics().setDepth(6000).setVisible(false);
        this.playerBubbleTxt = this.add
          .text(0, 0, '', {
            fontFamily: 'Silkscreen, monospace',
            fontSize: '8px',
            color: '#1e2136',
            wordWrap: { width: 130 },
            align: 'center',
          })
          .setOrigin(0.5, 1)
          .setDepth(6001)
          .setResolution(2)
          .setVisible(false);

        this.rainGraphics = this.add.graphics().setScrollFactor(0).setDepth(7000);
        this.dayNightOverlay = this.add
          .rectangle(0, 0, 4000, 4000, 0x1e2136, 0)
          .setScrollFactor(0)
          .setDepth(7500);

        this.cameras.main.startFollow(this.playerSprite, true, 0.14, 0.14);
        this.scale.on(Phaser.Scale.Events.RESIZE, () => this.updateCameraFit());

        this.cursors = this.input.keyboard!.createCursorKeys();
        this.wasd = {
          W: this.input.keyboard!.addKey('W', false),
          A: this.input.keyboard!.addKey('A', false),
          S: this.input.keyboard!.addKey('S', false),
          D: this.input.keyboard!.addKey('D', false),
        };
        this.spaceKey = this.input.keyboard!.addKey('SPACE', false);
        this.input.keyboard!.clearCaptures();
        if (previewMode || isInputFocused) {
          this.setKeyboardEnabled(false);
        }

        this.input.keyboard!.on('keydown', (e: KeyboardEvent) => {
          if (isInputFocused) return;
          if (e.code === 'Space' || e.key === ' ') {
            if (document.activeElement instanceof HTMLButtonElement) {
              document.activeElement.blur();
            }
            e.preventDefault();
            this.handleSpaceInteract();
          }
        });

        this.input.mouse?.disableContextMenu();
        this.input.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
          if (!ptr.rightButtonDown()) return;
          const wp = this.cameras.main.getWorldPoint(ptr.x, ptr.y);
          const wx = wp.x / TILE;
          const wy = wp.y / TILE;
          const matched = this.npcs.find((n) => !n.isAtHome && Math.hypot(n.x - wx, n.y - 0.5 - wy) < 1.1);
          if (matched) {
            EventBus.emit(GameEvents.OPEN_NPC_MENU, {
              npcId: matched.id,
              npcName: matched.name,
              npcRole: matched.role,
              screenX: 'clientX' in ptr.event ? ptr.event.clientX : ptr.x,
              screenY: 'clientY' in ptr.event ? ptr.event.clientY : ptr.y,
            });
          }
        });

        this.loadLocation(previewMode ? 'town' : (initialState.lastLocation || 'room'));
        if (previewMode) {
          this.playerSprite.setVisible(false);
          this.playerShadow.setVisible(false);
          this.heldItemSprite.setVisible(false);
          this.cameras.main.stopFollow();
        }
        EventBus.emit(GameEvents.SCENE_READY);
      }

      public triggerInteract() {
        if (isInputFocused || isSleeping) return;
        if (introInBed) {
          introInBed = false;
          this.playerShadow.setVisible(true);
          this.playerX = 3.2;
          this.playerY = 1.8;
          this.playerSprite.setPosition(this.playerX * TILE, this.playerY * TILE);
          return;
        }
        this.handleSpaceInteract();
      }

      private handleSpaceInteract() {
        let bestInteract: InteractablePoint | null = null;
        let bestDist = Infinity;
        for (const item of this.interactables) {
          const d = Math.hypot(this.playerX - item.x, this.playerY - item.y);
          if (d <= item.radius && d < bestDist) {
            bestDist = d;
            bestInteract = item;
          }
        }
        let nearestNpc: NpcRuntime | null = null;
        let npcDist = Infinity;
        for (const npc of this.npcs) {
          if (npc.isAtHome) continue;
          const d = Math.hypot(this.playerX - npc.x, this.playerY - npc.y);
          if (d <= 2.1 && d < npcDist) {
            npcDist = d;
            nearestNpc = npc;
          }
        }
        if (nearestNpc && npcDist <= bestDist) {
          EventBus.emit(GameEvents.OPEN_NPC_DIALOGUE, { npcId: nearestNpc.id });
        } else if (bestInteract) {
          bestInteract.onInteract();
        } else if (currentLocation === 'cow_barn') {
          let nearestCow: FarmAnimal | null = null;
          let cowDist = Infinity;
          for (const a of this.farmAnimals) {
            if (a.kind !== 'cow') continue;
            const d = Math.hypot(this.playerX - a.x, this.playerY - a.y);
            if (d <= 2.0 && d < cowDist) {
              cowDist = d;
              nearestCow = a;
            }
          }
          if (nearestCow) {
            this.handleCowInteract(nearestCow);
          }
        } else {
          let nearestDog: FarmAnimal | null = null;
          let dogDist = Infinity;
          for (const a of this.farmAnimals) {
            if ((a.kind !== 'capitu' && a.kind !== 'megan' && a.kind !== 'serrano' && a.kind !== 'illa_maria') || !a.sprite.visible) continue;
            const d = Math.hypot(this.playerX - a.x, this.playerY - a.y);
            if (d <= 2.0 && d < dogDist) {
              dogDist = d;
              nearestDog = a;
            }
          }
          if (nearestDog) {
            nearestDog.waitTimer = 1.6;
            nearestDog.dir = this.playerX < nearestDog.x ? 'left' : 'right';
            this.tweens.add({
              targets: nearestDog.sprite,
              y: nearestDog.y * TILE - 6,
              duration: 100,
              yoyo: true,
              repeat: 1,
            });
            EventBus.emit(GameEvents.OPEN_PET_DIALOGUE, { petId: nearestDog.kind });
            return;
          }

          let nearestChicken: FarmAnimal | null = null;
          let chickenDist = Infinity;
          for (const a of this.farmAnimals) {
            if (a.kind !== 'chicken' || !a.sprite.visible) continue;
            const d = Math.hypot(this.playerX - a.x, this.playerY - a.y);
            if (d <= 1.6 && d < chickenDist) {
              chickenDist = d;
              nearestChicken = a;
            }
          }
          if (nearestChicken) {
            audioService.playChickenSound();
            nearestChicken.waitTimer = 0.8;
            this.tweens.add({
              targets: nearestChicken.sprite,
              y: nearestChicken.y * TILE - 6,
              duration: 90,
              yoyo: true,
              repeat: 1,
            });
          }
        }
      }

      private playToolSwing() {
        const dirSign = this.playerDir === 'left' ? -1 : 1;
        this.tweens.killTweensOf(this);
        this.toolSwingAngle = -40 * dirSign;
        this.tweens.add({
          targets: this,
          toolSwingAngle: 55 * dirSign,
          duration: 120,
          ease: 'Quad.easeOut',
          yoyo: true,
          onComplete: () => {
            this.toolSwingAngle = 0;
          },
        });
      }

      private spawnChopParticles(wx: number, wy: number, colors: number[]) {
        for (let i = 0; i < 5; i++) {
          const col = colors[i % colors.length];
          const pRect = this.add
            .rectangle(wx * TILE, (wy - 0.3) * TILE, 2, 2, col)
            .setDepth((wy + 0.5) * TILE);
          this.entityLayer.add(pRect);
          this.tweens.add({
            targets: pRect,
            x: wx * TILE + (Math.random() - 0.5) * 18,
            y: (wy - 0.3) * TILE - 6 - Math.random() * 10,
            alpha: 0,
            duration: 320,
            ease: 'Quad.easeOut',
            onComplete: () => pRect.destroy(),
          });
        }
      }

      private startFishingCast(waterX: number, waterY: number) {
        if (isCastingFish) return;
        if (!hasFishingRod) {
          EventBus.emit(
            GameEvents.SHOW_TOAST,
            currentLang === 'pt-BR'
              ? 'Você precisa de uma Vara de Pescar! Compre uma nas prateleiras do Mercado.'
              : 'You need a Fishing Rod! Buy one from the Supermarket shelves.'
          );
          return;
        }
        if (heldItemId !== 'fishing_rod') {
          EventBus.emit(
            GameEvents.SHOW_TOAST,
            currentLang === 'pt-BR'
              ? 'Selecione a Vara de Pescar na sua mão (barra de itens) para pescar!'
              : 'Hold the Fishing Rod in your hand (hotbar) to fish!'
          );
          return;
        }
        isCastingFish = true;
        this.playerDir = waterX < this.playerX ? 'left' : 'right';
        this.playToolSwing();

        const startX = (this.playerX + (this.playerDir === 'left' ? -0.6 : 0.6)) * TILE;
        const startY = (this.playerY - 0.9) * TILE;
        const endX = waterX * TILE;
        const endY = waterY * TILE;

        const lineGfx = this.add.graphics().setDepth(endY + 10);
        const bobber = this.add
          .circle(startX, startY, 2.5, 0xd64545)
          .setStrokeStyle(1, 0xffffff)
          .setDepth(endY + 11);
        this.entityLayer.add([lineGfx, bobber]);

        const progress = { t: 0 };
        this.tweens.add({
          targets: progress,
          t: 1,
          duration: 460,
          ease: 'Quad.easeOut',
          onUpdate: () => {
            const bx = Phaser.Math.Linear(startX, endX, progress.t);
            const arcY = Math.sin(progress.t * Math.PI) * 18;
            const by = Phaser.Math.Linear(startY, endY, progress.t) - arcY;
            bobber.setPosition(bx, by);
            lineGfx.clear();
            lineGfx.lineStyle(1, 0xf5f5f5, 0.9);
            lineGfx.beginPath();
            lineGfx.moveTo(startX, startY);
            lineGfx.lineTo(bx, by);
            lineGfx.strokePath();
          },
          onComplete: () => {
            const splash = this.add
              .ellipse(endX, endY, 4, 2, 0xffffff, 0)
              .setStrokeStyle(1, 0xd8f3ff, 0.95)
              .setDepth(endY);
            this.entityLayer.add(splash);
            this.tweens.add({
              targets: splash,
              scaleX: 3.4,
              scaleY: 2.4,
              alpha: 0,
              duration: 380,
              onComplete: () => splash.destroy(),
            });
            this.time.delayedCall(260, () => {
              lineGfx.destroy();
              bobber.destroy();
              isCastingFish = false;
              EventBus.emit(GameEvents.OPEN_FISHING);
            });
          },
        });
      }

      private handleCowInteract(cow: FarmAnimal) {
        if (currentLocation !== 'cow_barn') return;
        if (!cow.inStall) {
          cow.returningToStall = true;
          cow.targetX = cow.stallX ?? cow.x;
          cow.targetY = cow.stallY ?? cow.y;
          EventBus.emit(
            GameEvents.SHOW_TOAST,
            currentLang === 'pt-BR'
              ? 'A vaca está voltando para o cocho para tirar leite!'
              : 'The cow is walking back to its stall for milking!'
          );
          return;
        }
        const idx = cow.stallIndex ?? 0;
        if (cowsMilkedStalls.has(idx)) {
          EventBus.emit(
            GameEvents.SHOW_TOAST,
            currentLang === 'pt-BR'
              ? 'Ordenha de hoje já realizada! Volte amanhã.'
              : "Today's milking is already done! Come back tomorrow."
          );
          return;
        }
        cowsMilkedStalls.add(idx);
        EventBus.emit(GameEvents.MILK_COW);
      }

      public showSpeech(target: 'player' | NpcId, text: string, durationMs = 3600) {
        if (target === 'player') {
          this.playerBubbleTxt.setText(text).setVisible(true);
          this.playerBubbleTimer = durationMs / 1000;
          return;
        }
        const npc = this.npcs.find((n) => n.id === target);
        if (npc) {
          npc.bubbleTxt.setText(text).setVisible(true);
          npc.bubbleTimer = durationMs / 1000;
        }
      }

      public refreshAvatar() {
        this.registerCharacterTextures('player', currentAvatar);
        if (this.playerSprite && this.playerSprite.scene) {
          this.playerSprite.setTexture(`char_player_${this.playerDir}_0`).setVisible(true);
        }
      }

      public refreshCoffeeGate() {
        const tex = coffeeQuestActive ? 'gate_open' : 'gate_closed';
        for (const spr of this.coffeeGateSprites) {
          if (spr.scene) spr.setTexture(tex);
        }
      }

      public refreshCafeTables(resetCleaned = false) {
        if (resetCleaned) this.cleanedCafeTables.clear();
        this.cafeTableSprites.forEach((spr, idx) => {
          if (!spr.scene) return;
          const isDirty = cafeCleanTaskActive && !this.cleanedCafeTables.has(idx);
          spr.setTexture(isDirty ? 'cafe_table_dirty' : 'cafe_table');
        });
      }

      public setKeyboardEnabled(enabled: boolean) {
        if (!this.input?.keyboard) return;
        this.input.keyboard.enabled = enabled;
        this.input.keyboard.resetKeys();
        if (!enabled) {
          this.input.keyboard.clearCaptures();
        }
      }

      private drawInteriorRoom(cols: number, rows: number, floorKey: string, wallHex: string) {
        const wallColor = Phaser.Display.Color.HexStringToColor(wallHex).color;
        const wallRect = this.add.rectangle(0, -TILE * 2, cols * TILE, TILE * 2, wallColor).setOrigin(0, 0);
        const trimRect = this.add.rectangle(0, -3, cols * TILE, 3, 0x6b3e2e).setOrigin(0, 0);
        const winBg = this.add
          .rectangle(Math.floor(cols / 2) * TILE - 10, -24, 20, 16, 0x5da0c9)
          .setStrokeStyle(2, 0x6b3e2e)
          .setOrigin(0, 0);
        this.worldLayer.add([wallRect, trimRect, winBg]);

        for (let gy = 0; gy < rows; gy++) {
          for (let gx = 0; gx < cols; gx++) {
            this.worldLayer.add(this.add.image(gx * TILE, gy * TILE, floorKey).setOrigin(0, 0));
          }
        }
      }

      private placeFurnitureItem(item: PlacedFurniture) {
        const def = FURNITURE_CATALOG.find((d) => d.id === item.itemId);
        if (!def) return;
        const w = item.rotation % 2 === 0 ? def.width : def.height;
        const h = item.rotation % 2 === 0 ? def.height : def.width;
        const collH =
          item.itemId === 'lareira_aconchegante' ? Math.max(h, def.visualHeightTiles ?? h) : h;
        const sprite = this.add.image(item.gridX * TILE, item.gridY * TILE, `furn_${item.itemId}`).setOrigin(0, 0);
        if (item.itemId.startsWith('tapete_')) {
          sprite.setDepth(1);
          this.worldLayer.add(sprite);
        } else {
          sprite.setDepth((item.gridY + collH) * TILE);
          this.entityLayer.add(sprite);
        }
        if (def.layer === 'solid') {
          this.solidBoxes.push({
            minX: item.gridX + 0.14,
            maxX: item.gridX + w - 0.14,
            minY: item.gridY + 0.14,
            maxY: item.gridY + collH - 0.14,
          });
        }
        if (item.itemId === 'lareira_aconchegante') {
          this.interactables.push({
            x: item.gridX + w / 2,
            y: item.gridY + h + 0.4,
            radius: 1.5,
            prompt: fireplaceOn ? '[Space] Extinguish Fireplace' : '[Space] Light Fireplace',
            onInteract: () => EventBus.emit(GameEvents.TOGGLE_FIREPLACE),
          });
        }
      }

      private spawnNpc(id: NpcId, x: number, y: number, curfewMinutes = 1290, homeDoorX = 33, homeDoorY = 25.2) {
        const disp = getNpcDisplay(id, currentLang);
        const alreadyHome = currentLocation === 'town' && timeMinutes >= curfewMinutes;
        const sprite = this.add.image(x * TILE, y * TILE, `char_${id}_down_0`).setOrigin(0.5, 0.92).setDepth(y * TILE).setVisible(!alreadyHome);
        const umbrellaSprite = this.add.image(x * TILE, y * TILE - 12, 'prop_umbrella').setOrigin(0.5, 0.92).setDepth(y * TILE + 2).setVisible(false);
        const shortName = disp.name.replace(/^(Prefeito|Primeira-Dama|Mayor|First Lady|Sr\.|Mr\.)\s+/i, '');
        const label = this.add
          .text(x * TILE, y * TILE - 34, shortName, {
            fontFamily: 'Silkscreen, monospace',
            fontSize: '7px',
            backgroundColor: '#3e2226dd',
            color: '#f5eedc',
            padding: { x: 3, y: 1 },
          })
          .setOrigin(0.5, 1)
          .setDepth(5900)
          .setResolution(2)
          .setVisible(!alreadyHome);
        const bubbleBg = this.add.graphics().setDepth(6000).setVisible(false);
        const bubbleTxt = this.add
          .text(0, 0, '', {
            fontFamily: 'Silkscreen, monospace',
            fontSize: '8px',
            color: '#1e2136',
            wordWrap: { width: 130 },
            align: 'center',
          })
          .setOrigin(0.5, 1)
          .setDepth(6001)
          .setResolution(2)
          .setVisible(false);
        this.entityLayer.add([sprite, umbrellaSprite, label, bubbleBg, bubbleTxt]);
        this.npcs.push({
          id,
          name: disp.name,
          role: disp.role,
          sprite,
          umbrellaSprite,
          label,
          bubbleBg,
          bubbleTxt,
          x,
          y,
          dir: 'down',
          targetX: x,
          targetY: y,
          homeDoorX,
          homeDoorY,
          curfewMinutes,
          isAtHome: alreadyHome,
          waitTimer: 1.5,
          walkTime: 0,
          bubbleTimer: 0,
        });
      }

      private setupFurnishedNpcApt(cols: number, rows: number, npcId: NpcId, wallHex: string) {
        this.drawInteriorRoom(cols, rows, 'wood_light', wallHex);
        const mat = this.add.rectangle(Math.floor(cols / 2) * TILE, (rows - 1) * TILE + 6, TILE, 10, 0xab6527).setOrigin(0, 0);
        this.worldLayer.add(mat);
        this.doorTriggers.push({ x: Math.floor(cols / 2) + 0.5, y: rows - 0.45, radius: 0.78, target: 'town' });

        const bed = this.add.image(1 * TILE, 0.3 * TILE, 'furn_bed').setOrigin(0, 0).setDepth(2 * TILE);
        this.entityLayer.add(bed);
        this.solidBoxes.push({ minX: 1.1, maxX: 2.9, minY: 0.4, maxY: 2.2 });

        const decor: PlacedFurniture[] = [
          { instanceId: 'book', itemId: 'estante_livros', gridX: 4, gridY: 0, rotation: 0 },
          { instanceId: 'tv', itemId: 'tv_retro', gridX: 6, gridY: 0, rotation: 0 },
          { instanceId: 'pc', itemId: 'pc_setup', gridX: 9, gridY: 0, rotation: 0 },
          { instanceId: 'pc_ch', itemId: 'cadeira_madeira', gridX: 9, gridY: 1, rotation: 0 },
          { instanceId: 'rug', itemId: 'tapete_cozy', gridX: 4, gridY: 2, rotation: 0 },
          { instanceId: 'sofa', itemId: 'sofa_cozy', gridX: 4, gridY: 4, rotation: 0 },
          { instanceId: 'tbl', itemId: 'mesa_madeira', gridX: 8, gridY: 5, rotation: 0 },
          { instanceId: 'ch1', itemId: 'cadeira_madeira', gridX: 8, gridY: 4, rotation: 0 },
          { instanceId: 'plant', itemId: 'planta_vaso', gridX: 0, gridY: 7, rotation: 0 },
          { instanceId: 'lamp', itemId: 'abajur_chao', gridX: 11, gridY: 7, rotation: 0 },
        ];
        decor.forEach((d) => this.placeFurnitureItem(d));

        // Compact cozy kitchen counter in NPC apartment
        const npcKitchen = this.add
          .rectangle(0.3 * TILE, 4.8 * TILE, 2.4 * TILE, 0.9 * TILE, 0x8b5a3c)
          .setStrokeStyle(1, 0x3e2226)
          .setOrigin(0, 0)
          .setDepth(5.6 * TILE);
        const npcStove = this.add
          .rectangle(1.6 * TILE, 4.9 * TILE, 0.9 * TILE, 0.7 * TILE, 0x3b4252)
          .setStrokeStyle(1, 0x1e2136)
          .setOrigin(0, 0)
          .setDepth(5.65 * TILE);
        this.entityLayer.add([npcKitchen, npcStove]);
        this.solidBoxes.push({ minX: 0.3, maxX: 2.7, minY: 4.8, maxY: 5.7 });

        // Wardrobe in NPC house so player can change clothes anytime
        const wardrobe = this.add
          .image(0.2 * TILE, 2.7 * TILE, 'furn_wardrobe')
          .setOrigin(0, 0)
          .setDepth(4.1 * TILE)
          .setInteractive({ useHandCursor: true });
        this.entityLayer.add(wardrobe);
        this.solidBoxes.push({ minX: 0.2, maxX: 1.5, minY: 2.8, maxY: 4.1 });
        const openWardrobe = () => EventBus.emit(GameEvents.OPEN_AVATAR_CUSTOMIZER);
        wardrobe.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
          if (isInputFocused) return;
          if (ptr.leftButtonDown()) openWardrobe();
        });
        this.interactables.push({
          x: 1.8,
          y: 3.6,
          radius: 1.5,
          prompt:
            currentLang === 'pt-BR'
              ? '[Espaço / Clicar] Armário (Trocar de Roupa)'
              : '[Space / Click] Wardrobe (Change Outfit)',
          onInteract: openWardrobe,
        });
        // Unique NPC schedule: only inside their home after their curfew/closing time
        const homeStart =
          npcId === 'marina'
            ? 1080
            : npcId === 'leo'
            ? 1110
            : npcId === 'lucas'
            ? 1290
            : npcId === 'maya'
            ? 1260
            : npcId === 'sofia'
            ? 1240
            : 1230;
        if (timeMinutes >= homeStart) {
          this.spawnNpc(npcId, cols / 2, rows / 2);
        }
        this.addIndoorXmasTree(cols - 1.2, rows - 1.4);
      }

      private addIndoorXmasTree(gx: number, gy: number) {
        if (!CHRISTMAS_THEME) return;
        const xt = this.add
          .image(gx * TILE, gy * TILE, 'xmas_tree')
          .setOrigin(0.5, 0.92)
          .setScale(0.82)
          .setDepth(gy * TILE);
        this.entityLayer.add(xt);
        this.solidBoxes.push({ minX: gx - 0.55, maxX: gx + 0.55, minY: gy - 0.45, maxY: gy + 0.15 });
      }

      public markNestCollected(_nestIdx: number) {
        for (let i = 0; i < 6; i++) {
          eggsCollectedNests.add(i);
          this.coopNestSprites[i]?.setTexture('nest_empty');
        }
      }

      public loadLocation(loc: GameLocation, spawnFrom?: GameLocation) {
        currentLocation = loc;
        doorCooldown = 0.85;
        this.input?.keyboard?.resetKeys();
        EventBus.emit(GameEvents.LOCATION_CHANGED, loc);
        if (smokeTimer) {
          smokeTimer.remove(false);
          smokeTimer = null;
        }

        this.worldLayer.removeAll(true);
        // Detach persistent player objects before destroying previous location entities!
        this.entityLayer.remove(
          [this.playerShadow, this.playerSprite, this.heldItemSprite, this.playerBubbleBg, this.playerBubbleTxt],
          false,
        );
        this.entityLayer.removeAll(true);
        this.entityLayer.add([this.playerShadow, this.playerSprite, this.heldItemSprite, this.playerBubbleBg, this.playerBubbleTxt]);

        this.solidBoxes = [];
        this.doorTriggers = [];
        this.interactables = [];
        this.npcs = [];
        this.farmAnimals = [];
        this.choppableTrees = [];
        this.coffeeGateSprites = [];
        this.cafeTableSprites = [];
        this.coopNestSprites = [];
        this.introDoorGuide = [];

        if (loc === 'room') {
          this.mapCols = APT_COLS;
          this.mapRows = APT_ROWS;
          const floorKey =
            currentFloor === 'madeira_escura'
              ? 'wood_dark'
              : currentFloor === 'xadrez_retro' || currentFloor === 'marmore'
              ? 'tile_floor'
              : 'wood_light';
          const wallDef = SURFACE_CATALOG.find((s) => s.kind === 'wall' && s.styleId === currentWall);
          this.drawInteriorRoom(this.mapCols, this.mapRows, floorKey, wallDef?.primaryColor || '#cfc5cd');

          const doorX = Math.floor(this.mapCols / 2);
          const mat = this.add
            .rectangle(doorX * TILE, (this.mapRows - 1) * TILE + 6, TILE, 10, 0xab6527)
            .setStrokeStyle(1, 0x3e2226)
            .setOrigin(0, 0);
          this.worldLayer.add(mat);
          this.doorTriggers.push({ x: doorX + 0.5, y: this.mapRows - 0.45, radius: 0.78, target: 'town' });

          // Pixel-art bouncing pointer & sign pointing directly at the door until opened
          if (!introCompleted && !introGuestsSpawned) {
            const cx = (doorX + 0.5) * TILE;
            const cy = (this.mapRows - 1) * TILE + 11;

            const glowRing = this.add
              .rectangle(cx, cy, TILE + 8, 14, 0xfae078, 0.45)
              .setStrokeStyle(1, 0xfae078, 0.9)
              .setDepth(6500);
            this.tweens.add({
              targets: glowRing,
              alpha: { from: 0.35, to: 0.85 },
              duration: 600,
              yoyo: true,
              repeat: -1,
            });

            const arrow = this.add.graphics().setDepth(6501);
            // Crisp pixel-art downward arrow (dark #3e2226 outline + #fae078 gold fill)
            arrow.fillStyle(0x3e2226, 1);
            arrow.fillRect(cx - 3, cy - 22, 6, 8);
            arrow.fillRect(cx - 7, cy - 15, 14, 3);
            arrow.fillRect(cx - 5, cy - 12, 10, 3);
            arrow.fillRect(cx - 3, cy - 9, 6, 3);
            arrow.fillRect(cx - 1, cy - 6, 2, 2);

            arrow.fillStyle(0xfae078, 1);
            arrow.fillRect(cx - 2, cy - 21, 4, 8);
            arrow.fillRect(cx - 5, cy - 14, 10, 2);
            arrow.fillRect(cx - 3, cy - 12, 6, 2);
            arrow.fillRect(cx - 1, cy - 10, 2, 3);

            const signBg = this.add
              .rectangle(cx, cy - 30, 42, 13, 0xf5eedc)
              .setStrokeStyle(1, 0x3e2226)
              .setDepth(6501);
            const signTxt = this.add
              .text(cx, cy - 30, currentLang === 'pt-BR' ? 'PORTA' : 'DOOR', {
                fontFamily: 'Silkscreen, monospace',
                fontSize: '8px',
                color: '#3e2226',
              })
              .setOrigin(0.5, 0.5)
              .setResolution(2)
              .setDepth(6502);

            this.tweens.add({
              targets: [arrow, signBg, signTxt],
              y: '-=4',
              duration: 520,
              ease: 'Sine.easeInOut',
              yoyo: true,
              repeat: -1,
            });

            this.entityLayer.add([glowRing, arrow, signBg, signTxt]);
            this.introDoorGuide.push(glowRing, arrow, signBg, signTxt);
          }

          // Bed (vertical, headboard at top)
          const bed = this.add.image(1 * TILE, 0.3 * TILE, 'furn_bed').setOrigin(0, 0).setDepth(2 * TILE);
          this.addIndoorXmasTree(12.2, 1.8);
          this.entityLayer.add(bed);
          this.solidBoxes.push({ minX: 1.1, maxX: 2.9, minY: 0.4, maxY: 2.2 });
          this.interactables.push({
            x: 2.5,
            y: 1.8,
            radius: 1.45,
            prompt: TEXT[currentLang].promptSleep,
            onInteract: () => {
              if (isSleeping) return;
              isSleeping = true;
              sleepTimer = 2.6;
              EventBus.emit(GameEvents.SLEEP_IN_BED);
            },
          });

          // Pre-furnished cozy apartment items
          STARTER_APT_FURNITURE.forEach((f) => this.placeFurnitureItem(f));

          // Cozy Kitchen Area (Counters, Stove, Sink & Fridge) on right side
          const kCounter = this.add
            .rectangle(14.5 * TILE, 4.8 * TILE, 3.6 * TILE, 1.0 * TILE, 0xa86c43)
            .setStrokeStyle(1, 0x3e2226)
            .setOrigin(0, 0)
            .setDepth(5.8 * TILE);
          const kSink = this.add
            .rectangle(14.8 * TILE, 4.95 * TILE, 1.0 * TILE, 0.7 * TILE, 0xcfd8e3)
            .setStrokeStyle(1, 0x5f5a75)
            .setOrigin(0, 0)
            .setDepth(5.85 * TILE);
          const kStove = this.add
            .rectangle(16.4 * TILE, 4.95 * TILE, 1.3 * TILE, 0.7 * TILE, 0x3b4252)
            .setStrokeStyle(1, 0x1e2136)
            .setOrigin(0, 0)
            .setDepth(5.85 * TILE);
          const kFridge = this.add
            .rectangle(18.3 * TILE, 4.3 * TILE, 1.2 * TILE, 1.5 * TILE, 0xe8edf2)
            .setStrokeStyle(1, 0x5f5a75)
            .setOrigin(0, 0)
            .setDepth(5.9 * TILE);
          this.entityLayer.add([kCounter, kSink, kStove, kFridge]);
          this.solidBoxes.push({ minX: 14.5, maxX: 19.5, minY: 4.4, maxY: 5.8 });

          this.playerX = spawnFrom === 'town' ? doorX + 0.5 : 6.5;
          this.playerY = spawnFrom === 'town' ? this.mapRows - 1.5 : 6.5;
        } else if (loc === 'town') {
          this.mapCols = TOWN_COLS;
          this.mapRows = TOWN_ROWS;

          // 76x64 World: Top Countryside + Rural Road -> Separate City District (CY = 18)
          const CY = 18;
          const bakedKey = 'town_ground_baked';
          const bakedW = this.mapCols * TILE;
          const bakedH = this.mapRows * TILE;
          if (this.textures.exists(bakedKey)) {
            this.textures.remove(bakedKey);
          }
          const bakedTex = this.textures.createCanvas(bakedKey, bakedW, bakedH);
          const bCtx = bakedTex?.getContext();
          if (bCtx) {
            bCtx.imageSmoothingEnabled = false;
            const tileSourceCache = new Map<string, CanvasImageSource>();
            const getTileSource = (key: string) => {
              let src = tileSourceCache.get(key);
              if (!src) {
                src = this.textures.get(key).getSourceImage() as CanvasImageSource;
                tileSourceCache.set(key, src);
              }
              return src;
            };
            for (let gy = 0; gy < this.mapRows; gy++) {
              for (let gx = 0; gx < this.mapCols; gx++) {
                let tex = 'grass_0';
                if (
                  (gy >= 16 + CY && gy <= 18 + CY) ||
                  (gx >= 2 && gx <= 3 && gy >= 19 + CY && gy <= 58) ||
                  (gy >= 57 && gy <= 58 && gx >= 4 && gx <= 70) ||
                  (gx >= 69 && gx <= 70 && gy >= 19 + CY && gy <= 58) ||
                  // East road branch north from main road to the Radio Station (top-right) and west to Agro-Research Center (top-middle)
                  (gx >= 81 && gx <= 82 && gy >= 11 && gy <= 15 + CY) ||
                  (gy >= 11 && gy <= 12 && gx >= 43 && gx <= 82)
                ) {
                  tex = gy >= 16 + CY && gy <= 18 + CY && (gx === 14 || gx === 27 || gx === 40) ? 'crosswalk' : 'road';
                } else if (
                  (gy >= 14 + CY && gy <= 15 + CY) ||
                  (gy >= 19 + CY && gy <= 21 + CY) ||
                  (gx >= 26 && gx <= 29 && gy >= 8 + CY && gy <= 28 + CY) ||
                  // Full sidewalks along the bottom loop road (Sadia -> Hospital -> School -> East connector)
                  (gx === 1 && gy >= 19 + CY && gy <= 59) ||
                  (gx === 4 && gy >= 19 + CY && gy <= 56) ||
                  (gy === 56 && gx >= 5 && gx <= 68) ||
                  (gy === 59 && gx >= 1 && gx <= 71) ||
                  (gx === 68 && gy >= 19 + CY && gy <= 56) ||
                  (gx === 71 && gy >= 19 + CY && gy <= 59) ||
                  // Sidewalks along the road to the Radio Station (top-right) & Agro-Research Center (top-middle)
                  (gx === 80 && gy >= 13 && gy <= 15 + CY) ||
                  (gx === 83 && gy >= 10 && gy <= 15 + CY) ||
                  (gy === 10 && gx >= 43 && gx <= 83) ||
                  (gy === 13 && gx >= 43 && gx <= 80)
                ) {
                  tex = 'sidewalk';
                } else if (
                  (gx >= 27 && gx <= 28 && gy >= 14 && gy <= 14 + CY) ||
                  (gy >= 14 && gy <= 15 && gx >= 10 && gx <= 28) ||
                  (gx >= 10 && gx <= 11 && gy >= 12 && gy <= 14) ||
                  // Branch of rural dirt road leading directly up to the Coffee Field Gate (gx=18..19, gy=6..14)
                  (gx >= 18 && gx <= 19 && gy >= 6 && gy <= 14) ||
                  // Rural dirt road from east end of town out to Mirror Lake Park!
                  (gy >= 38 && gy <= 39 && gx >= 69 && gx <= 76) ||
                  (gx >= 75 && gx <= 76 && gy >= 39 && gy <= 44) ||
                  // Rural dirt road leading to Family Farm (next to School, below Mirror Lake) & yard paths
                  (gy >= 55 && gy <= 56 && gx >= 71 && gx <= 80) ||
                  (gx >= 74 && gx <= 75 && gy >= 54 && gy <= 56) ||
                  (gx >= 79 && gx <= 80 && gy >= 54 && gy <= 56)
                ) {
                  // Rural dirt country road winding up to Mayor's Farm & out to Mirror Lake
                  tex = 'country_road';
                } else {
                  const h = Math.abs((gx * 37 + gy * 17) % 11);
                  tex = h === 0 ? 'grass_2' : h < 4 ? 'grass_1' : 'grass_0';
                }
                bCtx.drawImage(getTileSource(tex), gx * TILE, gy * TILE, TILE, TILE);
                if (tex.startsWith('grass_')) {
                  if (currentSeason === 'Verão') {
                    bCtx.fillStyle = 'rgba(250, 204, 21, 0.18)';
                    bCtx.fillRect(gx * TILE, gy * TILE, TILE, TILE);
                  } else if (currentSeason === 'Outono') {
                    bCtx.fillStyle = 'rgba(217, 119, 6, 0.45)';
                    bCtx.fillRect(gx * TILE, gy * TILE, TILE, TILE);
                    if ((gx * 17 + gy * 29) % 13 === 0) {
                      bCtx.fillStyle = (gx + gy) % 2 === 0 ? '#ea580c' : '#fbbf24';
                      bCtx.fillRect(gx * TILE + 4, gy * TILE + 5, 4, 3);
                    }
                  } else if (currentSeason === 'Inverno') {
                    bCtx.fillStyle = 'rgba(241, 247, 252, 0.78)';
                    bCtx.fillRect(gx * TILE, gy * TILE, TILE, TILE);
                    if ((gx * 23 + gy * 13) % 11 === 0) {
                      bCtx.fillStyle = 'rgba(255, 255, 255, 0.9)';
                      bCtx.fillRect(gx * TILE + 4, gy * TILE + 5, 6, 4);
                    }
                  } else if (currentSeason === 'Primavera' && (gx * 19 + gy * 31) % 15 === 0) {
                    bCtx.fillStyle = (gx + gy) % 2 === 0 ? '#f472b6' : '#fef08a';
                    bCtx.fillRect(gx * TILE + 5, gy * TILE + 6, 3, 3);
                  }
                }
              }
            }
            // Christmas test overlay: soft snowy blanket across Yarville (revert cleanly via CHRISTMAS_THEME = false)
            if (CHRISTMAS_THEME && bCtx) {
              bCtx.fillStyle = 'rgba(235, 246, 255, 0.44)';
              bCtx.fillRect(0, 0, bakedW, bakedH);
            }
            bakedTex?.refresh();
            this.worldLayer.add(this.add.image(0, 0, bakedKey).setOrigin(0, 0));

            if (CHRISTMAS_THEME) {
              // Giant centerpiece public Christmas Tree in the open plaza below the central sidewalk (between Sanduba parking & Hospital)
              const px = 27.5 * TILE;
              const py = 48.2 * TILE;

              const giantTree = this.add
                .image(px, py, 'xmas_tree_giant')
                .setOrigin(0.5, 0.92)
                .setDepth(py);
              this.entityLayer.add(giantTree);
              this.solidBoxes.push({ minX: 26.5, maxX: 28.5, minY: 46.8, maxY: 48.3 });

              // Two cozy snowmen flanking the giant tree (not scattered on the street)
              const snowmen: Array<[number, number]> = [
                [24.9, 48.0],
                [30.1, 48.0],
              ];
              for (const [sx, sy] of snowmen) {
                const sm = this.add
                  .image(sx * TILE, sy * TILE, 'xmas_snowman')
                  .setOrigin(0.5, 0.9)
                  .setDepth(sy * TILE);
                this.entityLayer.add(sm);
              }

              // Twinkling Christmas garland lights along main avenue sidewalk
              const lightColors = [0xef4444, 0xfde047, 0x22c55e, 0x38bdf8];
              for (let lx = 8; lx <= 78; lx += 2) {
                const col = lightColors[lx % lightColors.length];
                const bulb = this.add
                  .rectangle(lx * TILE, (14.4 + CY) * TILE, 3, 3, col)
                  .setDepth(500);
                this.worldLayer.add(bulb);
                this.tweens.add({
                  targets: bulb,
                  alpha: { from: 0.35, to: 1 },
                  duration: 500 + (lx % 5) * 180,
                  yoyo: true,
                  repeat: -1,
                });
              }
            }
          }

          const buildings: Array<{ gx: number; gy: number; w: number; h: number; tex: string; target: GameLocation }> = [
            { gx: 10, gy: 10 + CY, w: 4, h: 3, tex: 'bldg_apt', target: 'room' },
            { gx: 18, gy: 10 + CY, w: 6, h: 3, tex: 'bldg_store', target: 'supermarket' },
            { gx: 31, gy: 10 + CY, w: 5, h: 3, tex: 'bldg_cafe', target: 'cafeteria' },
            { gx: 39, gy: 9 + CY, w: 5, h: 4, tex: 'bldg_office', target: 'office' },
            { gx: 47, gy: 10 + CY, w: 4, h: 3, tex: 'bldg_post', target: 'post_office' },
            { gx: 53, gy: 10 + CY, w: 5, h: 3, tex: 'bldg_library', target: 'library' },
            { gx: 60, gy: 10 + CY, w: 4, h: 3, tex: 'bldg_tailor', target: 'tailor_shop' },
            { gx: 66, gy: 10 + CY, w: 4, h: 3, tex: 'bldg_construction', target: 'construction_shop' },
            { gx: 73, gy: 9 + CY, w: 6, h: 4, tex: 'bldg_townhall', target: 'town_hall_1' },
            { gx: 10, gy: 23 + CY, w: 3, h: 3, tex: 'bldg_npc_0', target: 'npc_house_bento' },
            { gx: 18, gy: 23 + CY, w: 4, h: 3, tex: 'bldg_npc_1', target: 'npc_house_marina' },
            { gx: 31, gy: 23 + CY, w: 5, h: 3, tex: 'bldg_npc_2', target: 'npc_house_clara' },
            { gx: 39, gy: 23 + CY, w: 4, h: 3, tex: 'bldg_npc_3', target: 'npc_house_lucas' },
            { gx: 47, gy: 23 + CY, w: 4, h: 3, tex: 'bldg_npc_1', target: 'npc_house_maya' },
            { gx: 53, gy: 23 + CY, w: 5, h: 3, tex: 'bldg_npc_2', target: 'npc_house_leo' },
            { gx: 59, gy: 23 + CY, w: 4, h: 3, tex: 'bldg_npc_3', target: 'npc_house_sofia' },
            { gx: 64, gy: 23 + CY, w: 3, h: 3, tex: 'bldg_npc_0', target: 'npc_house_gina' },
          ];

          // Reusable delicate Christmas exterior decorator matching the giant central tree
          const addDelicateBuildingXmasDecor = (
            bLeft: number,
            bTop: number,
            bW: number,
            bBottom: number,
            seed: number,
          ) => {
            if (!CHRISTMAS_THEME) return;
            const roofDepth = bBottom + 10;
            const g = this.add.graphics().setDepth(roofDepth);

            // 1. Organic scalloped snow drift along the roof (layered shadow + body + highlight)
            g.fillStyle(0xcbd5e1, 0.85);
            g.fillRect(bLeft + 2, bTop + 4, bW - 4, 3);
            for (let sx = bLeft + 4; sx < bLeft + bW - 4; sx += 7) {
              const wave = Math.sin((sx + seed * 11) * 0.25) > 0 ? 2 : 1;
              g.fillRect(sx, bTop + 6, 5, wave);
            }
            g.fillStyle(0xf1f5f9, 0.96);
            g.fillRect(bLeft + 2, bTop + 1, bW - 4, 4);
            for (let sx = bLeft + 3; sx < bLeft + bW - 5; sx += 6) {
              const drop = (sx + seed * 5) % 12 < 6 ? 2 : 1;
              g.fillRect(sx, bTop + 4, 4, drop);
            }
            g.fillStyle(0xffffff, 0.98);
            g.fillRect(bLeft + 3, bTop + 1, bW - 6, 2);

            // Tiny delicate icicles hanging beneath the snow eaves
            for (let ix = bLeft + 8; ix < bLeft + bW - 8; ix += 14) {
              const h = (ix + seed) % 3 === 0 ? 4 : 3;
              g.fillStyle(0xe0f2fe, 0.9);
              g.fillRect(ix, bTop + 7, 1, h);
              g.fillStyle(0xffffff, 0.95);
              g.fillRect(ix, bTop + 7, 1, 1);
            }

            // 2. Draped evergreen pine garland across the eaves (curved swags!)
            const eaveY = bTop + 16;
            const numSwags = Math.max(2, Math.round(bW / 24));
            const swagW = (bW - 6) / numSwags;
            for (let s = 0; s < numSwags; s++) {
              const x0 = bLeft + 3 + s * swagW;
              for (let dx = 0; dx <= swagW; dx += 1) {
                const t = dx / swagW;
                const sag = Math.sin(t * Math.PI) * 3.2;
                const gx = Math.round(x0 + dx);
                const gy = Math.round(eaveY + sag);
                g.fillStyle(0x0f3d21, 0.95);
                g.fillRect(gx, gy - 1, 1, 3);
                g.fillStyle(0x166534, 0.95);
                g.fillRect(gx, gy, 1, 2);
                if (dx % 3 === 0) {
                  g.fillStyle(0x22c55e, 0.85);
                  g.fillRect(gx, gy, 1, 1);
                }
              }
              if (s > 0) {
                const bx = Math.round(x0);
                g.fillStyle(0xdc2626, 0.95);
                g.fillRect(bx - 2, eaveY - 1, 4, 2);
                g.fillStyle(0xfef08a, 0.9);
                g.fillRect(bx, eaveY, 1, 1);
              }
            }

            // 3. Delicate 2x2 twinkling fairy lights nestled in the garland
            const eveColors = [0xfef08a, 0xef4444, 0x38bdf8, 0x4ade80];
            for (let i = 0; i < numSwags * 2; i++) {
              const t = (i + 0.5) / (numSwags * 2);
              const bx = bLeft + 4 + t * (bW - 8);
              const localT = (t * numSwags) % 1;
              const by = eaveY + Math.sin(localT * Math.PI) * 3.2 + 1;
              const col = eveColors[(i + seed) % eveColors.length];
              const bulb = this.add.rectangle(bx, by, 2, 2, col).setDepth(roofDepth + 2);
              this.entityLayer.add(bulb);
              this.tweens.add({
                targets: bulb,
                alpha: { from: 0.3, to: 1 },
                duration: 520 + ((i * 97 + seed * 43) % 5) * 160,
                yoyo: true,
                repeat: -1,
              });
            }

            // 4. Delicate layered pixel-art Christmas Wreath centered on the front door
            const wx = Math.round(bLeft + bW / 2);
            const wy = Math.round(bBottom - 9);
            g.fillStyle(0x0f3d21, 1);
            g.fillRect(wx - 4, wy - 3, 8, 6);
            g.fillRect(wx - 3, wy - 4, 6, 8);
            g.fillStyle(0x166534, 1);
            g.fillRect(wx - 3, wy - 2, 6, 4);
            g.fillRect(wx - 2, wy - 3, 4, 6);
            g.fillStyle(0x22c55e, 1);
            g.fillRect(wx - 3, wy - 1, 1, 1);
            g.fillRect(wx + 2, wy - 1, 1, 1);
            g.fillRect(wx - 1, wy - 3, 1, 1);
            g.fillRect(wx + 1, wy + 2, 1, 1);
            g.fillStyle(0x6b3e2e, 1);
            g.fillRect(wx - 1, wy - 1, 2, 2);
            g.fillStyle(0xef4444, 1);
            g.fillRect(wx - 3, wy + 1, 1, 1);
            g.fillRect(wx + 2, wy + 1, 1, 1);
            g.fillRect(wx + 2, wy - 2, 1, 1);
            g.fillStyle(0xdc2626, 1);
            g.fillRect(wx - 2, wy - 4, 4, 2);
            g.fillStyle(0xef4444, 1);
            g.fillRect(wx - 2, wy - 4, 1, 1);
            g.fillRect(wx + 1, wy - 4, 1, 1);
            g.fillStyle(0xfef08a, 1);
            g.fillRect(wx, wy - 3, 1, 1);

            // Subtle snow pillows tucked at the bottom corners of the building
            g.fillStyle(0xe2e8f0, 0.78);
            g.fillRect(bLeft - 1, bBottom - 2, 6, 3);
            g.fillRect(bLeft + bW - 5, bBottom - 2, 6, 3);
            g.fillStyle(0xffffff, 0.9);
            g.fillRect(bLeft, bBottom - 3, 4, 2);
            g.fillRect(bLeft + bW - 4, bBottom - 3, 4, 2);

            this.entityLayer.add(g);
          };

          // Clean sidewalks wrapping neatly around houses right up to every front door + flower gardens!
          for (const b of buildings) {
            const doorCx = Math.floor(b.gx + b.w / 2);
            const doorFrontY = b.gy + b.h;
            if (b.gy < 16 + CY) {
              for (let sy = doorFrontY; sy <= 14 + CY; sy++) {
                this.worldLayer.add(this.add.image((doorCx - 1) * TILE, sy * TILE, 'sidewalk').setOrigin(0, 0));
                this.worldLayer.add(this.add.image(doorCx * TILE, sy * TILE, 'sidewalk').setOrigin(0, 0));
              }
            } else {
              const sideX = b.gx - 1;
              for (let sy = 21 + CY; sy <= doorFrontY; sy++) {
                this.worldLayer.add(this.add.image(sideX * TILE, sy * TILE, 'sidewalk').setOrigin(0, 0));
              }
              for (let sx = sideX; sx <= doorCx; sx++) {
                this.worldLayer.add(this.add.image(sx * TILE, doorFrontY * TILE, 'sidewalk').setOrigin(0, 0));
              }
              for (let fx = b.gx; fx < b.gx + b.w; fx++) {
                this.worldLayer.add(this.add.image(fx * TILE, (b.gy - 1) * TILE, 'grass_2').setOrigin(0, 0));
                if (CHRISTMAS_THEME) {
                  this.worldLayer.add(
                    this.add.rectangle(fx * TILE, (b.gy - 1) * TILE, TILE, TILE, 0xebf6ff, 0.44).setOrigin(0, 0),
                  );
                }
              }
            }
            const mat = this.add
              .rectangle((b.gx + b.w / 2) * TILE - 8, doorFrontY * TILE + 1, 16, 6, 0xab6527)
              .setStrokeStyle(1, 0x3e2226)
              .setOrigin(0, 0);
            this.worldLayer.add(mat);

            addDelicateBuildingXmasDecor(
              b.gx * TILE,
              b.gy * TILE,
              b.w * TILE,
              (b.gy + b.h) * TILE,
              b.gx + b.gy * 3,
            );
          }

          // Pixel-Art Signs outside all Commercial Buildings in town
          const commercialSigns: Array<{ gx: number; tex: string }> = [
            { gx: 23.5, tex: 'sign_market' },
            { gx: 35.5, tex: 'sign_cafe' },
            { gx: 43.5, tex: 'sign_office' },
            { gx: 50.5, tex: 'sign_post' },
            { gx: 57.5, tex: 'sign_library' },
            { gx: 63.5, tex: 'sign_tailor' },
            { gx: 69.5, tex: 'sign_construction' },
            { gx: 79.2, tex: 'sign_townhall' },
          ];
          for (const cs of commercialSigns) {
            const signSpr = this.add
              .image(cs.gx * TILE, (13.6 + CY) * TILE, cs.tex)
              .setOrigin(0.5, 0.9)
              .setDepth((13.6 + CY) * TILE);
            this.entityLayer.add(signSpr);
            this.solidBoxes.push({ minX: cs.gx - 0.4, maxX: cs.gx + 0.4, minY: 13.2 + CY, maxY: 13.8 + CY });
          }

          // Mayor Matt & First Lady Well's Outskirts Farm (Top of the map, separated from city!)
          // 1. Farmhouse (enterable, gx: 3..7, gy: 3..6)
          const farmhouse = this.add.image(3 * TILE, 3 * TILE, 'bldg_farmhouse').setOrigin(0, 0).setDepth(6 * TILE);
          this.entityLayer.add(farmhouse);
          addDelicateBuildingXmasDecor(3 * TILE, 3 * TILE, 4 * TILE, 6 * TILE, 17);
          this.solidBoxes.push({ minX: 3.1, maxX: 6.9, minY: 3.5, maxY: 5.9 });
          this.doorTriggers.push({ x: 5.0, y: 6.1, radius: 0.78, target: 'farmhouse' });
          this.worldLayer.add(
            this.add.rectangle(4.5 * TILE, 6.0 * TILE + 1, 16, 6, 0xab6527).setStrokeStyle(1, 0x3e2226).setOrigin(0, 0)
          );

          // 2. Chicken Coop (enterable, gx: 8..11, gy: 3..5)
          const coop = this.add.image(8 * TILE, 3 * TILE, 'bldg_coop').setOrigin(0, 0).setDepth(5 * TILE);
          this.entityLayer.add(coop);
          addDelicateBuildingXmasDecor(8 * TILE, 3 * TILE, 3 * TILE, 5 * TILE, 29);
          this.solidBoxes.push({ minX: 8.1, maxX: 10.9, minY: 3.3, maxY: 4.9 });
          this.doorTriggers.push({ x: 9.5, y: 5.1, radius: 0.78, target: 'chicken_coop' });
          this.worldLayer.add(
            this.add.rectangle(9.0 * TILE, 5.0 * TILE + 1, 16, 6, 0xab6527).setStrokeStyle(1, 0x3e2226).setOrigin(0, 0)
          );

          // 3. Cow Barn (enterable, gx: 12..16, gy: 3..6)
          const barn = this.add.image(12 * TILE, 3 * TILE, 'bldg_barn').setOrigin(0, 0).setDepth(6 * TILE);
          this.entityLayer.add(barn);
          this.solidBoxes.push({ minX: 12.1, maxX: 15.9, minY: 3.5, maxY: 5.9 });
          this.doorTriggers.push({ x: 14.0, y: 6.1, radius: 0.78, target: 'cow_barn' });
          this.worldLayer.add(
            this.add.rectangle(13.5 * TILE, 6.0 * TILE + 1, 16, 6, 0xab6527).setStrokeStyle(1, 0x3e2226).setOrigin(0, 0)
          );

          // Dirt path connecting the 3 farm buildings to the farm gate (gy: 6..10)
          for (let px = 5; px <= 14; px++) {
            this.worldLayer.add(this.add.image(px * TILE, 6 * TILE, 'country_road').setOrigin(0, 0));
          }
          for (let py = 7; py <= 10; py++) {
            this.worldLayer.add(this.add.image(10 * TILE, py * TILE, 'country_road').setOrigin(0, 0));
            this.worldLayer.add(this.add.image(11 * TILE, py * TILE, 'country_road').setOrigin(0, 0));
          }

          // Real 16-bit Wooden Fence around NW Farm (gx: 2..16, gy: 2..11, gate at gx: 10..11, gy: 11)
          const addFenceTile = (fx: number, fy: number, kind: 'h' | 'v' | 'tl' | 'tr' | 'bl' | 'br') => {
            const fSpr = this.add.image(fx * TILE, fy * TILE, `fence_${kind}`).setOrigin(0, 0).setDepth((fy + 0.9) * TILE);
            this.entityLayer.add(fSpr);
            this.solidBoxes.push({ minX: fx + 0.1, maxX: fx + 0.9, minY: fy + 0.1, maxY: fy + 0.9 });
          };
          addFenceTile(2, 2, 'tl');
          addFenceTile(16, 2, 'tr');
          addFenceTile(2, 11, 'bl');
          addFenceTile(16, 11, 'br');
          for (let fx = 3; fx <= 15; fx++) {
            addFenceTile(fx, 2, 'h');
            if (fx !== 10 && fx !== 11) addFenceTile(fx, 11, 'h');
          }
          for (let fy = 3; fy <= 10; fy++) {
            addFenceTile(2, fy, 'v');
            addFenceTile(16, fy, 'v');
          }

          // =========================================================================
          // SPORTS & RECREATION BEHIND THE SHOPS (gy: 19..25, north of shops at gy=27..31)
          // =========================================================================

          // 1. Small Kids' Football Field (gx: 33..45, gy: 19..25) - completely walkable, no interaction
          for (let fx = 33; fx <= 45; fx++) {
            const stripeColor = CHRISTMAS_THEME
              ? fx % 2 === 0
                ? 0x7cb083
                : 0x89bc90
              : fx % 2 === 0
              ? 0x469848
              : 0x52a854;
            this.worldLayer.add(
              this.add.rectangle(fx * TILE, 19 * TILE, TILE, 7 * TILE, stripeColor).setOrigin(0, 0)
            );
          }
          if (CHRISTMAS_THEME) {
            // Delicate layered snow mounds/drifts resting softly on the frosted green pitch
            const snowMounds = this.add.graphics();
            const drifts: Array<[number, number, number, number]> = [
              [34.3, 19.9, 26, 11], // top-left corner drift
              [35.2, 20.1, 14, 7],
              [44.2, 19.8, 28, 12], // top-right corner drift
              [43.1, 20.2, 13, 6],
              [34.6, 25.0, 24, 10], // bottom-left corner drift
              [44.0, 24.9, 30, 12], // bottom-right corner drift
              [38.8, 19.6, 20, 8],  // north touchline drift
              [40.6, 25.3, 22, 9],  // south touchline drift
              [36.8, 22.8, 16, 7],  // small delicate mid-left drift
              [42.1, 21.7, 15, 6],  // small delicate mid-right drift
            ];
            for (const [dx, dy, dw, dh] of drifts) {
              const mx = dx * TILE;
              const my = dy * TILE;
              // Soft cool blue-gray shadow underneath each snow mound
              snowMounds.fillStyle(0xcbd5e1, 0.72);
              snowMounds.fillEllipse(mx, my + 2, dw, dh);
              // Crisp white snow body
              snowMounds.fillStyle(0xf1f5f9, 0.92);
              snowMounds.fillEllipse(mx, my, dw - 2, dh - 1);
              // Delicate sunlit snow crest highlight
              snowMounds.fillStyle(0xffffff, 0.95);
              snowMounds.fillEllipse(mx - 1, my - dh * 0.14, dw * 0.58, dh * 0.48);
            }
            this.worldLayer.add(snowMounds);
            // Red/white candy-cane corner flags
            for (const [cx, cy] of [
              [33.4, 19.4],
              [45.6, 19.4],
              [33.4, 25.6],
              [45.6, 25.6],
            ]) {
              const flagPole = this.add.rectangle(cx * TILE, cy * TILE, 2, 10, 0xffffff).setDepth(cy * TILE);
              const flagTop = this.add.rectangle(cx * TILE + 3, cy * TILE - 3, 5, 4, 0xef4444).setDepth(cy * TILE + 1);
              this.entityLayer.add([flagPole, flagTop]);
            }
          }
          const pitchGfx = this.add.graphics();
          pitchGfx.lineStyle(1.5, 0xf4f7f2, 0.9);
          // Outer boundary
          pitchGfx.strokeRect(33.4 * TILE, 19.4 * TILE, 12.2 * TILE, 6.2 * TILE);
          // Halfway line & center circle
          pitchGfx.lineBetween(39.5 * TILE, 19.4 * TILE, 39.5 * TILE, 25.6 * TILE);
          pitchGfx.strokeCircle(39.5 * TILE, 22.5 * TILE, 1.3 * TILE);
          pitchGfx.fillStyle(0xf4f7f2, 0.95);
          pitchGfx.fillCircle(39.5 * TILE, 22.5 * TILE, 2);
          // Left & right penalty boxes
          pitchGfx.strokeRect(33.4 * TILE, 20.8 * TILE, 1.8 * TILE, 3.4 * TILE);
          pitchGfx.strokeRect(43.8 * TILE, 20.8 * TILE, 1.8 * TILE, 3.4 * TILE);
          this.worldLayer.add(pitchGfx);
          // Small goal nets on left & right ends
          const leftGoal = this.add.rectangle(33.15 * TILE, 21.5 * TILE, 6, 2 * TILE, 0xeef3f6, 0.45)
            .setStrokeStyle(1.5, 0xffffff)
            .setOrigin(0, 0)
            .setDepth(23.5 * TILE);
          const rightGoal = this.add.rectangle(45.5 * TILE, 21.5 * TILE, 6, 2 * TILE, 0xeef3f6, 0.45)
            .setStrokeStyle(1.5, 0xffffff)
            .setOrigin(0, 0)
            .setDepth(23.5 * TILE);
          // Small football at center spot
          const ball = this.add.circle(39.5 * TILE, 22.5 * TILE, 3, 0xffffff)
            .setStrokeStyle(1, 0x222222)
            .setDepth(22.6 * TILE);
          this.entityLayer.add([leftGoal, rightGoal, ball]);

          // 2. Fenced Swimming Pool (gx: 49..60, gy: 19..25) - pay $2 for 1 hour swimming
          this.worldLayer.add(
            this.add.rectangle(50 * TILE, 20 * TILE, 10 * TILE, 5 * TILE, 0xd9d2c5).setOrigin(0, 0)
          );
          for (let wy = 21; wy <= 23; wy++) {
            for (let wx = 51; wx <= 58; wx++) {
              const key = wy === 21 ? 'water_edge' : 'water';
              this.worldLayer.add(this.add.image(wx * TILE, wy * TILE, key).setOrigin(0, 0));
            }
          }
          // Pool rim border & ladder accent
          const poolRim = this.add.rectangle(51 * TILE, 21 * TILE, 8 * TILE, 3 * TILE)
            .setStrokeStyle(1.5, 0xf5f2eb)
            .setOrigin(0, 0);
          this.worldLayer.add(poolRim);
          if (CHRISTMAS_THEME) {
            // Frosty winter sheen across the swimming pool + festive corner lights
            this.worldLayer.add(
              this.add.rectangle(51 * TILE, 21 * TILE, 8 * TILE, 3 * TILE, 0xe0f2fe, 0.42).setOrigin(0, 0)
            );
            const poolCols = [0xef4444, 0xfde047, 0x22c55e, 0x38bdf8];
            for (let lx = 50; lx <= 60; lx += 2) {
              const bTop = this.add.rectangle(lx * TILE, 19.2 * TILE, 3, 3, poolCols[lx % 4]).setDepth(600);
              const bBot = this.add.rectangle(lx * TILE, 25.2 * TILE, 3, 3, poolCols[(lx + 1) % 4]).setDepth(600);
              this.entityLayer.add([bTop, bBot]);
            }
          }
          this.solidBoxes.push({ minX: 51, maxX: 59, minY: 21, maxY: 24 });

          addFenceTile(49, 19, 'tl');
          addFenceTile(60, 19, 'tr');
          addFenceTile(49, 25, 'bl');
          addFenceTile(60, 25, 'br');
          for (let fx = 50; fx <= 59; fx++) {
            addFenceTile(fx, 19, 'h');
            if (fx !== 54 && fx !== 55) addFenceTile(fx, 25, 'h');
          }
          for (let fy = 20; fy <= 24; fy++) {
            addFenceTile(49, fy, 'v');
            addFenceTile(60, fy, 'v');
          }
          // Gated entrance at gx: 54..55, gy: 25 ($2 entry)
          const poolGate = this.add.rectangle(54 * TILE, 25.25 * TILE, 2 * TILE, 8, 0x9b5a25)
            .setStrokeStyle(1, 0x3e2226)
            .setOrigin(0, 0)
            .setDepth(25.9 * TILE);
          this.entityLayer.add(poolGate);
          this.solidBoxes.push({ minX: 54, maxX: 56, minY: 25.1, maxY: 25.9 });
          this.interactables.push({
            x: 55.0,
            y: 25.6,
            radius: 1.5,
            prompt: CHRISTMAS_THEME
              ? currentLang === 'pt-BR'
                ? '[Espaço] Piscina Municipal (Fechada)'
                : '[Space] Municipal Pool (Closed)'
              : currentLang === 'pt-BR'
                ? '[Espaço] Nadar na Piscina ($2 / 1h)'
                : '[Space] Swim in Pool ($2 / 1h)',
            onInteract: () => {
              if (CHRISTMAS_THEME) {
                EventBus.emit(
                  GameEvents.SHOW_TOAST,
                  currentLang === 'pt-BR'
                    ? 'A piscina municipal está fechada por conta do gelo nesta temporada de inverno!'
                    : 'The municipal pool is closed due to ice this winter season!',
                );
                return;
              }
              EventBus.emit(GameEvents.SWIM_IN_POOL);
            },
          });

          // 3. Paddle (Padel) Court (gx: 65..75, gy: 20..25) - glass/frame walls tight to court lines, open at both sides of the net
          this.worldLayer.add(
            this.add.rectangle(65 * TILE, 20 * TILE, 10 * TILE, 5 * TILE, 0x255a85).setOrigin(0, 0)
          );
          this.worldLayer.add(
            this.add.rectangle(65.5 * TILE, 20.4 * TILE, 9 * TILE, 4.2 * TILE, 0x2f74ab).setOrigin(0, 0)
          );
          const padelGfx = this.add.graphics();
          padelGfx.lineStyle(1.5, 0xf4f7f2, 0.92);
          padelGfx.strokeRect(65.5 * TILE, 20.4 * TILE, 9 * TILE, 4.2 * TILE);
          // Service lines & center service line
          padelGfx.lineBetween(67.8 * TILE, 20.4 * TILE, 67.8 * TILE, 24.6 * TILE);
          padelGfx.lineBetween(72.2 * TILE, 20.4 * TILE, 72.2 * TILE, 24.6 * TILE);
          padelGfx.lineBetween(67.8 * TILE, 22.5 * TILE, 72.2 * TILE, 22.5 * TILE);
          this.worldLayer.add(padelGfx);
          // Center net (leaves clearance at top/bottom openings so you can walk through either side)
          const padelNet = this.add.rectangle(70 * TILE - 1, 20.8 * TILE, 2, 3.4 * TILE, 0xe8eef2, 0.85)
            .setStrokeStyle(1, 0x263238)
            .setOrigin(0, 0)
            .setDepth(24.2 * TILE);
          this.entityLayer.add(padelNet);

          const addPadelWall = (wx: number, wy: number, ww: number, wh: number, depthY: number) => {
            const wall = this.add
              .rectangle(wx * TILE, wy * TILE, ww * TILE, wh * TILE, 0x8ed1ef, 0.78)
              .setStrokeStyle(1.5, 0x1e3547)
              .setOrigin(0, 0)
              .setDepth(depthY * TILE);
            this.entityLayer.add(wall);
            this.solidBoxes.push({ minX: wx, maxX: wx + ww, minY: wy, maxY: wy + wh });
          };
          // End walls tight along the baselines
          addPadelWall(65.2, 20.1, 0.3, 4.8, 24.9);
          addPadelWall(74.5, 20.1, 0.3, 4.8, 24.9);
          // Side walls tight along sidelines, open at x: 69.0..71.0 (both sides of the net)
          addPadelWall(65.2, 20.1, 3.8, 0.3, 20.4);
          addPadelWall(71.0, 20.1, 3.8, 0.3, 20.4);
          addPadelWall(65.2, 24.6, 3.8, 0.3, 24.9);
          addPadelWall(71.0, 24.6, 3.8, 0.3, 24.9);

          // 4. Sanduba Food Industry (Bottom-Left: gx: 5..16, gy: 49..56, clear of sidewalk at gy=56)
          const sadiaSpr = this.add.image(5 * TILE, 49 * TILE, 'bldg_sadia').setOrigin(0, 0).setDepth(56 * TILE);
          this.entityLayer.add(sadiaSpr);
          this.solidBoxes.push({ minX: 5.0, maxX: 16.0, minY: 50.8, maxY: 55.9 });
          this.worldLayer.add(
            this.add.rectangle(10.0 * TILE, 56.0 * TILE + 1, 16, 6, 0xab6527).setStrokeStyle(1, 0x3e2226).setOrigin(0, 0)
          );
          this.interactables.push({
            x: 10.5,
            y: 56.1,
            radius: 1.4,
            prompt: currentLang === 'pt-BR' ? '[Espaço] Entrar na Fábrica' : '[Space] Enter Factory',
            onInteract: () => {
              EventBus.emit(
                GameEvents.SHOW_TOAST,
                currentLang === 'pt-BR' ? 'Fechado até o Capítulo 2!' : 'Closed until Chapter 2!'
              );
            },
          });

          // 5. Radio Station (Top-Right: gx: 74..80, gy: 5..10) - white, green & blue with broadcast antenna
          const radioSpr = this.add.image(74 * TILE, 5 * TILE, 'bldg_radio').setOrigin(0, 0).setDepth(10 * TILE);
          this.entityLayer.add(radioSpr);
          this.solidBoxes.push({ minX: 74.3, maxX: 79.7, minY: 6.2, maxY: 9.9 });
          const radioBeacon = this.add.circle(74 * TILE + 78, 5 * TILE + 2, 2.5, 0x22c55e, 0.95).setDepth(11 * TILE);
          this.entityLayer.add(radioBeacon);
          this.tweens.add({
            targets: radioBeacon,
            alpha: 0.2,
            scale: 1.4,
            duration: 650,
            yoyo: true,
            repeat: -1,
          });
          this.worldLayer.add(
            this.add.rectangle(76.5 * TILE, 10.0 * TILE + 1, 16, 6, 0xab6527).setStrokeStyle(1, 0x3e2226).setOrigin(0, 0)
          );
          this.interactables.push({
            x: 77.0,
            y: 10.3,
            radius: 1.4,
            prompt: currentLang === 'pt-BR' ? '[Espaço] Entrar na Rádio' : '[Space] Enter Radio Station',
            onInteract: () => {
              EventBus.emit(
                GameEvents.SHOW_TOAST,
                currentLang === 'pt-BR' ? 'Fechado até o Capítulo 2!' : 'Closed until Chapter 2!'
              );
            },
          });

          // 6. Agro-Research & Swine Science Center (Top-Middle: gx: 43..54, gy: 4..10)
          const swineSpr = this.add.image(43 * TILE, 4 * TILE, 'bldg_swine_research').setOrigin(0, 0).setDepth(10 * TILE);
          this.entityLayer.add(swineSpr);
          this.solidBoxes.push({ minX: 43.25, maxX: 53.75, minY: 5.3, maxY: 9.9 });
          this.worldLayer.add(
            this.add.rectangle(48.0 * TILE, 10.0 * TILE + 1, 16, 6, 0xab6527).setStrokeStyle(1, 0x3e2226).setOrigin(0, 0)
          );
          this.interactables.push({
            x: 48.5,
            y: 10.3,
            radius: 1.4,
            prompt: currentLang === 'pt-BR' ? '[Espaço] Entrar no Centro de Pesquisa' : '[Space] Enter Research Center',
            onInteract: () => {
              EventBus.emit(
                GameEvents.SHOW_TOAST,
                currentLang === 'pt-BR' ? 'Disponível apenas no Capítulo 2!' : 'Only available in Chapter 2!'
              );
            },
          });

          // Fenced Pig Farm connected directly to the back of the Research Center (gx: 44..52, gy: 1..5)
          for (const [mx, my] of [[45, 3], [46, 3], [49, 2], [50, 3], [51, 3]]) {
            this.worldLayer.add(this.add.image(mx * TILE, my * TILE, 'tilled_soil').setOrigin(0, 0));
          }
          addFenceTile(44, 1, 'tl');
          addFenceTile(52, 1, 'tr');
          for (let fx = 45; fx <= 51; fx++) {
            addFenceTile(fx, 1, 'h');
          }
          for (let fy = 2; fy <= 5; fy++) {
            addFenceTile(44, fy, 'v');
            addFenceTile(52, fy, 'v');
          }
          // Wooden feeding trough inside pig pen
          const trough = this.add.rectangle(46 * TILE, 2.2 * TILE, 20, 7, 0x8b5a2b)
            .setStrokeStyle(1, 0x3e2226)
            .setOrigin(0, 0)
            .setDepth(2.6 * TILE);
          this.entityLayer.add(trough);
          this.solidBoxes.push({ minX: 46.0, maxX: 47.25, minY: 2.15, maxY: 2.65 });

          const pigSpots = [
            { x: 45.4, y: 3.4 },
            { x: 47.0, y: 4.0 },
            { x: 48.5, y: 2.9 },
            { x: 49.8, y: 4.1 },
            { x: 51.0, y: 3.2 },
          ];
          for (const ps of pigSpots) {
            const pDir: 'left' | 'right' = Math.random() < 0.5 ? 'left' : 'right';
            const pSpr = this.add
              .image(ps.x * TILE, ps.y * TILE, `pig_${pDir}`)
              .setOrigin(0.5, 0.85)
              .setDepth(ps.y * TILE);
            this.entityLayer.add(pSpr);
            this.farmAnimals.push({
              kind: 'pig',
              sprite: pSpr,
              x: ps.x,
              y: ps.y,
              targetX: ps.x,
              targetY: ps.y,
              dir: pDir,
              waitTimer: Math.random() * 2,
            });
          }

          // 7. Big City Hospital (Bottom-Mid: gx: 33..43, gy: 49..56, clear of sidewalk at gy=56)
          const hospitalSpr = this.add.image(33 * TILE, 49 * TILE, 'bldg_hospital').setOrigin(0, 0).setDepth(56 * TILE);
          this.entityLayer.add(hospitalSpr);
          this.solidBoxes.push({ minX: 33.0, maxX: 43.0, minY: 50.5, maxY: 55.9 });
          this.worldLayer.add(
            this.add.rectangle(37.5 * TILE, 56.0 * TILE + 1, 16, 6, 0xab6527).setStrokeStyle(1, 0x3e2226).setOrigin(0, 0)
          );
          this.interactables.push({
            x: 38.0,
            y: 56.1,
            radius: 1.4,
            prompt: currentLang === 'pt-BR' ? '[Espaço] Entrar no Hospital' : '[Space] Enter Hospital',
            onInteract: () => {
              EventBus.emit(
                GameEvents.SHOW_TOAST,
                currentLang === 'pt-BR' ? 'Disponível apenas no Capítulo 2!' : 'Only available in Chapter 2!'
              );
            },
          });

          // 8. Big City School (Bottom-Mid/East: gx: 50..60, gy: 49..56, clear of sidewalk at gy=56)
          const schoolTex = currentChapter >= 2 ? 'bldg_school_complete' : 'bldg_school_maint';
          const schoolSpr = this.add.image(50 * TILE, 49 * TILE, schoolTex).setOrigin(0, 0).setDepth(56 * TILE);
          this.entityLayer.add(schoolSpr);
          this.solidBoxes.push({ minX: 50.0, maxX: 60.0, minY: 50.5, maxY: 55.9 });
          this.worldLayer.add(
            this.add.rectangle(54.5 * TILE, 56.0 * TILE + 1, 16, 6, 0xab6527).setStrokeStyle(1, 0x3e2226).setOrigin(0, 0)
          );
          this.interactables.push({
            x: 55.0,
            y: 56.1,
            radius: 1.4,
            prompt: currentLang === 'pt-BR' ? '[Espaço] Entrar na Escola' : '[Space] Enter School',
            onInteract: () => {
              EventBus.emit(
                GameEvents.SHOW_TOAST,
                currentLang === 'pt-BR'
                  ? 'Disponível apenas no Capítulo 2! (Em Manutenção)'
                  : 'Only available in Chapter 2! (Under Maintenance)'
              );
            },
          });

          // Parking Lot right next to Sanduba (gx: 17..24, gy: 51..56) opening onto the sidewalk at gy=56
          this.worldLayer.add(
            this.add.rectangle(17 * TILE, 51 * TILE, 7 * TILE, 5 * TILE, 0x373e47).setOrigin(0, 0)
          );
          const lotGfx = this.add.graphics();
          // Concrete curb along top, left, and right
          lotGfx.lineStyle(2, 0xa6adb5, 1);
          lotGfx.lineBetween(17 * TILE, 51 * TILE, 24 * TILE, 51 * TILE);
          lotGfx.lineBetween(17 * TILE, 51 * TILE, 17 * TILE, 56 * TILE);
          lotGfx.lineBetween(24 * TILE, 51 * TILE, 24 * TILE, 56 * TILE);
          // White parking stall lines (top row & bottom row)
          lotGfx.lineStyle(1.2, 0xf1f5f9, 0.85);
          for (const sx of [17.6, 19.6, 21.6, 23.6]) {
            lotGfx.lineBetween(sx * TILE, 51.2 * TILE, sx * TILE, 53.0 * TILE);
            lotGfx.lineBetween(sx * TILE, 53.9 * TILE, sx * TILE, 55.7 * TILE);
          }
          this.worldLayer.add(lotGfx);

          // Realistic Parked Cars inside the parking lot stalls
          const parkedCars: Array<{ cx: number; cy: number; tex: string }> = [
            { cx: 18.6, cy: 52.2, tex: 'car_red' },
            { cx: 20.6, cy: 52.2, tex: 'car_blue' },
            { cx: 22.6, cy: 52.2, tex: 'car_silver' },
            { cx: 18.6, cy: 54.9, tex: 'car_yellow' },
          ];
          for (const car of parkedCars) {
            const px = car.cx * TILE;
            const py = car.cy * TILE;
            const cSpr = this.add.image(px, py, car.tex).setOrigin(0.5, 0.75).setDepth(py + 6);
            this.entityLayer.add(cSpr);
            this.solidBoxes.push({ minX: car.cx - 0.9, maxX: car.cx + 0.9, minY: car.cy - 0.55, maxY: car.cy + 0.45 });
          }

          const isMobileViewport =
            typeof window !== 'undefined' &&
            (window.innerWidth < 768 || /Android|webOS|iPhone|iPad|iPod/i.test(navigator.userAgent));
          if (!isMobileViewport) {
            const chimneyTops = [
              { x: 5 * TILE + 27, y: 49 * TILE + 2 },
              { x: 5 * TILE + 137, y: 49 * TILE + 2 },
              { x: 5 * TILE + 157, y: 49 * TILE + 2 },
            ];
            smokeTimer = this.time.addEvent({
              delay: 320,
              loop: true,
              callback: () => {
                if (currentLocation !== 'town') return;
                for (const ch of chimneyTops) {
                  const puff = this.add
                    .circle(ch.x + (Math.random() - 0.5) * 4, ch.y, 4 + Math.random() * 2, 0xdbe2e8, 0.72)
                    .setDepth(60 * TILE);
                  this.entityLayer.add(puff);
                  this.tweens.add({
                    targets: puff,
                    x: ch.x + 12 + Math.random() * 8,
                    y: ch.y - 26 - Math.random() * 10,
                    scale: 2.3,
                    alpha: 0,
                    duration: 1400,
                    ease: 'Sine.easeOut',
                    onComplete: () => puff.destroy(),
                  });
                }
              },
            });
          }

          // Small Fish Pond at NW Farm (gx: 3..6, gy: 8..9) — walkable frozen ice during winter theme
          for (let wy = 8; wy <= 9; wy++) {
            for (let wx = 3; wx <= 6; wx++) {
              const key = wy === 8 ? 'water_edge' : (wx + wy) % 2 === 0 ? 'water_fish' : 'water';
              this.worldLayer.add(this.add.image(wx * TILE, wy * TILE, key).setOrigin(0, 0));
            }
          }
          if (!CHRISTMAS_THEME) {
            this.solidBoxes.push({ minX: 3, maxX: 7, minY: 8, maxY: 10 });
          }
          this.interactables.push({
            x: 7.4,
            y: 8.8,
            radius: 1.4,
            prompt: TEXT[currentLang].promptFishingPond,
            onInteract: () => this.startFishingCast(5.2, 8.7),
          });

          // Decorative Farm Tractor on the green grass in front of the red Cow Barn
          const tractorSpr = this.add.image(13.8 * TILE, 8.6 * TILE, 'tractor').setOrigin(0.5, 0.85).setDepth(8.6 * TILE);
          this.entityLayer.add(tractorSpr);
          this.solidBoxes.push({ minX: 12.9, maxX: 14.7, minY: 8.0, maxY: 9.0 });

          // Matt & Well on their Farmstead (before accepting missions both stay inside farmhouse; after accepting, Well tends the garden during daytime and returns indoors at 19:00)
          if (townHallChallengeAccepted && timeMinutes < 1140) {
            if (timeMinutes >= 900) {
              this.spawnNpc('matt', 7.2, 7.2, 1140, 5.0, 6.2);
            }
            this.spawnNpc('well', 9.0, 7.6, 1140, 5.0, 6.2);
          }

          // Capitu (Schnauzer) & Megan (Shih Tzu) play outside in Matt & Well's farmyard only between 09:00 and 18:30
          if (timeMinutes >= 540 && timeMinutes < 1110) {
            const yardDogs: Array<{ kind: 'capitu' | 'megan'; x: number; y: number; dir: 'left' | 'right' }> = [
              { kind: 'capitu', x: 6.6, y: 6.2, dir: 'right' },
              { kind: 'megan', x: 10.2, y: 6.5, dir: 'left' },
            ];
            for (const dg of yardDogs) {
              const spr = this.add.image(dg.x * TILE, dg.y * TILE, `${dg.kind}_${dg.dir}`).setOrigin(0.5, 0.85).setDepth(dg.y * TILE);
              this.entityLayer.add(spr);
              this.farmAnimals.push({
                kind: dg.kind,
                sprite: spr,
                x: dg.x,
                y: dg.y,
                targetX: dg.x + (Math.random() - 0.5) * 2.0,
                targetY: dg.y + (Math.random() - 0.5) * 1.4,
                dir: dg.dir,
                waitTimer: 0.7 + Math.random() * 1.4,
              });
            }
          }

          // 6 Chickens roam outside on the Farmstead during daytime; at night they return inside the Coop!
          if (timeMinutes < 1080) {
            const yardChickens = [
              { x: 7.5, y: 8.8 },
              { x: 9.2, y: 9.4 },
              { x: 11.4, y: 7.2 },
              { x: 12.2, y: 9.8 },
              { x: 15.0, y: 7.5 },
              { x: 8.4, y: 6.8 },
            ];
            for (const ch of yardChickens) {
              const spr = this.add.image(ch.x * TILE, ch.y * TILE, 'chicken_right').setOrigin(0.5, 0.85).setDepth(ch.y * TILE);
              this.entityLayer.add(spr);
              this.farmAnimals.push({
                kind: 'chicken',
                sprite: spr,
                x: ch.x,
                y: ch.y,
                targetX: ch.x + (Math.random() - 0.5) * 2.0,
                targetY: ch.y + (Math.random() - 0.5) * 1.5,
                dir: 'right',
                waitTimer: 0.6 + Math.random() * 1.6,
              });
            }
          }

          // Rural Coffee Field (gx: 20..28, gy: 2..12) with open entrance & 5x3 tilled soil rows!
          addFenceTile(20, 2, 'tl');
          addFenceTile(28, 2, 'tr');
          addFenceTile(20, 12, 'bl');
          addFenceTile(28, 12, 'br');
          for (let fx = 21; fx <= 27; fx++) {
            addFenceTile(fx, 2, 'h');
            addFenceTile(fx, 12, 'h');
          }
          for (let fy = 3; fy <= 11; fy++) {
            addFenceTile(28, fy, 'v');
            if (fy !== 6 && fy !== 7) addFenceTile(20, fy, 'v');
          }

          // Open dirt entrance leading into the Coffee Field (matching the Mayor's farmstead)
          for (const gy of [6, 7]) {
            this.worldLayer.add(this.add.image(20 * TILE, gy * TILE, 'country_road').setOrigin(0, 0));
            this.worldLayer.add(this.add.image(21 * TILE, gy * TILE, 'country_road').setOrigin(0, 0));
          }

          // 5 rows of 3 Coffee Plants on Tilled Agricultural Soil (gy: 3, 5, 7, 9, 11; gx: 22, 24, 26)
          const coffeeRows = [3, 5, 7, 9, 11];
          const coffeeCols = [22, 24, 26];
          for (const cy of coffeeRows) {
            for (let sx = 22; sx <= 26; sx++) {
              this.worldLayer.add(this.add.image(sx * TILE, cy * TILE, 'tilled_soil').setOrigin(0, 0));
            }
            for (const cx of coffeeCols) {
              const bushSpr = this.add
                .image((cx + 0.5) * TILE, (cy + 0.5) * TILE, 'coffee_bush_full')
                .setOrigin(0.5, 0.75)
                .setDepth((cy + 0.6) * TILE);
              this.entityLayer.add(bushSpr);
              this.solidBoxes.push({ minX: cx + 0.1, maxX: cx + 0.9, minY: cy + 0.1, maxY: cy + 0.8 });
              let hasBeans = true;
              let bushHits = 0;
              this.interactables.push({
                x: cx + 0.5,
                y: cy + 0.5,
                radius: 1.4,
                prompt: TEXT[currentLang].promptHarvestCoffee,
                onInteract: () => {
                  if (!coffeeQuestActive) {
                    EventBus.emit(
                      GameEvents.SHOW_TOAST,
                      currentLang === 'pt-BR'
                        ? 'Aceite a missão da Cafeteria com o Will primeiro!'
                        : 'Accept the Coffee Shop quest from Will first!'
                    );
                    return;
                  }
                  if (!hasScythe) {
                    EventBus.emit(
                      GameEvents.SHOW_TOAST,
                      currentLang === 'pt-BR'
                        ? 'Você precisa de uma Enxada para colher café! Compre uma no Mercado.'
                        : 'You need a Hoe to harvest coffee! Buy one at the Supermarket.'
                    );
                    return;
                  }
                  if (heldItemId !== 'scythe') {
                    EventBus.emit(
                      GameEvents.SHOW_TOAST,
                      currentLang === 'pt-BR'
                        ? 'Selecione a Enxada na sua mão (barra de itens) para colher café!'
                        : 'Hold the Hoe in your hand (hotbar) to harvest coffee!'
                    );
                    return;
                  }
                  if (!hasBeans) {
                    EventBus.emit(
                      GameEvents.SHOW_TOAST,
                      currentLang === 'pt-BR' ? 'Já colhido!' : 'Already harvested!'
                    );
                    return;
                  }
                  this.playToolSwing();
                  this.spawnChopParticles(cx + 0.5, cy + 0.5, [0x4c9a3d, 0xc94141, 0x92c956]);
                  this.tweens.add({
                    targets: bushSpr,
                    x: (cx + 0.5) * TILE + 2,
                    duration: 55,
                    yoyo: true,
                    repeat: 1,
                    onComplete: () => {
                      bushSpr.setX((cx + 0.5) * TILE);
                    },
                  });
                  bushHits += 1;
                  if (bushHits < 2) {
                    EventBus.emit(
                      GameEvents.SHOW_TOAST,
                      currentLang === 'pt-BR'
                        ? 'Cortando galhos de café... (1/2)'
                        : 'Cutting coffee branches... (1/2)'
                    );
                    return;
                  }
                  hasBeans = false;
                  bushSpr.setTexture('coffee_bush_empty');
                  EventBus.emit(GameEvents.HARVEST_RURAL_COFFEE);
                },
              });
            }
          }

          // Mirror Lake & Rural Park (Far East at gx: 73..82, gy: 43..51 — completely clear of all houses!)
          for (let wy = 45; wy <= 49; wy++) {
            for (let wx = 74; wx <= 80; wx++) {
              const key = wy === 45 ? 'water_edge' : (wx + wy) % 2 === 0 ? 'water_fish' : 'water';
              this.worldLayer.add(this.add.image(wx * TILE, wy * TILE, key).setOrigin(0, 0));
            }
          }
          if (!CHRISTMAS_THEME) {
            this.solidBoxes.push({ minX: 74, maxX: 81, minY: 45, maxY: 50 });
          }
          this.interactables.push({
            x: 73.5,
            y: 46.5,
            radius: 1.6,
            prompt: TEXT[currentLang].promptFishingLake,
            onInteract: () => this.startFishingCast(75.8, 46.8),
          });

          // Family Farm next to School & below Mirror Lake — fully fenced cozy farmstead (gx: 72..83, gy: 50..62)
          addFenceTile(72, 50, 'tl');
          addFenceTile(83, 50, 'tr');
          addFenceTile(72, 62, 'bl');
          addFenceTile(83, 62, 'br');
          for (let fx = 73; fx <= 82; fx++) {
            addFenceTile(fx, 50, 'h');
            addFenceTile(fx, 62, 'h');
          }
          for (let fy = 51; fy <= 61; fy++) {
            addFenceTile(83, fy, 'v');
            if (fy !== 55 && fy !== 56) addFenceTile(72, fy, 'v');
          }

          const familyHouseSpr = this.add.image(73 * TILE, 51 * TILE, 'bldg_family_house').setOrigin(0, 0).setDepth(54 * TILE);
          this.entityLayer.add(familyHouseSpr);
          this.solidBoxes.push({ minX: 73.0, maxX: 77.0, minY: 51.15, maxY: 53.95 });
          this.doorTriggers.push({ x: 75.0, y: 54.2, radius: 0.78, target: 'family_house' });

          const mechShopSpr = this.add.image(78 * TILE, 51 * TILE, 'bldg_mechanic_shop').setOrigin(0, 0).setDepth(54 * TILE);
          this.entityLayer.add(mechShopSpr);
          this.solidBoxes.push({ minX: 78.0, maxX: 82.0, minY: 51.15, maxY: 53.95 });
          this.doorTriggers.push({ x: 80.0, y: 54.2, radius: 0.78, target: 'mechanic_shop' });

          // Roberta's small Art Atelier on the corner between the School and the Mechanic Farm (gx: 64..67, gy: 52..55)
          const atelierSpr = this.add.image(64 * TILE, 52 * TILE, 'bldg_art_atelier').setOrigin(0, 0).setDepth(55 * TILE);
          this.entityLayer.add(atelierSpr);
          this.solidBoxes.push({ minX: 64.0, maxX: 67.0, minY: 52.15, maxY: 54.95 });
          this.doorTriggers.push({ x: 65.5, y: 55.2, radius: 0.78, target: 'art_atelier' });

          // Signpost outside signaling Roberta's Art Atelier
          const atelierSign = this.add
            .image(63.6 * TILE, 55.0 * TILE, 'sign_atelier')
            .setOrigin(0.5, 0.9)
            .setDepth(55.0 * TILE);
          this.entityLayer.add(atelierSign);
          this.solidBoxes.push({ minX: 63.25, maxX: 63.95, minY: 54.6, maxY: 55.15 });
          this.interactables.push({
            x: 63.6,
            y: 55.3,
            radius: 1.3,
            prompt: currentLang === 'pt-BR' ? '[Espaço] Placa: Ateliê de Arte' : '[Space] Sign: Art Atelier',
            onInteract: () => {
              EventBus.emit(
                GameEvents.SHOW_TOAST,
                currentLang === 'pt-BR'
                  ? 'Ateliê da Roberta — Pinturas, Cerâmicas e Esculturas (06:00 às 19:00)'
                  : "Roberta's Art Atelier — Paintings, Pottery & Sculptures (06:00 - 19:00)"
              );
            },
          });

          // Claudir's beloved Silver Ford Ranger pickup parked in the farmyard
          const rangerSpr = this.add.image(80.3 * TILE, 56.6 * TILE, 'ranger_prata').setOrigin(0.5, 0.8).setDepth(56.6 * TILE);
          this.entityLayer.add(rangerSpr);
          this.solidBoxes.push({ minX: 78.9, maxX: 81.7, minY: 55.6, maxY: 56.8 });

          // Serrano the Horse roaming freely inside the fenced farmstead yard
          const serranoSpr = this.add
            .image(77.5 * TILE, 59.0 * TILE, 'serrano_right')
            .setOrigin(0.5, 0.85)
            .setDepth(59.0 * TILE);
          this.entityLayer.add(serranoSpr);
          this.farmAnimals.push({
            kind: 'serrano',
            sprite: serranoSpr,
            x: 77.5,
            y: 59.0,
            targetX: 78.8,
            targetY: 59.2,
            dir: 'right',
            waitTimer: 1.0,
          });

          // Illa Maria plays outside in the farmyard with Serrano between 09:00 and 18:30!
          if (timeMinutes >= 540 && timeMinutes < 1110) {
            const illaYardSpr = this.add
              .image(75.8 * TILE, 58.6 * TILE, 'illa_maria_right')
              .setOrigin(0.5, 0.85)
              .setDepth(58.6 * TILE);
            this.entityLayer.add(illaYardSpr);
            this.farmAnimals.push({
              kind: 'illa_maria',
              sprite: illaYardSpr,
              x: 75.8,
              y: 58.6,
              targetX: 77.2,
              targetY: 58.8,
              dir: 'right',
              waitTimer: 0.4,
            });
          }

          // Town Collectibles (Posters & Historical Plaques)
          for (const col of TOWN_COLLECTIBLES) {
            const spr = this.add
              .image(col.gx * TILE, col.gy * TILE, col.kind === 'poster' ? 'coll_poster' : 'coll_plaque')
              .setOrigin(0.5, 0.85)
              .setDepth(col.gy * TILE);
            this.entityLayer.add(spr);
            this.interactables.push({
              x: col.gx,
              y: col.gy,
              radius: 1.4,
              prompt: `[Space] Read ${col.title}`,
              onInteract: () => EventBus.emit(GameEvents.COLLECT_LORE, col),
            });
          }

          for (const b of buildings) {
            // NO floating text tag above buildings!
            const spr = this.add.image(b.gx * TILE, b.gy * TILE, b.tex).setOrigin(0, 0).setDepth((b.gy + b.h) * TILE);
            this.entityLayer.add(spr);
            this.solidBoxes.push({
              minX: b.gx,
              maxX: b.gx + b.w,
              minY: b.gy + 0.15,
              maxY: b.gy + b.h - 0.05,
            });
            this.doorTriggers.push({
              x: b.gx + b.w / 2,
              y: b.gy + b.h + 0.2,
              radius: 0.72,
              target: b.target,
            });
          }

          // 22 Choppable Trees strictly on green grass areas (outside the coffee field)
          const trees = [
            [31, 4], [36, 9], [32, 8], [22, 18], [32, 20], [16, 22], [44, 18],
            [35, 12], [40, 15], [39, 8], [58, 14], [64, 9], [68, 16],
            [4, 8 + CY], [16, 8 + CY], [28, 7 + CY], [46, 9 + CY],
            [5, 29 + CY], [25, 31 + CY], [46, 29 + CY], [62, 30 + CY], [68, 30 + CY],
          ];
          const nowMs = Date.now();
          for (const [tx, ty] of trees) {
            const key = `${tx}_${ty}`;
            const choppedAt = choppedTreeTimes.get(key);
            const isStump = choppedAt !== undefined && nowMs - choppedAt < 180_000;
            if (choppedAt !== undefined && !isStump) {
              choppedTreeTimes.delete(key);
            }
            const tr = this.add
              .image(tx * TILE, ty * TILE, isStump ? 'tree_stump' : 'tree')
              .setOrigin(0.5, isStump ? 0.85 : 0.92)
              .setDepth(ty * TILE);
            this.entityLayer.add(tr);
            if (!isStump) {
              if (currentSeason === 'Outono') {
                const autumnCap = this.add
                  .ellipse(tx * TILE, ty * TILE - 24, 22, 18, 0xea580c, 0.52)
                  .setDepth(ty * TILE + 1);
                this.entityLayer.add(autumnCap);
              } else if (currentSeason === 'Inverno') {
                const snowCap = this.add
                  .ellipse(tx * TILE, ty * TILE - 29, 20, 11, 0xf8fafc, 0.85)
                  .setDepth(ty * TILE + 1);
                this.entityLayer.add(snowCap);
              } else if (currentSeason === 'Primavera') {
                const blossom = this.add
                  .rectangle(tx * TILE - 4, ty * TILE - 24, 3, 3, 0xf9a8d4)
                  .setDepth(ty * TILE + 1);
                const blossom2 = this.add
                  .rectangle(tx * TILE + 4, ty * TILE - 20, 3, 3, 0xf9a8d4)
                  .setDepth(ty * TILE + 1);
                this.entityLayer.add([blossom, blossom2]);
              }
            }
            this.solidBoxes.push({ minX: tx - 0.4, maxX: tx + 0.4, minY: ty - 0.4, maxY: ty + 0.3 });
            this.choppableTrees.push({ key, gx: tx, gy: ty, sprite: tr });
            this.interactables.push({
              x: tx,
              y: ty,
              radius: 1.5,
              prompt: currentLang === 'pt-BR' ? '[Espaço] Cortar Árvore (+1 Madeira)' : '[Space] Chop Tree (+1 Wood)',
              onInteract: () => {
                if (!hasAxe) {
                  EventBus.emit(
                    GameEvents.SHOW_TOAST,
                    currentLang === 'pt-BR'
                      ? 'Você precisa de um Machado para cortar árvores! Compre um no Mercado.'
                      : 'You need an Axe to chop trees! Buy one at the Supermarket.'
                  );
                  return;
                }
                if (heldItemId !== 'axe') {
                  EventBus.emit(
                    GameEvents.SHOW_TOAST,
                    currentLang === 'pt-BR'
                      ? 'Selecione o Machado na sua mão (barra de itens) para cortar árvores!'
                      : 'Hold the Axe in your hand (hotbar) to chop trees!'
                  );
                  return;
                }
                const prevChop = choppedTreeTimes.get(key);
                if (prevChop && Date.now() - prevChop < 180_000) {
                  EventBus.emit(
                    GameEvents.SHOW_TOAST,
                    currentLang === 'pt-BR'
                      ? 'Este toquinho ainda está crescendo (3 minutos).'
                      : 'This stump is still regrowing (3 minutes).',
                  );
                  return;
                }
                choppedTreeTimes.delete(key);
                this.playToolSwing();
                this.spawnChopParticles(tx, ty, [0x8b5a3c, 0x5ba24c, 0xe6c875]);
                this.tweens.add({
                  targets: tr,
                  x: tx * TILE + 2.5,
                  duration: 55,
                  yoyo: true,
                  repeat: 1,
                  onComplete: () => {
                    tr.setX(tx * TILE);
                  },
                });
                const nextHits = (treeHits.get(key) ?? 0) + 1;
                if (nextHits < 3) {
                  treeHits.set(key, nextHits);
                  EventBus.emit(
                    GameEvents.SHOW_TOAST,
                    currentLang === 'pt-BR'
                      ? `Batendo na árvore... (${nextHits}/3)`
                      : `Chopping tree... (${nextHits}/3)`
                  );
                  return;
                }
                treeHits.delete(key);
                choppedTreeTimes.set(key, Date.now());
                tr.setTexture('tree_stump').setOrigin(0.5, 0.85);
                EventBus.emit(GameEvents.CHOP_TREE);
              },
            });
          }

          const bushes = [
            [9, 12 + CY], [15, 13 + CY], [25, 13 + CY], [37, 13 + CY],
            [14, 25 + CY], [23, 25 + CY], [37, 25 + CY], [44, 25 + CY],
            [73, 44], [81, 44],
          ];
          for (const [bx, by] of bushes) {
            const bush = this.add.image(bx * TILE, by * TILE, 'bush').setOrigin(0.5, 0.85).setDepth(by * TILE);
            this.entityLayer.add(bush);
            this.solidBoxes.push({ minX: bx - 0.4, maxX: bx + 0.4, minY: by - 0.4, maxY: by + 0.25 });
          }

          // Staggered evening curfews (NPCs currently inside commercial venues stay there until leaving)
          const townStrollers: Array<{
            id: NpcId;
            x: number;
            y: number;
            curfew: number;
            hx: number;
            hy: number;
          }> = [
            { id: 'clara', x: 25, y: 20 + CY, curfew: 1230, hx: 33.5, hy: 26.2 + CY },
            { id: 'sofia', x: 46, y: 20 + CY, curfew: 1240, hx: 60.5, hy: 26.2 + CY },
            { id: 'maya', x: 22, y: 15 + CY, curfew: 1260, hx: 49.0, hy: 26.2 + CY },
            { id: 'lucas', x: 32, y: 20 + CY, curfew: 1290, hx: 41.0, hy: 26.2 + CY },
            { id: 'leo', x: 36, y: 20 + CY, curfew: 1250, hx: 55.0, hy: 26.2 + CY },
            ...(timeMinutes >= 1020 && timeMinutes < 1260
              ? [
                  { id: 'claudir' as NpcId, x: 48, y: 20 + CY, curfew: 1260, hx: 75.0, hy: 54.2 },
                  { id: 'cleci' as NpcId, x: 52, y: 20 + CY, curfew: 1260, hx: 75.0, hy: 54.2 },
                ]
              : []),
            ...(timeMinutes >= 1080 && timeMinutes < 1260
              ? [
                  { id: 'marina' as NpcId, x: 21, y: 15 + CY, curfew: 1260, hx: 20.0, hy: 26.2 + CY },
                  { id: 'claud' as NpcId, x: 49, y: 15 + CY, curfew: 1260, hx: 49.0, hy: 13.3 + CY },
                  { id: 'sara' as NpcId, x: 55, y: 15 + CY, curfew: 1260, hx: 55.5, hy: 13.3 + CY },
                  { id: 'rufus' as NpcId, x: 67, y: 15 + CY, curfew: 1260, hx: 68.0, hy: 13.3 + CY },
                  { id: 'jean' as NpcId, x: 74, y: 15 + CY, curfew: 1260, hx: 76.0, hy: 13.3 + CY },
                ]
              : []),
            ...(timeMinutes >= 1110 && timeMinutes < 1260
              ? [{ id: 'kai' as NpcId, x: 42, y: 18 + CY, curfew: 1260, hx: 41.5, hy: 13.3 + CY }]
              : []),
            ...(timeMinutes >= 1140 && timeMinutes < 1260
              ? [
                  { id: 'bento' as NpcId, x: 33, y: 15 + CY, curfew: 1260, hx: 11.5, hy: 26.2 + CY },
                  { id: 'gina' as NpcId, x: 62, y: 15 + CY, curfew: 1260, hx: 65.5, hy: 26.2 + CY },
                  { id: 'roberta' as NpcId, x: 62, y: 55, curfew: 1260, hx: 65.5, hy: 55.2 },
                ]
              : []),
          ];
          for (const st of townStrollers) {
            if (isNpcInAnyVenue(st.id)) continue;
            const saved = townNpcState.get(st.id);
            const sx = saved ? saved.x : st.x;
            const sy = saved ? saved.y : st.y;
            this.spawnNpc(st.id, sx, sy, st.curfew, st.hx, st.hy);
            const spawned = this.npcs[this.npcs.length - 1];
            if (spawned) {
              spawned.targetX = saved ? saved.targetX : Math.max(12, Math.min(64, sx + (Math.random() - 0.5) * 14));
              spawned.targetY = saved ? saved.targetY : Math.max(32, Math.min(39.5, sy + (Math.random() - 0.5) * 5));
              spawned.waitTimer = 0;
            }
          }

          const backB = buildings.find((b) => b.target === spawnFrom);
          if (backB) {
            this.playerX = backB.gx + backB.w / 2;
            this.playerY = backB.gy + backB.h + 1.15;
          } else if (spawnFrom === 'farmhouse') {
            this.playerX = 5.0;
            this.playerY = 6.9;
          } else if (spawnFrom === 'chicken_coop') {
            this.playerX = 9.5;
            this.playerY = 5.9;
          } else if (spawnFrom === 'cow_barn') {
            this.playerX = 14.0;
            this.playerY = 6.9;
          } else if (spawnFrom === 'family_house') {
            this.playerX = 75.0;
            this.playerY = 55.0;
          } else if (spawnFrom === 'mechanic_shop') {
            this.playerX = 80.0;
            this.playerY = 55.0;
          } else if (spawnFrom === 'art_atelier') {
            this.playerX = 65.5;
            this.playerY = 55.9;
          } else if (spawnFrom !== 'town') {
            this.playerX = 27.5;
            this.playerY = 20.0 + CY;
          }
        } else if (loc === 'cafeteria') {
          this.mapCols = 16;
          this.mapRows = 11;
          this.drawInteriorRoom(this.mapCols, this.mapRows, 'wood_light', '#ebd5b8');
          const mat = this.add.rectangle(8 * TILE, (this.mapRows - 1) * TILE + 6, TILE, 10, 0xab6527).setOrigin(0, 0);
          this.worldLayer.add(mat);
          this.doorTriggers.push({ x: 8.5, y: this.mapRows - 0.45, radius: 0.78, target: 'town' });

          // Chalkboard Coffee Menu on the back wall behind Will
          const menuBoard = this.add.image(8 * TILE, -1.0 * TILE, 'cafe_menu').setOrigin(0.5, 0.5).setDepth(2);
          this.worldLayer.add(menuBoard);

          // Back Espresso Bar behind Will with Espresso Machines & Coffee Grinders!
          const backBar = this.add
            .rectangle(4 * TILE, 0.25 * TILE, 8 * TILE, 0.85 * TILE, 0x5c3324)
            .setStrokeStyle(1, 0x3e2226)
            .setOrigin(0, 0)
            .setDepth(1.0 * TILE);
          const espLeft = this.add.image(5.2 * TILE, 0.75 * TILE, 'cafe_espresso').setOrigin(0.5, 0.8).setDepth(1.2 * TILE);
          const grinder = this.add.image(8.0 * TILE, 0.75 * TILE, 'cafe_grinder').setOrigin(0.5, 0.8).setDepth(1.2 * TILE);
          const espRight = this.add.image(10.8 * TILE, 0.75 * TILE, 'cafe_espresso').setOrigin(0.5, 0.8).setDepth(1.2 * TILE);
          this.entityLayer.add([backBar, espLeft, grinder, espRight]);
          this.solidBoxes.push({ minX: 4, maxX: 12, minY: 0.2, maxY: 1.1 });

          // Front Barista Counter
          const counter = this.add
            .rectangle(4 * TILE, 2.2 * TILE, 8 * TILE, 0.9 * TILE, 0x7a442d)
            .setStrokeStyle(1, 0x3e2226)
            .setOrigin(0, 0)
            .setDepth(3.1 * TILE);
          const pastryCase = this.add
            .rectangle(9.5 * TILE, 2.3 * TILE, 2.0 * TILE, 0.65 * TILE, 0xd8eef5)
            .setStrokeStyle(1, 0x3e2226)
            .setOrigin(0, 0)
            .setDepth(3.15 * TILE);
          this.entityLayer.add([counter, pastryCase]);
          this.solidBoxes.push({ minX: 4, maxX: 12, minY: 2.1, maxY: 3.1 });
          this.interactables.push({
            x: 8,
            y: 3.6,
            radius: 1.6,
            prompt:
              currentLang === 'pt-BR'
                ? '[Espaço] Balcão do Will (Turno / Tarefas)'
                : "[Space] Will's Counter (Shift / Tasks)",
            onInteract: () => EventBus.emit(GameEvents.OPEN_CAFE_MENU),
          });

          // Decorated Cafe Tables (Chill for 1h OR Clean when Dirty Task is active!)
          const cafeTables = [
            { x: 2.6, y: 5.3 },
            { x: 2.6, y: 8.2 },
            { x: 13.4, y: 5.3 },
            { x: 13.4, y: 8.2 },
          ];
          cafeTables.forEach((ct, idx) => {
            const isDirty = cafeCleanTaskActive && !this.cleanedCafeTables.has(idx);
            const tbl = this.add
              .image(ct.x * TILE, ct.y * TILE, isDirty ? 'cafe_table_dirty' : 'cafe_table')
              .setOrigin(0.5, 0.7)
              .setDepth(ct.y * TILE)
              .setInteractive({ useHandCursor: true });
            this.entityLayer.add(tbl);
            this.cafeTableSprites.push(tbl);
            this.solidBoxes.push({ minX: ct.x - 0.7, maxX: ct.x + 0.7, minY: ct.y - 0.5, maxY: ct.y + 0.3 });

            const interactTable = () => {
              if (cafeCleanTaskActive && !this.cleanedCafeTables.has(idx)) {
                this.cleanedCafeTables.add(idx);
                tbl.setTexture('cafe_table');
                EventBus.emit(GameEvents.CLEAN_CAFE_TABLE);
              } else {
                this.showSpeech(
                  'player',
                  currentLang === 'pt-BR' ? 'Que café delicioso!' : 'Such a cozy coffee!',
                  2600
                );
                EventBus.emit(GameEvents.CHILL_AT_CAFE_TABLE);
              }
            };
            tbl.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
              if (isInputFocused) return;
              if (ptr.leftButtonDown()) interactTable();
            });
            this.interactables.push({
              x: ct.x,
              y: ct.y + 0.6,
              radius: 1.5,
              prompt:
                currentLang === 'pt-BR'
                  ? '[Espaço / Clicar] Mesa (Tomar Café 1h / Limpar)'
                  : '[Space / Click] Table (Chill 1h / Clean)',
              onInteract: interactTable,
            });
          });

          const decor: PlacedFurniture[] = [
            { instanceId: 'cafe_rug', itemId: 'tapete_cozy', gridX: 6.5, gridY: 5.5, rotation: 0 },
            { instanceId: 'cafe_ch1', itemId: 'cadeira_madeira', gridX: 2.1, gridY: 4.1, rotation: 0 },
            { instanceId: 'cafe_ch2', itemId: 'cadeira_madeira', gridX: 2.1, gridY: 7.0, rotation: 0 },
            { instanceId: 'cafe_ch3', itemId: 'cadeira_madeira', gridX: 12.9, gridY: 4.1, rotation: 0 },
            { instanceId: 'cafe_ch4', itemId: 'cadeira_madeira', gridX: 12.9, gridY: 7.0, rotation: 0 },
            { instanceId: 'cafe_book', itemId: 'estante_livros', gridX: 0.5, gridY: 0.2, rotation: 0 },
            { instanceId: 'cp1', itemId: 'planta_vaso', gridX: 0.4, gridY: 9.2, rotation: 0 },
            { instanceId: 'cp2', itemId: 'planta_vaso', gridX: 14.6, gridY: 9.2, rotation: 0 },
            { instanceId: 'cafe_lamp', itemId: 'abajur_chao', gridX: 14.6, gridY: 0.5, rotation: 0 },
          ];
          decor.forEach((d) => this.placeFurnitureItem(d));

          if (timeMinutes < 1140) {
            this.spawnNpc('bento', 7.5, 1.7, 1140);
          }
          this.addIndoorXmasTree(14.2, 2.2);
          this.playerX = 8.5;
          this.playerY = this.mapRows - 1.5;
        } else if (loc === 'supermarket') {
          this.mapCols = 18;
          this.mapRows = 13;
          this.drawInteriorRoom(this.mapCols, this.mapRows, 'tile_floor', '#d8dee9');
          const mat = this.add.rectangle(9 * TILE, (this.mapRows - 1) * TILE + 6, TILE, 10, 0x3d6b99).setOrigin(0, 0);
          this.worldLayer.add(mat);
          this.doorTriggers.push({ x: 9.5, y: this.mapRows - 0.45, radius: 0.78, target: 'town' });

          // Refrigerated Drink/Dairy Coolers (top-left) & Fresh Produce Crates (top-right)
          for (const fx of [1.8, 3.8]) {
            const fridge = this.add.image(fx * TILE, 0.8 * TILE, 'market_fridge').setOrigin(0.5, 0.75).setDepth(1.2 * TILE);
            this.entityLayer.add(fridge);
            this.solidBoxes.push({ minX: fx - 0.8, maxX: fx + 0.8, minY: 0.3, maxY: 1.3 });
          }
          for (const px of [14.0, 16.0]) {
            const prod = this.add.image(px * TILE, 0.85 * TILE, 'market_produce').setOrigin(0.5, 0.75).setDepth(1.2 * TILE);
            this.entityLayer.add(prod);
            this.solidBoxes.push({ minX: px - 0.75, maxX: px + 0.75, minY: 0.3, maxY: 1.3 });
          }

          // Shelves behind Marina's Checkout Counter
          for (const bx of [6.3, 9.7]) {
            const backShelf = this.add.image(bx * TILE, 0.25 * TILE, 'market_shelf').setOrigin(0, 0).setDepth(1.1 * TILE);
            this.entityLayer.add(backShelf);
            this.solidBoxes.push({ minX: bx + 0.1, maxX: bx + 1.9, minY: 0.2, maxY: 1.0 });
          }

          // Checkout Counter with Cash Register & Conveyor Belt
          const counter = this.add
            .rectangle(6.5 * TILE, 2.1 * TILE, 5 * TILE, 0.9 * TILE, 0x3b4252)
            .setStrokeStyle(1, 0x1e2136)
            .setOrigin(0, 0)
            .setDepth(3.0 * TILE);
          const register = this.add
            .rectangle(8.6 * TILE, 2.2 * TILE, 0.9 * TILE, 0.65 * TILE, 0x9aa3b5)
            .setStrokeStyle(1, 0x272a36)
            .setOrigin(0, 0)
            .setDepth(3.05 * TILE);
          this.entityLayer.add([counter, register]);
          this.solidBoxes.push({ minX: 6.5, maxX: 11.5, minY: 2.0, maxY: 3.0 });

          // 4 Vertical Supermarket Aisle Rows (Food, Tools, Gifts, Upgrades)
          const verticalAisles: Array<{
            gx: number;
            tab: 'food' | 'tools' | 'gifts' | 'upgrades';
            promptPt: string;
            promptEn: string;
          }> = [
            {
              gx: 2.0,
              tab: 'food',
              promptPt: '[Espaço] Corredor de Comidas',
              promptEn: '[Space] Food Aisle',
            },
            {
              gx: 5.5,
              tab: 'tools',
              promptPt: '[Espaço] Corredor de Ferramentas (Vara / Enxada / Machado)',
              promptEn: '[Space] Tools Aisle (Rod / Hoe / Axe)',
            },
            {
              gx: 10.5,
              tab: 'gifts',
              promptPt: '[Espaço] Corredor de Presentes',
              promptEn: '[Space] Gifts Aisle',
            },
            {
              gx: 14.0,
              tab: 'upgrades',
              promptPt: '[Espaço] Corredor de Melhorias',
              promptEn: '[Space] Upgrades Aisle',
            },
          ];

          const aisleYs = [4.6, 6.6, 8.6];
          for (const aisle of verticalAisles) {
            for (const gy of aisleYs) {
              const shelf = this.add
                .image(aisle.gx * TILE, gy * TILE, 'market_shelf')
                .setOrigin(0, 0)
                .setDepth((gy + 1) * TILE)
                .setInteractive({ useHandCursor: true });
              shelf.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
                if (isInputFocused) return;
                if (ptr.leftButtonDown()) EventBus.emit(GameEvents.OPEN_SUPERMARKET, { tab: aisle.tab });
              });
              this.entityLayer.add(shelf);
              this.solidBoxes.push({
                minX: aisle.gx + 0.1,
                maxX: aisle.gx + 1.9,
                minY: gy + 0.1,
                maxY: gy + 0.9,
              });
              this.interactables.push({
                x: aisle.gx + 1.0,
                y: gy + 1.25,
                radius: 1.45,
                prompt: currentLang === 'pt-BR' ? aisle.promptPt : aisle.promptEn,
                onInteract: () => EventBus.emit(GameEvents.OPEN_SUPERMARKET, { tab: aisle.tab }),
              });
            }
          }

          // Entrance plants & decorative baskets
          this.placeFurnitureItem({ instanceId: 'mkt_pl1', itemId: 'planta_vaso', gridX: 0.4, gridY: 11.0, rotation: 0 });
          this.placeFurnitureItem({ instanceId: 'mkt_pl2', itemId: 'planta_vaso', gridX: 16.6, gridY: 11.0, rotation: 0 });

          this.interactables.push({
            x: 9.0,
            y: 3.5,
            radius: 1.6,
            prompt: TEXT[currentLang].promptMarket,
            onInteract: () => EventBus.emit(GameEvents.OPEN_SUPERMARKET, { tab: 'food' }),
          });
          if (timeMinutes < 1080) {
            this.spawnNpc('marina', 9.0, 1.5);
          }
          this.addIndoorXmasTree(1.6, 11.4);
          this.playerX = 9.5;
          this.playerY = this.mapRows - 1.5;
        } else if (loc === 'office') {
          this.mapCols = 18;
          this.mapRows = 12;
          this.drawInteriorRoom(this.mapCols, this.mapRows, 'tile_floor', '#2d3347');
          const mat = this.add.rectangle(9 * TILE, (this.mapRows - 1) * TILE + 6, TILE, 10, 0x3d6b99).setOrigin(0, 0);
          this.worldLayer.add(mat);
          this.doorTriggers.push({ x: 9.5, y: this.mapRows - 0.45, radius: 0.78, target: 'town' });

          // Nerdy Wall Posters (Avengers, Minecraft Creeper, League of Legends) — clear of the center window at x=9!
          const pAvengers = this.add.image(3.0 * TILE, -1.0 * TILE, 'poster_avengers').setOrigin(0.5, 0.5).setDepth(2);
          const pMinecraft = this.add.image(6.0 * TILE, -1.0 * TILE, 'poster_minecraft').setOrigin(0.5, 0.5).setDepth(2);
          const pLol = this.add.image(12.5 * TILE, -1.0 * TILE, 'poster_lol').setOrigin(0.5, 0.5).setDepth(2);
          this.worldLayer.add([pAvengers, pMinecraft, pLol]);

          // Coffee Station in top-right corner (Espresso Machine & Grinder)
          const coffeeCounter = this.add
            .rectangle(14.2 * TILE, 0.3 * TILE, 3.2 * TILE, 0.9 * TILE, 0x5c3324)
            .setStrokeStyle(1, 0x3e2226)
            .setOrigin(0, 0)
            .setDepth(1.2 * TILE);
          const offEsp = this.add.image(15.2 * TILE, 0.85 * TILE, 'cafe_espresso').setOrigin(0.5, 0.8).setDepth(1.4 * TILE);
          const offGrind = this.add.image(16.8 * TILE, 0.85 * TILE, 'cafe_grinder').setOrigin(0.5, 0.8).setDepth(1.4 * TILE);
          this.entityLayer.add([coffeeCounter, offEsp, offGrind]);
          this.solidBoxes.push({ minX: 14.2, maxX: 17.4, minY: 0.3, maxY: 1.2 });

          // 8 Aligned Programmer Desks with Computers & Chairs (2 neat rows of 4!)
          const decor: PlacedFurniture[] = [];
          const pcXs = [2, 5, 8, 11];
          pcXs.forEach((px, idx) => {
            decor.push({ instanceId: `off_pc_t${idx}`, itemId: 'pc_setup', gridX: px, gridY: 2, rotation: 0 });
            decor.push({ instanceId: `off_ch_t${idx}`, itemId: 'cadeira_madeira', gridX: px, gridY: 3, rotation: 0 });
            decor.push({ instanceId: `off_pc_b${idx}`, itemId: 'pc_setup', gridX: px, gridY: 6, rotation: 0 });
            decor.push({ instanceId: `off_ch_b${idx}`, itemId: 'cadeira_madeira', gridX: px, gridY: 7, rotation: 0 });
          });
          // Video Game Lounge (bottom-right) & plants
          decor.push(
            { instanceId: 'off_game_rug', itemId: 'tapete_cozy', gridX: 14, gridY: 6, rotation: 0 },
            { instanceId: 'off_game_sofa', itemId: 'sofa_cozy', gridX: 14.5, gridY: 8, rotation: 0 },
            { instanceId: 'off_game_puff', itemId: 'poltrona_puff', gridX: 16.8, gridY: 7, rotation: 0 },
            { instanceId: 'off_book', itemId: 'estante_livros', gridX: 0.2, gridY: 0.2, rotation: 0 },
            { instanceId: 'off_pl1', itemId: 'planta_vaso', gridX: 0.4, gridY: 10.2, rotation: 0 },
            { instanceId: 'off_pl2', itemId: 'planta_vaso', gridX: 16.8, gridY: 10.2, rotation: 0 },
          );
          decor.forEach((d) => this.placeFurnitureItem(d));

          // Video Game Console & TV Station
          const gamingSpr = this.add.image(15.6 * TILE, 5.2 * TILE, 'gaming_station').setOrigin(0.5, 0.75).setDepth(5.4 * TILE);
          this.entityLayer.add(gamingSpr);
          this.solidBoxes.push({ minX: 14.7, maxX: 16.5, minY: 4.7, maxY: 5.5 });
          this.interactables.push({
            x: 15.6,
            y: 6.2,
            radius: 1.5,
            prompt:
              currentLang === 'pt-BR'
                ? '[Espaço] Jogar Videogame'
                : '[Space] Play Video Games',
            onInteract: () =>
              this.showSpeech(
                'player',
                currentLang === 'pt-BR' ? 'GG! Partida épica!' : 'GG! Epic match!',
                2600
              ),
          });

          if (timeMinutes < 1110) {
            // Lucas walks around the office during work hours and heads out to town at 18:30
            this.spawnNpc('kai', 6.5, 4.5, 1110);
          }
          // Every computer workstation is interactable!
          for (const px of pcXs) {
            for (const py of [3.5, 7.5]) {
              this.interactables.push({
                x: px + 1,
                y: py,
                radius: 1.5,
                prompt: TEXT[currentLang].promptOfficeShift,
                onInteract: () => EventBus.emit(GameEvents.START_SHIFT, { job: 'office' }),
              });
            }
          }
          this.addIndoorXmasTree(1.6, 2.0);
          this.playerX = 9.5;
          this.playerY = this.mapRows - 1.5;
        } else if (loc === 'tailor_shop') {
          this.mapCols = 14;
          this.mapRows = 10;
          this.drawInteriorRoom(this.mapCols, this.mapRows, 'wood_light', '#eb7a6c');
          const mat = this.add.rectangle(7 * TILE, (this.mapRows - 1) * TILE + 6, TILE, 10, 0xbf3f4d).setOrigin(0, 0);
          this.worldLayer.add(mat);
          this.doorTriggers.push({ x: 7.5, y: this.mapRows - 0.45, radius: 0.78, target: 'town' });

          const decor: PlacedFurniture[] = [
            { instanceId: 'tai_rug', itemId: 'tapete_cozy', gridX: 5, gridY: 4, rotation: 0 },
            { instanceId: 'tai_plant', itemId: 'planta_vaso', gridX: 0, gridY: 8, rotation: 0 },
          ];
          decor.forEach((d) => this.placeFurnitureItem(d));

          // Sewing desks & dress mannequins
          for (const sx of [2, 10]) {
            const sew = this.add.image(sx * TILE, 2 * TILE, 'sewing_table').setOrigin(0, 0).setDepth(3 * TILE);
            this.entityLayer.add(sew);
            this.solidBoxes.push({ minX: sx + 0.1, maxX: sx + 1.9, minY: 2.1, maxY: 2.9 });
          }
          for (const mx of [4, 9]) {
            const man = this.add.image(mx * TILE, 5 * TILE, 'tailor_mannequin').setOrigin(0, 0).setDepth(7 * TILE);
            this.entityLayer.add(man);
            this.solidBoxes.push({ minX: mx + 0.1, maxX: mx + 0.9, minY: 6.1, maxY: 6.9 });
          }

          // Fitting room / wardrobe booth in Tailor Shop to buy outfits
          const fittingRoom = this.add
            .image(11.1 * TILE, 4.3 * TILE, 'tailor_fitting_room')
            .setOrigin(0, 0)
            .setDepth(6.1 * TILE)
            .setInteractive({ useHandCursor: true });
          this.entityLayer.add(fittingRoom);
          this.solidBoxes.push({ minX: 11.1, maxX: 12.9, minY: 4.5, maxY: 6.1 });
          const openTailorShop = () => EventBus.emit(GameEvents.OPEN_TAILOR_SHOP);
          fittingRoom.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
            if (isInputFocused) return;
            if (ptr.leftButtonDown()) openTailorShop();
          });
          this.interactables.push({
            x: 12.0,
            y: 6.5,
            radius: 1.8,
            prompt:
              currentLang === 'pt-BR'
                ? '[Espaço / Clicar] Provador (Comprar Roupas)'
                : '[Space / Click] Fitting Room (Buy Outfits)',
            onInteract: openTailorShop,
          });
          if (timeMinutes < 1140) {
            this.spawnNpc('gina', 7, 2.2, 1140);
          }
          this.interactables.push({
            x: 7,
            y: 3.4,
            radius: 1.8,
            prompt: currentLang === 'pt-BR' ? '[Espaço] Comprar Roupas com Gina' : '[Space] Buy Outfits from Gina',
            onInteract: () => EventBus.emit(GameEvents.OPEN_TAILOR_SHOP),
          });
          this.addIndoorXmasTree(12.6, 2.0);
          this.playerX = 7.5;
          this.playerY = this.mapRows - 1.5;
        } else if (loc === 'construction_shop') {
          this.mapCols = 16;
          this.mapRows = 11;
          this.drawInteriorRoom(this.mapCols, this.mapRows, 'wood_light', '#cf9359');
          const mat = this.add.rectangle(8 * TILE, (this.mapRows - 1) * TILE + 6, TILE, 10, 0xab6527).setOrigin(0, 0);
          this.worldLayer.add(mat);
          this.doorTriggers.push({ x: 8.5, y: this.mapRows - 0.45, radius: 0.78, target: 'town' });

          // Lumber racks along back & side walls
          for (const [lx, ly] of [
            [1.5, 0.4],
            [12.5, 0.4],
            [1.5, 4.2],
            [12.5, 4.2],
          ]) {
            const rack = this.add.image(lx * TILE, ly * TILE, 'lumber_rack').setOrigin(0, 0).setDepth((ly + 1) * TILE);
            this.entityLayer.add(rack);
            this.solidBoxes.push({ minX: lx + 0.1, maxX: lx + 1.9, minY: ly + 0.1, maxY: ly + 0.9 });
          }

          // Carpenter Workbenches with saws, hammers & wood planks
          for (const [wx, wy] of [
            [2.8, 7.2],
            [13.2, 7.2],
          ]) {
            const bench = this.add.image(wx * TILE, wy * TILE, 'workbench').setOrigin(0.5, 0.75).setDepth(wy * TILE);
            this.entityLayer.add(bench);
            this.solidBoxes.push({ minX: wx - 0.8, maxX: wx + 0.8, minY: wy - 0.5, maxY: wy + 0.3 });
          }

          // Stacked timber log piles in the corners
          for (const [px, py] of [
            [1.3, 9.2],
            [14.7, 9.2],
          ]) {
            const logs = this.add.image(px * TILE, py * TILE, 'log_pile').setOrigin(0.5, 0.75).setDepth(py * TILE);
            this.entityLayer.add(logs);
            this.solidBoxes.push({ minX: px - 0.7, maxX: px + 0.7, minY: py - 0.4, maxY: py + 0.3 });
          }

          // Cozy workshop rug, plants & lamp
          this.placeFurnitureItem({ instanceId: 'cs_rug', itemId: 'tapete_cozy', gridX: 6.5, gridY: 5.0, rotation: 0 });
          this.placeFurnitureItem({ instanceId: 'cs_pl1', itemId: 'planta_vaso', gridX: 0.3, gridY: 1.5, rotation: 0 });
          this.placeFurnitureItem({ instanceId: 'cs_lamp', itemId: 'abajur_chao', gridX: 15.0, gridY: 1.2, rotation: 0 });

          // Service Counter & Rufus (Master Carpenter)
          const counter = this.add
            .rectangle(5.5 * TILE, 2.0 * TILE, 5 * TILE, 0.9 * TILE, 0x6b3e2e)
            .setStrokeStyle(1, 0x3e2226)
            .setOrigin(0, 0)
            .setDepth(2.9 * TILE);
          this.entityLayer.add(counter);
          this.solidBoxes.push({ minX: 5.5, maxX: 10.5, minY: 1.9, maxY: 2.9 });
          if (timeMinutes < 1080) {
            this.spawnNpc('rufus', 8.0, 1.5, 1080);
            this.interactables.push({
              x: 8.0,
              y: 3.4,
              radius: 1.8,
              prompt:
                currentLang === 'pt-BR'
                  ? '[Espaço] Falar com Rufus / Vender Madeira (+$5 cada)'
                  : '[Space] Talk to Rufus / Sell Wood (+$5 each)',
              onInteract: () => EventBus.emit(GameEvents.OPEN_NPC_DIALOGUE, { npcId: 'rufus' }),
            });
          }
          this.addIndoorXmasTree(1.8, 9.6);
          this.playerX = 8.5;
          this.playerY = this.mapRows - 1.5;
        } else if (loc === 'post_office') {
          this.mapCols = 14;
          this.mapRows = 10;
          // Bright Correios-style yellow walls + cozy wood floor
          this.drawInteriorRoom(this.mapCols, this.mapRows, 'wood_light', '#f5cc2e');
          const mat = this.add.rectangle(7 * TILE, (this.mapRows - 1) * TILE + 6, TILE, 10, 0x1e4fa3).setOrigin(0, 0);
          this.worldLayer.add(mat);
          this.doorTriggers.push({ x: 7.5, y: this.mapRows - 0.45, radius: 0.78, target: 'town' });

          // Mail sorting racks behind Claud & parcel stacks in the corners
          const rackL = this.add.image(4.8 * TILE, 0.7 * TILE, 'mail_rack').setOrigin(0.5, 0.7).setDepth(1.2 * TILE);
          const rackR = this.add.image(9.2 * TILE, 0.7 * TILE, 'mail_rack').setOrigin(0.5, 0.7).setDepth(1.2 * TILE);
          const parcelL = this.add.image(1.6 * TILE, 2.0 * TILE, 'parcel_stack').setOrigin(0.5, 0.75).setDepth(2.1 * TILE);
          const parcelR = this.add.image(12.4 * TILE, 2.0 * TILE, 'parcel_stack').setOrigin(0.5, 0.75).setDepth(2.1 * TILE);
          this.entityLayer.add([rackL, rackR, parcelL, parcelR]);
          this.solidBoxes.push({ minX: 1.0, maxX: 2.2, minY: 1.4, maxY: 2.4 });
          this.solidBoxes.push({ minX: 11.8, maxX: 13.0, minY: 1.4, maxY: 2.4 });

          // Blue & Yellow Postal Service Counter
          const counter = this.add
            .rectangle(4 * TILE, 2.1 * TILE, 6 * TILE, 0.9 * TILE, 0x1e4fa3)
            .setStrokeStyle(1, 0x142f66)
            .setOrigin(0, 0)
            .setDepth(3.0 * TILE);
          const counterTrim = this.add
            .rectangle(4 * TILE, 2.1 * TILE, 6 * TILE, 3, 0xf5cc2e)
            .setOrigin(0, 0)
            .setDepth(3.05 * TILE);
          this.entityLayer.add([counter, counterTrim]);
          this.solidBoxes.push({ minX: 4, maxX: 10, minY: 2.0, maxY: 3.0 });

          // Cozy waiting area & plants
          const decor: PlacedFurniture[] = [
            { instanceId: 'po_rug', itemId: 'tapete_cozy', gridX: 5.5, gridY: 5.2, rotation: 0 },
            { instanceId: 'po_ch1', itemId: 'cadeira_madeira', gridX: 1.5, gridY: 5.5, rotation: 0 },
            { instanceId: 'po_ch2', itemId: 'cadeira_madeira', gridX: 1.5, gridY: 7.2, rotation: 0 },
            { instanceId: 'po_pl1', itemId: 'planta_vaso', gridX: 0.4, gridY: 8.5, rotation: 0 },
            { instanceId: 'po_pl2', itemId: 'planta_vaso', gridX: 12.6, gridY: 8.5, rotation: 0 },
            { instanceId: 'po_lamp', itemId: 'abajur_chao', gridX: 12.6, gridY: 4.5, rotation: 0 },
          ];
          decor.forEach((d) => this.placeFurnitureItem(d));

          // Claud (Correios Postman) behind the counter — works until 18:00, then walks around town!
          if (timeMinutes < 1080) {
            this.spawnNpc('claud', 7.0, 1.5, 1080);
          }
          this.interactables.push({
            x: 7,
            y: 3.5,
            radius: 1.6,
            prompt:
              currentLang === 'pt-BR'
                ? '[Espaço] Falar com Jairo (Correios)'
                : '[Space] Talk to Jairo (Post Office)',
            onInteract: () => EventBus.emit(GameEvents.OPEN_NPC_DIALOGUE, { npcId: 'claud' }),
          });
          this.addIndoorXmasTree(12.6, 8.6);
          this.playerX = 7.5;
          this.playerY = this.mapRows - 1.5;
        } else if (loc === 'library') {
          this.mapCols = 18;
          this.mapRows = 12;
          this.drawInteriorRoom(this.mapCols, this.mapRows, 'wood_dark', '#cfc5cd');
          const mat = this.add.rectangle(9 * TILE, (this.mapRows - 1) * TILE + 6, TILE, 10, 0xab6527).setOrigin(0, 0);
          this.worldLayer.add(mat);
          this.doorTriggers.push({ x: 9.5, y: this.mapRows - 0.45, radius: 0.78, target: 'town' });

          // Librarian counter for Sara
          const libDesk = this.add
            .rectangle(7.5 * TILE, 2.5 * TILE, 3 * TILE, 0.9 * TILE, 0x7a333d)
            .setStrokeStyle(1, 0x3e2226)
            .setOrigin(0, 0)
            .setDepth(3.4 * TILE);
          this.entityLayer.add(libDesk);
          this.solidBoxes.push({ minX: 7.5, maxX: 10.5, minY: 2.5, maxY: 3.4 });
          if (timeMinutes < 1080) {
            this.spawnNpc('sara', 9, 1.8, 1080);
            this.interactables.push({
              x: 9.0,
              y: 3.8,
              radius: 1.8,
              prompt:
                currentLang === 'pt-BR'
                  ? '[Espaço] Balcão da Biblioteca (Falar com Sara)'
                  : '[Space] Library Desk (Talk to Sara)',
              onInteract: () => EventBus.emit(GameEvents.OPEN_NPC_DIALOGUE, { npcId: 'sara' }),
            });
          }

          // 10 Lore Bookshelves arranged across the library
          const loreShelves: Array<{ gx: number; gy: number; bookIndex: number }> = [
            { gx: 2, gy: 1, bookIndex: 1 },
            { gx: 4, gy: 1, bookIndex: 2 },
            { gx: 12, gy: 1, bookIndex: 3 },
            { gx: 14, gy: 1, bookIndex: 4 },
            { gx: 2, gy: 4, bookIndex: 5 },
            { gx: 5, gy: 4, bookIndex: 6 },
            { gx: 12, gy: 4, bookIndex: 7 },
            { gx: 15, gy: 4, bookIndex: 8 },
            { gx: 2, gy: 7, bookIndex: 9 },
            { gx: 15, gy: 7, bookIndex: 10 },
          ];
          for (const ls of loreShelves) {
            this.placeFurnitureItem({
              instanceId: `lib_b${ls.bookIndex}`,
              itemId: 'estante_livros',
              gridX: ls.gx,
              gridY: ls.gy,
              rotation: 0,
            });
            const hit = this.add
              .rectangle((ls.gx + 0.5) * TILE, (ls.gy + 0.5) * TILE, TILE * 1.4, TILE * 1.6, 0x000000, 0)
              .setDepth((ls.gy + 2) * TILE)
              .setInteractive({ useHandCursor: true });
            hit.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
              if (isInputFocused) return;
              if (ptr.leftButtonDown()) {
                EventBus.emit(GameEvents.OPEN_LORE_BOOK, { bookIndex: ls.bookIndex });
              }
            });
            this.entityLayer.add(hit);
            this.interactables.push({
              x: ls.gx + 0.5,
              y: ls.gy + 1.4,
              radius: 1.4,
              prompt:
                currentLang === 'pt-BR'
                  ? `[Espaço / Clicar] Ler Livro ${ls.bookIndex} (História da Cidade)`
                  : `[Space / Click] Read Book ${ls.bookIndex} (Town Lore)`,
              onInteract: () => EventBus.emit(GameEvents.OPEN_LORE_BOOK, { bookIndex: ls.bookIndex }),
            });
          }

          this.placeFurnitureItem({ instanceId: 'lib_rug', itemId: 'tapete_cozy', gridX: 8, gridY: 6, rotation: 0 });
          this.placeFurnitureItem({ instanceId: 'lib_tbl', itemId: 'mesa_madeira', gridX: 8, gridY: 7, rotation: 0 });
          this.addIndoorXmasTree(16.4, 2.0);
          this.playerX = 9.5;
          this.playerY = this.mapRows - 1.5;
        } else if (loc === 'farmhouse') {
          this.mapCols = 16;
          this.mapRows = 11;
          this.drawInteriorRoom(this.mapCols, this.mapRows, 'wood_light', '#f0dec2');
          const mat = this.add.rectangle(8 * TILE, (this.mapRows - 1) * TILE + 6, TILE, 10, 0xab6527).setOrigin(0, 0);
          this.worldLayer.add(mat);
          this.doorTriggers.push({ x: 8.5, y: this.mapRows - 0.45, radius: 0.78, target: 'town' });

          // Main Bedroom (top-left)
          const bed = this.add.image(1 * TILE, 0.3 * TILE, 'furn_bed').setOrigin(0, 0).setDepth(2 * TILE);
          this.entityLayer.add(bed);
          this.solidBoxes.push({ minX: 1.1, maxX: 2.9, minY: 0.4, maxY: 2.2 });

          // Kids' Room Partition & Cozy Kids' Bedroom (top-right, x: 11..15, y: 0..5)
          const kidsWall = this.add
            .rectangle(10.8 * TILE, 0, 0.3 * TILE, 4.2 * TILE, 0x8b5a3c)
            .setStrokeStyle(1, 0x3e2226)
            .setOrigin(0, 0)
            .setDepth(4.2 * TILE);
          this.entityLayer.add(kidsWall);
          this.solidBoxes.push({ minX: 10.8, maxX: 11.1, minY: 0, maxY: 4.2 });

          const kidsBed = this.add.image(13.6 * TILE, 0.3 * TILE, 'furn_kids_bed').setOrigin(0, 0).setDepth(2 * TILE);
          this.entityLayer.add(kidsBed);
          this.solidBoxes.push({ minX: 13.7, maxX: 15.0, minY: 0.4, maxY: 2.0 });

          const decor: PlacedFurniture[] = [
            // Living room
            { instanceId: 'fh_fire', itemId: 'lareira_aconchegante', gridX: 4, gridY: 0, rotation: 0 },
            { instanceId: 'fh_book', itemId: 'estante_livros', gridX: 7, gridY: 0, rotation: 0 },
            { instanceId: 'fh_rug', itemId: 'tapete_cozy', gridX: 4, gridY: 2, rotation: 0 },
            { instanceId: 'fh_sofa', itemId: 'sofa_cozy', gridX: 4, gridY: 4, rotation: 0 },
            // Dining area
            { instanceId: 'fh_tbl', itemId: 'mesa_madeira', gridX: 4, gridY: 7, rotation: 0 },
            { instanceId: 'fh_ch1', itemId: 'cadeira_madeira', gridX: 4, gridY: 6, rotation: 0 },
            { instanceId: 'fh_ch2', itemId: 'cadeira_madeira', gridX: 5, gridY: 8, rotation: 0 },
            // Kids' room furniture (right side)
            { instanceId: 'fh_kids_book', itemId: 'estante_livros', gridX: 11.4, gridY: 0, rotation: 0 },
            { instanceId: 'fh_kids_rug', itemId: 'tapete_redondo', gridX: 12, gridY: 2.2, rotation: 0 },
            { instanceId: 'fh_kids_puff', itemId: 'poltrona_puff', gridX: 14, gridY: 3.2, rotation: 0 },
            { instanceId: 'fh_kids_lamp', itemId: 'abajur_chao', gridX: 15, gridY: 1, rotation: 0 },
            // Entrance accents
            { instanceId: 'fh_plant', itemId: 'planta_vaso', gridX: 0, gridY: 9, rotation: 0 },
            { instanceId: 'fh_lamp', itemId: 'abajur_chao', gridX: 15, gridY: 9, rotation: 0 },
          ];
          decor.forEach((d) => this.placeFurnitureItem(d));

          if (!townHallChallengeAccepted || timeMinutes >= 1140) {
            this.spawnNpc('matt', 6.5, 6.2);
            this.spawnNpc('well', 9.2, 6.2);
          }

          // Cozy dog beds for Capitu & Megan inside Matt & Well's house
          const capituBed = this.add
            .image(2.1 * TILE, 5.2 * TILE, 'dog_bed_capitu')
            .setOrigin(0.5, 0.5)
            .setDepth(5.0 * TILE);
          this.entityLayer.add(capituBed);
          const meganBed = this.add
            .image(2.1 * TILE, 6.8 * TILE, 'dog_bed_megan')
            .setOrigin(0.5, 0.5)
            .setDepth(6.6 * TILE);
          this.entityLayer.add(meganBed);

          // Capitu (Schnauzer) & Megan (Shih Tzu) stay inside Matt & Well's house before 09:00 or from 18:30 onwards
          if (timeMinutes < 540 || timeMinutes >= 1110) {
            const houseDogs: Array<{ kind: 'capitu' | 'megan'; x: number; y: number; dir: 'left' | 'right' }> = [
              { kind: 'capitu', x: timeMinutes >= 1140 ? 2.1 : 5.5, y: timeMinutes >= 1140 ? 5.2 : 5.3, dir: 'right' },
              { kind: 'megan', x: timeMinutes >= 1140 ? 2.1 : 10.2, y: timeMinutes >= 1140 ? 6.8 : 5.8, dir: 'left' },
            ];
            for (const dg of houseDogs) {
              const spr = this.add.image(dg.x * TILE, dg.y * TILE, `${dg.kind}_${dg.dir}`).setOrigin(0.5, 0.85).setDepth(dg.y * TILE);
              this.entityLayer.add(spr);
              this.farmAnimals.push({
                kind: dg.kind,
                sprite: spr,
                x: dg.x,
                y: dg.y,
                targetX: dg.x + (Math.random() - 0.5) * 2.2,
                targetY: dg.y + (Math.random() - 0.5) * 1.6,
                dir: dg.dir,
                waitTimer: 0.6 + Math.random() * 1.4,
              });
            }
          }
          this.playerX = 8.5;
          this.playerY = this.mapRows - 1.5;
        } else if (loc === 'chicken_coop') {
          this.mapCols = 14;
          this.mapRows = 9;
          this.drawInteriorRoom(this.mapCols, this.mapRows, 'wood_light', '#cfa670');
          const mat = this.add.rectangle(7 * TILE, (this.mapRows - 1) * TILE + 6, TILE, 10, 0xab6527).setOrigin(0, 0);
          this.worldLayer.add(mat);
          this.doorTriggers.push({ x: 7.5, y: this.mapRows - 0.45, radius: 0.78, target: 'town' });

          // Scattered golden straw bedding patches on the coop floor
          const strawPatches = [
            { x: 2.2, y: 4.5, w: 2.4, h: 1.4 },
            { x: 6.0, y: 5.2, w: 2.8, h: 1.6 },
            { x: 10.2, y: 4.4, w: 2.2, h: 1.5 },
          ];
          for (const sp of strawPatches) {
            this.worldLayer.add(
              this.add.rectangle(sp.x * TILE, sp.y * TILE, sp.w * TILE, sp.h * TILE, 0xe8c766, 0.55).setOrigin(0, 0)
            );
          }

          // Water & grain feeder on left side
          const feeder = this.add
            .rectangle(0.6 * TILE, 3.4 * TILE, 1.1 * TILE, 1.3 * TILE, 0x8b5a3c)
            .setStrokeStyle(1, 0x3e2226)
            .setOrigin(0, 0)
            .setDepth(4.7 * TILE);
          const grain = this.add
            .rectangle(0.75 * TILE, 3.55 * TILE, 0.8 * TILE, 0.95 * TILE, 0xf2d16b)
            .setOrigin(0, 0)
            .setDepth(4.75 * TILE);
          this.entityLayer.add([feeder, grain]);
          this.solidBoxes.push({ minX: 0.6, maxX: 1.7, minY: 3.4, maxY: 4.7 });

          // 6 woven straw nesting boxes with proportional tiny eggs along the back wall (refill every new day!)
          const nestXs = [1.8, 3.8, 5.8, 7.8, 9.8, 11.8];
          nestXs.forEach((nx, idx) => {
            const alreadyCollected = eggsCollectedNests.has(idx);
            const nestSpr = this.add
              .image((nx + 0.5) * TILE, 1.8 * TILE, alreadyCollected ? 'nest_empty' : 'nest_egg')
              .setOrigin(0.5, 0.5)
              .setDepth(2.3 * TILE)
              .setInteractive({ useHandCursor: true });
            this.entityLayer.add(nestSpr);
            this.coopNestSprites[idx] = nestSpr;
            this.solidBoxes.push({ minX: nx, maxX: nx + 1.0, minY: 1.3, maxY: 2.3 });

            const collect = () => {
              if (eggsCollectedNests.has(idx)) {
                EventBus.emit(
                  GameEvents.SHOW_TOAST,
                  currentLang === 'pt-BR'
                    ? 'Este ninho já foi colhido hoje! Volte amanhã de manhã.'
                    : 'This nest has already been collected today! Come back tomorrow morning.'
                );
                return;
              }
              EventBus.emit(GameEvents.COLLECT_EGG, { nestIdx: idx });
            };
            nestSpr.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
              if (isInputFocused) return;
              if (ptr.leftButtonDown()) collect();
            });
            this.interactables.push({
              x: nx + 0.5,
              y: 2.7,
              radius: 1.25,
              prompt: currentLang === 'pt-BR' ? '[Espaço / Clicar] Colher Ovo' : '[Space / Click] Collect Egg',
              onInteract: collect,
            });
          });

          // At night (18:00+), all 6 chickens return inside the Coop to sleep & lay eggs!
          if (timeMinutes >= 1080) {
            const coopChickens = [
              { x: 2.8, y: 4.8 },
              { x: 4.8, y: 5.5 },
              { x: 6.8, y: 4.6 },
              { x: 8.8, y: 5.4 },
              { x: 10.6, y: 4.9 },
              { x: 5.5, y: 6.6 },
            ];
            for (const ch of coopChickens) {
              const spr = this.add
                .image(ch.x * TILE, ch.y * TILE, 'chicken_right')
                .setOrigin(0.5, 0.85)
                .setDepth(ch.y * TILE)
                .setTint(0xdbeafe);
              const zzz = this.add
                .text(ch.x * TILE, ch.y * TILE - 16, 'Zzz', {
                  fontFamily: 'monospace',
                  fontSize: '8px',
                  color: '#fef08a',
                  stroke: '#1e2136',
                  strokeThickness: 2,
                })
                .setOrigin(0.5, 1)
                .setDepth(ch.y * TILE + 2);
              this.entityLayer.add([spr, zzz]);
              this.farmAnimals.push({
                kind: 'chicken',
                sprite: spr,
                x: ch.x,
                y: ch.y,
                targetX: ch.x,
                targetY: ch.y,
                dir: 'right',
                waitTimer: 999,
              });
            }
          }
          this.playerX = 7.5;
          this.playerY = this.mapRows - 1.5;
        } else if (loc === 'cow_barn') {
          this.mapCols = 18;
          this.mapRows = 11;
          this.drawInteriorRoom(this.mapCols, this.mapRows, 'wood_light', '#b56757');
          const mat = this.add.rectangle(9 * TILE, (this.mapRows - 1) * TILE + 6, TILE, 10, 0xab6527).setOrigin(0, 0);
          this.worldLayer.add(mat);
          this.doorTriggers.push({ x: 9.5, y: this.mapRows - 0.45, radius: 0.78, target: 'town' });

          // 6 Smaller Hay Stalls & 6 Smaller Feeding Troughs (cochos) along the top wall
          const stallXs = [1.5, 4.2, 6.9, 9.6, 12.3, 15.0];
          stallXs.forEach((sx, idx) => {
            const hay = this.add
              .rectangle(sx * TILE, 1.7 * TILE, 1.9 * TILE, 1.8 * TILE, 0xe8c766)
              .setStrokeStyle(1, 0x9c7b2c)
              .setOrigin(0, 0);
            const trough = this.add
              .rectangle((sx + 0.45) * TILE, 1.45 * TILE, 1.0 * TILE, 0.35 * TILE, 0x8b5a3c)
              .setStrokeStyle(1, 0x3e2226)
              .setOrigin(0, 0)
              .setDepth(1.9 * TILE);
            const divL = this.add
              .rectangle(sx * TILE - 1, 1.7 * TILE, 3, 1.8 * TILE, 0x6b3e2e)
              .setOrigin(0, 0)
              .setDepth(3.5 * TILE);
            const divR = this.add
              .rectangle((sx + 1.9) * TILE - 2, 1.7 * TILE, 3, 1.8 * TILE, 0x6b3e2e)
              .setOrigin(0, 0)
              .setDepth(3.5 * TILE);
            this.worldLayer.add(hay);
            this.entityLayer.add([trough, divL, divR]);
            this.solidBoxes.push({ minX: sx + 0.25, maxX: sx + 1.65, minY: 1.4, maxY: 2.0 });

            // 6 Cows inside the barn (during day they roam; at night 18:00+ they sleep in their stalls!)
            const isNightBarn = timeMinutes >= 1080;
            const startX = sx + 0.95;
            const startY = isNightBarn ? 3.1 : 5.2 + (idx % 2) * 1.4;
            const cowSpr = this.add
              .image(startX * TILE, startY * TILE, isNightBarn ? 'cow_right' : idx % 2 === 0 ? 'cow_right' : 'cow_left')
              .setOrigin(0.5, 0.85)
              .setDepth(startY * TILE)
              .setInteractive({ useHandCursor: true });
            if (isNightBarn) {
              cowSpr.setTint(0xdbeafe);
              const zzz = this.add
                .text(startX * TILE, startY * TILE - 20, 'Zzz', {
                  fontFamily: 'monospace',
                  fontSize: '8px',
                  color: '#fef08a',
                  stroke: '#1e2136',
                  strokeThickness: 2,
                })
                .setOrigin(0.5, 1)
                .setDepth(startY * TILE + 2);
              this.entityLayer.add(zzz);
            }
            this.entityLayer.add(cowSpr);

            const cowObj: FarmAnimal = {
              kind: 'cow',
              sprite: cowSpr,
              x: startX,
              y: startY,
              targetX: isNightBarn ? startX : startX + (Math.random() - 0.5) * 1.5,
              targetY: isNightBarn ? startY : startY + (Math.random() - 0.5) * 1.0,
              dir: isNightBarn ? 'right' : idx % 2 === 0 ? 'right' : 'left',
              waitTimer: 0.8 + Math.random() * 1.5,
              stallIndex: idx,
              stallX: sx + 0.95,
              stallY: 3.1,
              inStall: isNightBarn,
              returningToStall: false,
            };
            cowSpr.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
              if (isInputFocused) return;
              if (ptr.leftButtonDown()) this.handleCowInteract(cowObj);
            });
            this.farmAnimals.push(cowObj);
          });

          this.playerX = 9.5;
          this.playerY = this.mapRows - 1.5;
        } else if (loc === 'family_house') {
          this.mapCols = 16;
          this.mapRows = 11;
          this.drawInteriorRoom(this.mapCols, this.mapRows, 'wood_light', '#f2e2ce');
          const mat = this.add.rectangle(8 * TILE, (this.mapRows - 1) * TILE + 6, TILE, 10, 0xab6527).setOrigin(0, 0);
          this.worldLayer.add(mat);
          this.doorTriggers.push({ x: 8.5, y: this.mapRows - 0.45, radius: 0.78, target: 'town' });

          // Parents' Bedroom (Claudir & Cleci, top-left)
          const bed = this.add.image(1 * TILE, 0.3 * TILE, 'furn_bed').setOrigin(0, 0).setDepth(2 * TILE);
          this.entityLayer.add(bed);
          this.solidBoxes.push({ minX: 1.1, maxX: 2.9, minY: 0.4, maxY: 2.2 });

          // Arthur's Bedroom Partition (top-right, x: 11..15.5, y: 0..4.5)
          const arthurWall = this.add
            .rectangle(10.8 * TILE, 0, 0.3 * TILE, 4.3 * TILE, 0x8b5a3c)
            .setStrokeStyle(1, 0x3e2226)
            .setOrigin(0, 0)
            .setDepth(4.3 * TILE);
          this.entityLayer.add(arthurWall);
          this.solidBoxes.push({ minX: 10.8, maxX: 11.1, minY: 0, maxY: 4.3 });

          // Arthur's Bed (second bed!) + Emma the sleeping black cat with yellow eyes (solid & non-walkable!)
          const arthurBed = this.add.image(13.8 * TILE, 0.3 * TILE, 'furn_kids_bed').setOrigin(0, 0).setDepth(2 * TILE);
          this.entityLayer.add(arthurBed);
          this.solidBoxes.push({ minX: 13.7, maxX: 15.4, minY: 0.25, maxY: 2.25 });
          const emmaSpr = this.add.image(14.5 * TILE, 1.15 * TILE, 'cat_emma').setOrigin(0.5, 0.5).setDepth(2.1 * TILE);
          this.entityLayer.add(emmaSpr);
          this.solidBoxes.push({ minX: 14.0, maxX: 15.0, minY: 0.7, maxY: 1.8 });
          this.farmAnimals.push({
            kind: 'emma',
            sprite: emmaSpr,
            x: 14.5,
            y: 1.15,
            targetX: 14.5,
            targetY: 1.15,
            dir: 'right',
            waitTimer: 999,
          });
          this.interactables.push({
            x: 14.5,
            y: 2.2,
            radius: 1.5,
            prompt: currentLang === 'pt-BR' ? '[Espaço] Emma' : '[Space] Emma',
            onInteract: () => {
              this.tweens.add({
                targets: emmaSpr,
                y: 1.15 * TILE - 3,
                duration: 110,
                yoyo: true,
              });
              EventBus.emit(GameEvents.OPEN_PET_DIALOGUE, { petId: 'emma' });
            },
          });

          // Arthur's TV showing GTA 6 Vice City + PlayStation 5 console
          const gtaTv = this.add.image(12.2 * TILE, 1.0 * TILE, 'tv_gta6').setOrigin(0.5, 0.5).setDepth(1.75 * TILE);
          this.entityLayer.add(gtaTv);
          const ps5Spr = this.add.image(13.35 * TILE, 1.15 * TILE, 'ps5_console').setOrigin(0.5, 0.5).setDepth(1.8 * TILE);
          this.entityLayer.add(ps5Spr);
          this.solidBoxes.push({ minX: 11.1, maxX: 13.85, minY: 0.3, maxY: 1.95 });
          this.interactables.push({
            x: 12.4,
            y: 2.4,
            radius: 1.4,
            prompt: currentLang === 'pt-BR' ? '[Espaço] TV com GTA 6 no PS5' : '[Space] TV with GTA 6 on PS5',
            onInteract: () => {
              EventBus.emit(
                GameEvents.SHOW_TOAST,
                currentLang === 'pt-BR'
                  ? 'Arthur deixou o GTA 6 rodando no PS5! Vice City está incrível na TV!'
                  : 'Arthur left GTA 6 running on the PS5! Vice City looks awesome on TV!'
              );
            },
          });

          const decor: PlacedFurniture[] = [
            // Living room & dining area
            { instanceId: 'fh_fam_fire', itemId: 'lareira_aconchegante', gridX: 4, gridY: 0, rotation: 0 },
            { instanceId: 'fh_fam_book', itemId: 'estante_livros', gridX: 7, gridY: 0, rotation: 0 },
            { instanceId: 'fh_fam_rug', itemId: 'tapete_cozy', gridX: 4, gridY: 2, rotation: 0 },
            { instanceId: 'fh_fam_sofa', itemId: 'sofa_cozy', gridX: 4, gridY: 4, rotation: 0 },
            { instanceId: 'fh_fam_tbl', itemId: 'mesa_madeira', gridX: 4, gridY: 7, rotation: 0 },
            { instanceId: 'fh_fam_ch1', itemId: 'cadeira_madeira', gridX: 4, gridY: 6, rotation: 0 },
            { instanceId: 'fh_fam_ch2', itemId: 'cadeira_madeira', gridX: 5, gridY: 8, rotation: 0 },
            { instanceId: 'fh_fam_plant', itemId: 'planta_vaso', gridX: 0, gridY: 9, rotation: 0 },
            { instanceId: 'fh_fam_lamp', itemId: 'abajur_chao', gridX: 0, gridY: 1, rotation: 0 },
            // Arthur's bedroom cozy touches
            { instanceId: 'fh_art_rug', itemId: 'tapete_redondo', gridX: 12, gridY: 2.2, rotation: 0 },
            { instanceId: 'fh_art_puff', itemId: 'poltrona_puff', gridX: 14, gridY: 3.1, rotation: 0 },
            { instanceId: 'fh_art_lamp', itemId: 'abajur_chao', gridX: 15, gridY: 1, rotation: 0 },
          ];
          decor.forEach((d) => this.placeFurnitureItem(d));

          // Outside workshop hours (before 08:00 or from 17:00 onwards), Arthur is at home; Claudir & Cleci return home after 21:00 or before 08:00
          if (timeMinutes < 480 || timeMinutes >= 1020) {
            this.spawnNpc('arthur', 12.6, 3.0);
          }
          if (timeMinutes < 480 || timeMinutes >= 1260) {
            this.spawnNpc('claudir', 5.2, 5.4);
            this.spawnNpc('cleci', 9.2, 6.2);
          }

          // Illa Maria (fluffy cream-champagne Pomeranian) stays inside before 09:00 or from 18:30 onwards
          if (timeMinutes < 540 || timeMinutes >= 1110) {
            const illaSpr = this.add
              .image(6.5 * TILE, 6.8 * TILE, 'illa_maria_right')
              .setOrigin(0.5, 0.85)
              .setDepth(6.8 * TILE);
            this.entityLayer.add(illaSpr);
            this.farmAnimals.push({
              kind: 'illa_maria',
              sprite: illaSpr,
              x: 6.5,
              y: 6.8,
              targetX: 8.2,
              targetY: 7.2,
              dir: 'right',
              waitTimer: 0.8,
            });
          }
          this.addIndoorXmasTree(14.5, 8.6);
          this.playerX = 8.5;
          this.playerY = this.mapRows - 1.5;
        } else if (loc === 'mechanic_shop') {
          this.mapCols = 15;
          this.mapRows = 10;
          this.drawInteriorRoom(this.mapCols, this.mapRows, 'tile_floor', '#cbd5e1');
          const mat = this.add.rectangle(7 * TILE, (this.mapRows - 1) * TILE + 6, TILE, 10, 0x475569).setOrigin(0, 0);
          this.worldLayer.add(mat);
          this.doorTriggers.push({ x: 7.5, y: this.mapRows - 0.45, radius: 0.78, target: 'town' });

          // Mechanic workbench & tool tables on the left
          const bench = this.add
            .rectangle(1.2 * TILE, 1.5 * TILE, 4.2 * TILE, 1.1 * TILE, 0x475569)
            .setStrokeStyle(1, 0x1e293b)
            .setOrigin(0, 0)
            .setDepth(2.6 * TILE);
          this.entityLayer.add(bench);
          this.solidBoxes.push({ minX: 1.2, maxX: 5.4, minY: 1.5, maxY: 2.6 });

          // Electric motors being rewound, red toolboxes & stacked tires for authentic mechanic workshop vibe
          const shopProps: Array<{ tex: string; x: number; y: number; solid?: boolean }> = [
            { tex: 'prop_motor', x: 2.0, y: 2.0 },
            { tex: 'prop_motor', x: 3.4, y: 2.0 },
            { tex: 'prop_toolbox', x: 4.8, y: 2.0 },
            { tex: 'prop_motor', x: 2.4, y: 5.3 },
            { tex: 'prop_tires', x: 1.4, y: 7.5, solid: true },
            { tex: 'prop_tires', x: 2.4, y: 7.8, solid: true },
            { tex: 'prop_toolbox', x: 13.5, y: 7.6, solid: true },
            { tex: 'prop_motor', x: 12.2, y: 7.8, solid: true },
          ];
          for (const sp of shopProps) {
            const pSpr = this.add.image(sp.x * TILE, sp.y * TILE, sp.tex).setOrigin(0.5, 0.75).setDepth((sp.y + 0.7) * TILE);
            this.entityLayer.add(pSpr);
            if (sp.solid) {
              this.solidBoxes.push({ minX: sp.x - 0.45, maxX: sp.x + 0.45, minY: sp.y - 0.35, maxY: sp.y + 0.35 });
            }
          }

          const decor: PlacedFurniture[] = [
            { instanceId: 'mech_pc', itemId: 'pc_setup', gridX: 10, gridY: 1, rotation: 0 },
            { instanceId: 'mech_pc_ch', itemId: 'cadeira_madeira', gridX: 10, gridY: 2, rotation: 0 },
            { instanceId: 'mech_tbl', itemId: 'mesa_madeira', gridX: 2, gridY: 5, rotation: 0 },
            { instanceId: 'mech_book', itemId: 'estante_livros', gridX: 7, gridY: 0, rotation: 0 },
            { instanceId: 'mech_lamp', itemId: 'abajur_chao', gridX: 13, gridY: 1, rotation: 0 },
          ];
          decor.forEach((d) => this.placeFurnitureItem(d));

          // During workshop hours (08:00-17:00), Claudir & Arthur rewind motors and Cleci handles invoices/admin at the computer
          if (timeMinutes >= 480 && timeMinutes < 1020) {
            this.spawnNpc('claudir', 4.4, 4.2);
            this.spawnNpc('arthur', 6.0, 4.5);
            this.spawnNpc('cleci', 11.4, 3.0);
          }
          this.playerX = 7.5;
          this.playerY = this.mapRows - 1.5;
        } else if (loc === 'art_atelier') {
          this.mapCols = 12;
          this.mapRows = 10;
          this.drawInteriorRoom(this.mapCols, this.mapRows, 'wood_light', '#f5e1ee');
          const mat = this.add.rectangle(5.5 * TILE, (this.mapRows - 1) * TILE + 6, TILE, 10, 0x9d174d).setOrigin(0, 0);
          this.worldLayer.add(mat);
          this.doorTriggers.push({ x: 6.0, y: this.mapRows - 0.45, radius: 0.78, target: 'town' });

          const decor: PlacedFurniture[] = [
            { instanceId: 'art_rug1', itemId: 'tapete_cozy', gridX: 4, gridY: 3, rotation: 0 },
            { instanceId: 'art_rug2', itemId: 'tapete_redondo', gridX: 8, gridY: 5, rotation: 0 },
            { instanceId: 'art_book', itemId: 'estante_livros', gridX: 5, gridY: 0, rotation: 0 },
            { instanceId: 'art_tbl', itemId: 'mesa_madeira', gridX: 5, gridY: 5, rotation: 0 },
            { instanceId: 'art_ch', itemId: 'cadeira_madeira', gridX: 5, gridY: 4, rotation: 0 },
            { instanceId: 'art_plant1', itemId: 'planta_vaso', gridX: 0, gridY: 8, rotation: 0 },
            { instanceId: 'art_plant2', itemId: 'planta_vaso', gridX: 11, gridY: 8, rotation: 0 },
            { instanceId: 'art_lamp', itemId: 'abajur_chao', gridX: 11, gridY: 1, rotation: 0 },
          ];
          decor.forEach((d) => this.placeFurnitureItem(d));

          // Handmade ceramic pottery, painting easels, Harry Potter & One Piece corners!
          const atelierProps: Array<{
            tex: string;
            x: number;
            y: number;
            promptPt?: string;
            promptEn?: string;
            toastPt?: string;
            toastEn?: string;
          }> = [
            { tex: 'prop_easel', x: 2.0, y: 1.8 },
            { tex: 'prop_easel', x: 8.6, y: 1.8 },
            { tex: 'prop_pottery', x: 1.6, y: 4.5 },
            { tex: 'prop_pottery', x: 1.6, y: 6.6 },
            { tex: 'prop_pottery', x: 10.4, y: 4.5 },
            {
              tex: 'prop_hp',
              x: 3.4,
              y: 1.6,
              promptPt: '[Espaço] Cantinho de Harry Potter',
              promptEn: '[Space] Harry Potter Corner',
              toastPt: 'Cachecol da Grifinória, varinha mágica e óculos redondos da Roberta!',
              toastEn: "Roberta's Gryffindor scarf, magic wand & round glasses!",
            },
            {
              tex: 'prop_op',
              x: 10.2,
              y: 2.0,
              promptPt: '[Espaço] Cantinho de One Piece',
              promptEn: '[Space] One Piece Corner',
              toastPt: 'O Chapéu de Palha e uma mini bandeira pirata inspirando a Roberta!',
              toastEn: 'The Straw Hat and a mini pirate flag inspiring Roberta!',
            },
          ];
          for (const ap of atelierProps) {
            const pSpr = this.add.image(ap.x * TILE, ap.y * TILE, ap.tex).setOrigin(0.5, 0.75).setDepth((ap.y + 0.6) * TILE);
            this.entityLayer.add(pSpr);
            this.solidBoxes.push({ minX: ap.x - 0.45, maxX: ap.x + 0.45, minY: ap.y - 0.35, maxY: ap.y + 0.35 });
            if (ap.promptPt && ap.toastPt) {
              this.interactables.push({
                x: ap.x,
                y: ap.y + 0.85,
                radius: 1.3,
                prompt: currentLang === 'pt-BR' ? ap.promptPt : ap.promptEn ?? ap.promptPt,
                onInteract: () => {
                  EventBus.emit(
                    GameEvents.SHOW_TOAST,
                    currentLang === 'pt-BR' ? ap.toastPt! : ap.toastEn ?? ap.toastPt!
                  );
                },
              });
            }
          }

          if (timeMinutes < 1140) {
            this.spawnNpc('roberta', 6.0, 3.5);
          }
          this.playerX = 6.0;
          this.playerY = this.mapRows - 1.5;
        } else if (loc === 'town_hall_1') {
          this.mapCols = 18;
          this.mapRows = 12;
          this.drawInteriorRoom(this.mapCols, this.mapRows, 'tile_floor', '#e8d8b5');
          const mat = this.add.rectangle(9 * TILE, (this.mapRows - 1) * TILE + 6, TILE, 10, 0x9e2a2b).setOrigin(0, 0);
          this.worldLayer.add(mat);
          this.doorTriggers.push({ x: 9.5, y: this.mapRows - 0.45, radius: 0.78, target: 'town' });

          // Treasury Room (Tesouraria) on left side (x: 1..6.5, y: 0..6)
          const treasCounter = this.add
            .rectangle(1 * TILE, 5.2 * TILE, 5.5 * TILE, 0.9 * TILE, 0x6b3e2e)
            .setStrokeStyle(1, 0x3e2226)
            .setOrigin(0, 0)
            .setDepth(6.1 * TILE);
          const safeSpr = this.add.image(2.2 * TILE, 1.5 * TILE, 'treasury_safe').setOrigin(0.5, 0.75).setDepth(1.8 * TILE);
          this.entityLayer.add([treasCounter, safeSpr]);
          this.solidBoxes.push({ minX: 1, maxX: 6.5, minY: 5.1, maxY: 6.1 });
          this.solidBoxes.push({ minX: 1.5, maxX: 2.9, minY: 1.0, maxY: 1.9 });

          // Grand Staircase to 2nd Floor (Mayor's Office)
          const stairsUp = this.add.image(15.5 * TILE, 1.6 * TILE, 'townhall_stairs').setOrigin(0.5, 0.5).setDepth(2.2 * TILE);
          this.entityLayer.add(stairsUp);
          this.doorTriggers.push({ x: 15.5, y: 2.2, radius: 0.85, target: 'town_hall_2' });
          this.interactables.push({
            x: 15.5,
            y: 2.5,
            radius: 1.4,
            prompt:
              currentLang === 'pt-BR'
                ? '[Espaço] Subir para o Gabinete do Prefeito (2º Andar)'
                : "[Space] Go Upstairs to Mayor's Office (2nd Floor)",
            onInteract: () => this.loadLocation('town_hall_2', 'town_hall_1'),
          });

          const decor: PlacedFurniture[] = [
            // Treasury (Tesouraria)
            { instanceId: 'th_tr_pc', itemId: 'pc_setup', gridX: 4, gridY: 2, rotation: 0 },
            { instanceId: 'th_tr_ch', itemId: 'cadeira_madeira', gridX: 4, gridY: 3, rotation: 0 },
            { instanceId: 'th_tr_bk', itemId: 'estante_livros', gridX: 4, gridY: 0, rotation: 0 },
            // Grand Civic Lobby
            { instanceId: 'th_rug', itemId: 'tapete_cozy', gridX: 8, gridY: 5, rotation: 0 },
            { instanceId: 'th_sofa', itemId: 'sofa_cozy', gridX: 12, gridY: 6, rotation: 0 },
            { instanceId: 'th_bk2', itemId: 'estante_livros', gridX: 9, gridY: 0, rotation: 0 },
            { instanceId: 'th_pl1', itemId: 'planta_vaso', gridX: 0.5, gridY: 10.2, rotation: 0 },
            { instanceId: 'th_pl2', itemId: 'planta_vaso', gridX: 16.5, gridY: 10.2, rotation: 0 },
            { instanceId: 'th_lamp', itemId: 'abajur_chao', gridX: 12, gridY: 1, rotation: 0 },
          ];
          decor.forEach((d) => this.placeFurnitureItem(d));

          // Jean, the strict City Accountant, in the Treasury until 18:00!
          if (timeMinutes < 1080) {
            this.spawnNpc('jean', 3.5, 4.4, 1080);
          }
          this.playerX = spawnFrom === 'town_hall_2' ? 15.5 : 9.5;
          this.playerY = spawnFrom === 'town_hall_2' ? 3.2 : this.mapRows - 1.5;
        } else if (loc === 'town_hall_2') {
          this.mapCols = 16;
          this.mapRows = 11;
          this.drawInteriorRoom(this.mapCols, this.mapRows, 'wood_dark', '#d9c193');

          // Staircase back down to 1st Floor
          const stairsDown = this.add.image(13.8 * TILE, 1.6 * TILE, 'townhall_stairs').setOrigin(0.5, 0.5).setDepth(2.2 * TILE);
          this.entityLayer.add(stairsDown);
          this.doorTriggers.push({ x: 13.8, y: 2.2, radius: 0.85, target: 'town_hall_1' });
          this.interactables.push({
            x: 13.8,
            y: 2.5,
            radius: 1.4,
            prompt:
              currentLang === 'pt-BR'
                ? '[Espaço] Descer para a Tesouraria (1º Andar)'
                : '[Space] Go Downstairs to 1st Floor',
            onInteract: () => this.loadLocation('town_hall_1', 'town_hall_2'),
          });

          const decor: PlacedFurniture[] = [
            { instanceId: 'th2_fire', itemId: 'lareira_aconchegante', gridX: 6, gridY: 0, rotation: 0 },
            { instanceId: 'th2_bk1', itemId: 'estante_livros', gridX: 2, gridY: 0, rotation: 0 },
            { instanceId: 'th2_bk2', itemId: 'estante_livros', gridX: 9, gridY: 0, rotation: 0 },
            { instanceId: 'th2_rug', itemId: 'tapete_cozy', gridX: 5, gridY: 4, rotation: 0 },
            { instanceId: 'th2_desk', itemId: 'mesa_madeira', gridX: 5.5, gridY: 2.5, rotation: 0 },
            { instanceId: 'th2_ch', itemId: 'cadeira_madeira', gridX: 6, gridY: 1.8, rotation: 0 },
            { instanceId: 'th2_sofa', itemId: 'sofa_cozy', gridX: 2, gridY: 6.5, rotation: 0 },
            { instanceId: 'th2_pl1', itemId: 'planta_vaso', gridX: 0.5, gridY: 9, rotation: 0 },
            { instanceId: 'th2_lamp', itemId: 'abajur_chao', gridX: 14.5, gridY: 9, rotation: 0 },
          ];
          decor.forEach((d) => this.placeFurnitureItem(d));

          // Mayor Matt in his 2nd-floor office!
          if (townHallChallengeAccepted && timeMinutes < 900) {
            this.spawnNpc('matt', 6.5, 4.0);
          }
          this.playerX = 13.8;
          this.playerY = 3.2;
        } else if (loc === 'npc_house_bento') {
          this.mapCols = 12;
          this.mapRows = 9;
          this.setupFurnishedNpcApt(12, 9, 'bento', '#d97c5b');
          this.playerX = 6.5;
          this.playerY = 7.5;
        } else if (loc === 'npc_house_marina') {
          this.mapCols = 12;
          this.mapRows = 9;
          this.setupFurnishedNpcApt(12, 9, 'marina', '#eb7a6c');
          this.playerX = 6.5;
          this.playerY = 7.5;
        } else if (loc === 'npc_house_clara') {
          this.mapCols = 12;
          this.mapRows = 9;
          this.setupFurnishedNpcApt(12, 9, 'clara', '#6aa3c4');
          this.playerX = 6.5;
          this.playerY = 7.5;
        } else if (loc === 'npc_house_lucas') {
          this.mapCols = 12;
          this.mapRows = 9;
          this.setupFurnishedNpcApt(12, 9, 'lucas', '#8ad6a7');
          this.playerX = 6.5;
          this.playerY = 7.5;
        } else if (loc === 'npc_house_maya') {
          this.mapCols = 12;
          this.mapRows = 9;
          this.setupFurnishedNpcApt(12, 9, 'maya', '#4ca688');
          this.playerX = 6.5;
          this.playerY = 7.5;
        } else if (loc === 'npc_house_leo') {
          this.mapCols = 12;
          this.mapRows = 9;
          this.setupFurnishedNpcApt(12, 9, 'leo', '#6aa3c4');
          this.playerX = 6.5;
          this.playerY = 7.5;
        } else if (loc === 'npc_house_sofia') {
          this.mapCols = 12;
          this.mapRows = 9;
          this.setupFurnishedNpcApt(12, 9, 'sofia', '#92c956');
          this.playerX = 6.5;
          this.playerY = 7.5;
        } else if (loc === 'npc_house_gina') {
          this.mapCols = 12;
          this.mapRows = 9;
          this.setupFurnishedNpcApt(12, 9, 'gina', '#eb7a6c');
          this.playerX = 6.5;
          this.playerY = 7.5;
        }

        if (loc in COMMERCIAL_VENUES) {
          const vKey = loc as CommercialVenue;
          const vCfg = COMMERCIAL_VENUES[vKey];
          if (timeMinutes < vCfg.closeMin) {
            let vi = 0;
            venueVisitors[vKey].forEach((vId) => {
              const spot = vCfg.spots[vi % vCfg.spots.length];
              this.spawnNpc(vId, spot.x, spot.y, vCfg.closeMin);
              const vNpc = this.npcs[this.npcs.length - 1];
              if (vNpc) {
                vNpc.targetX = spot.x;
                vNpc.targetY = spot.y;
                vNpc.waitTimer = 4 + vi * 2;
              }
              vi += 1;
            });
          }
        }

        this.playerSprite.setPosition(this.playerX * TILE, this.playerY * TILE);
        this.playerShadow.setPosition(this.playerX * TILE, this.playerY * TILE);
        this.updateCameraFit();
      }

      private isWalkable(wx: number, wy: number, ignoreAnimal?: FarmAnimal): boolean {
        const margin = 0.42;
        if (wx < margin || wx > this.mapCols - margin || wy < margin || wy > this.mapRows - margin) {
          return false;
        }
        const r = 0.3;
        for (const box of this.solidBoxes) {
          if (wx + r > box.minX && wx - r < box.maxX && wy + r > box.minY && wy - r < box.maxY) {
            return false;
          }
        }
        // Animals do not block player movement so they never obstruct doors or narrow paths
        if (ignoreAnimal) {
          // Moving animals should not walk onto the player's tile
          if (Math.hypot(wx - this.playerX, wy - this.playerY) < 0.55) {
            return false;
          }
        }
        return true;
      }

      private drawBubbleBox(bg: Phaser.GameObjects.Graphics, txt: Phaser.GameObjects.Text, cx: number, topY: number) {
        bg.clear();
        const w = Math.max(24, txt.width + 10);
        const h = Math.max(14, txt.height + 6);
        txt.setPosition(cx, topY - 4);
        bg.fillStyle(0xf5eedc, 0.96);
        bg.lineStyle(1, 0x3e2226, 0.9);
        bg.fillRect(cx - w / 2, topY - h, w, h);
        bg.strokeRect(cx - w / 2, topY - h, w, h);
      }

      update(time: number, delta: number) {
        const dt = Math.min(0.05, delta / 1000);
        if (previewMode) {
          // Center camera directly on the city buildings, avenue, crosswalks & NPCs!
          const cam = this.cameras.main;
          const t = time * 0.00025;
          const focusX = (28 + Math.sin(t) * 9) * TILE;
          const focusY = (34.5 + Math.cos(t * 0.8) * 2.5) * TILE;
          cam.centerOn(focusX, focusY);
          for (const npc of this.npcs) {
            const d = Math.hypot(npc.targetX - npc.x, npc.targetY - npc.y);
            if (d > 0.15) {
              const dx = (npc.targetX - npc.x) / d;
              const dy = (npc.targetY - npc.y) / d;
              const sx = npc.x + dx * dt * 1.3;
              const sy = npc.y + dy * dt * 1.3;
              if (this.isWalkable(sx, sy)) {
                npc.x = sx;
                npc.y = sy;
                npc.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
                npc.walkTime += dt * 6;
              } else {
                npc.targetX = npc.x;
                npc.targetY = npc.y;
              }
            } else {
              npc.waitTimer -= dt;
              if (npc.waitTimer <= 0) {
                npc.waitTimer = 2 + Math.random() * 2;
                npc.targetX = Math.max(12, Math.min(42, npc.x + (Math.random() - 0.5) * 6));
                npc.targetY = Math.max(32, Math.min(39, npc.y + (Math.random() - 0.5) * 4));
              }
            }
            const nf = Math.hypot(npc.targetX - npc.x, npc.targetY - npc.y) > 0.15 ? (Math.floor(npc.walkTime) % 2 === 0 ? 1 : 2) : 0;
            npc.sprite.setTexture(`char_${npc.id}_${npc.dir}_${nf}`).setPosition(npc.x * TILE, npc.y * TILE).setDepth(npc.y * TILE);
            npc.label.setPosition(npc.x * TILE, npc.y * TILE - 34);
          }
          return;
        }
        if (doorCooldown > 0) doorCooldown -= dt;
        if (closedToastCooldown > 0) closedToastCooldown -= dt;

        if (introInBed) {
          this.playerSprite
            .setTexture('char_player_sleep')
            .setRotation(0)
            .setPosition(2.0 * TILE, 2.05 * TILE)
            .setDepth(2.5 * TILE)
            .setVisible(true);
          this.playerShadow.setVisible(false);

          if (this.lastPrompt !== TEXT[currentLang].promptDoorbell) {
            this.lastPrompt = TEXT[currentLang].promptDoorbell;
            EventBus.emit(GameEvents.INTERACTION_PROMPT, this.lastPrompt);
          }

          if (
            !isInputFocused &&
            (this.cursors.up.isDown ||
              this.cursors.down.isDown ||
              this.cursors.left.isDown ||
              this.cursors.right.isDown ||
              this.wasd.W.isDown ||
              this.wasd.A.isDown ||
              this.wasd.S.isDown ||
              this.wasd.D.isDown ||
              this.spaceKey.isDown ||
              Math.hypot(virtualMoveX, virtualMoveY) > 0.2)
          ) {
            introInBed = false;
            this.playerShadow.setVisible(true);
            this.playerX = 3.2;
            this.playerY = 1.8;
            this.playerSprite.setPosition(this.playerX * TILE, this.playerY * TILE);
          }
          return;
        }

        if (isSleeping) {
          sleepTimer -= dt;
          // Upright vertical sleep pose centered on top of the bed mattress (head on pillow at top!)
          this.playerSprite
            .setTexture('char_player_sleep')
            .setRotation(0)
            .setPosition(2.0 * TILE, 2.05 * TILE)
            .setDepth(2.5 * TILE);
          this.playerShadow.setVisible(false);
          if (sleepTimer <= 0) {
            isSleeping = false;
            this.playerShadow.setVisible(true);
            this.playerX = 3.2;
            this.playerY = 1.8;
          }
          return;
        }

        let mx = 0;
        let my = 0;
        if (!isInputFocused && !introGuestsEntering && !isCastingFish) {
          if (this.cursors.up.isDown || this.wasd.W.isDown) my -= 1;
          if (this.cursors.down.isDown || this.wasd.S.isDown) my += 1;
          if (this.cursors.left.isDown || this.wasd.A.isDown) mx -= 1;
          if (this.cursors.right.isDown || this.wasd.D.isDown) mx += 1;
          if (Math.hypot(virtualMoveX, virtualMoveY) > 0.12) {
            mx += virtualMoveX;
            my += virtualMoveY;
          }
        }

        const onFrozenIce =
          CHRISTMAS_THEME &&
          currentLocation === 'town' &&
          ((this.playerX >= 74 && this.playerX <= 81 && this.playerY >= 45 && this.playerY <= 50) ||
            (this.playerX >= 3 && this.playerX <= 7 && this.playerY >= 8 && this.playerY <= 10));

        const baseSpeed = bikeOwned && currentLocation === 'town' ? 6.8 : 4.6;
        const isMoving = mx !== 0 || my !== 0;

        if (onFrozenIce) {
          const iceMaxSpeed = baseSpeed * 1.15;
          if (isMoving) {
            const len = Math.hypot(mx, my);
            const dx = mx / len;
            const dy = my / len;
            if (Math.abs(dx) > Math.abs(dy)) {
              this.playerDir = dx < 0 ? 'left' : 'right';
            } else {
              this.playerDir = dy < 0 ? 'up' : 'down';
            }
            const accel = 9.5 * dt;
            this.iceVelX += dx * accel;
            this.iceVelY += dy * accel;
            const vLen = Math.hypot(this.iceVelX, this.iceVelY);
            if (vLen > iceMaxSpeed) {
              this.iceVelX = (this.iceVelX / vLen) * iceMaxSpeed;
              this.iceVelY = (this.iceVelY / vLen) * iceMaxSpeed;
            }
            this.walkTime += dt * 6;
          } else {
            // Smooth low-friction glide when releasing movement keys on ice
            const friction = Math.pow(0.28, dt);
            this.iceVelX *= friction;
            this.iceVelY *= friction;
            if (Math.abs(this.iceVelX) < 0.08) this.iceVelX = 0;
            if (Math.abs(this.iceVelY) < 0.08) this.iceVelY = 0;
          }

          if (this.iceVelX !== 0 || this.iceVelY !== 0) {
            const nx = this.playerX + this.iceVelX * dt;
            const ny = this.playerY + this.iceVelY * dt;
            if (this.isWalkable(nx, this.playerY)) {
              this.playerX = nx;
            } else {
              this.iceVelX = 0;
            }
            if (this.isWalkable(this.playerX, ny)) {
              this.playerY = ny;
            } else {
              this.iceVelY = 0;
            }
            this.playerX = Math.max(0.45, Math.min(this.mapCols - 0.45, this.playerX));
            this.playerY = Math.max(0.45, Math.min(this.mapRows - 0.45, this.playerY));
          }
        } else {
          this.iceVelX = 0;
          this.iceVelY = 0;
          if (isMoving) {
            const len = Math.hypot(mx, my);
            const dx = mx / len;
            const dy = my / len;
            if (Math.abs(dx) > Math.abs(dy)) {
              this.playerDir = dx < 0 ? 'left' : 'right';
            } else {
              this.playerDir = dy < 0 ? 'up' : 'down';
            }
            const speed = baseSpeed * dt;
            const nx = this.playerX + dx * speed;
            const ny = this.playerY + dy * speed;
            if (this.isWalkable(nx, this.playerY)) this.playerX = nx;
            if (this.isWalkable(this.playerX, ny)) this.playerY = ny;
            this.playerX = Math.max(0.45, Math.min(this.mapCols - 0.45, this.playerX));
            this.playerY = Math.max(0.45, Math.min(this.mapRows - 0.45, this.playerY));
            this.walkTime += dt * 9;
          }
        }

        const isSliding = onFrozenIce && !isMoving && Math.hypot(this.iceVelX, this.iceVelY) > 0.15;
        const frame = isMoving && !isSliding ? (Math.floor(this.walkTime) % 2 === 0 ? 1 : 2) : 0;
        const playerTex = `char_player_${this.playerDir}_${frame}`;
        if (this.playerSprite.texture.key !== playerTex) {
          this.playerSprite.setTexture(playerTex);
        }
        this.playerSprite
          .setPosition(this.playerX * TILE, this.playerY * TILE)
          .setDepth(this.playerY * TILE);
        this.playerShadow
          .setPosition(this.playerX * TILE, this.playerY * TILE)
          .setDepth(this.playerY * TILE - 1);

        const showPlayerUmbrella = weather === 'Chuvoso' && currentLocation === 'town' && !isSleeping;
        if (showPlayerUmbrella) {
          const umbOffsetX = this.playerDir === 'left' ? -3 : 3;
          this.playerUmbrellaSprite
            .setPosition(this.playerX * TILE + umbOffsetX, this.playerY * TILE - 13)
            .setDepth(this.playerY * TILE + 2)
            .setVisible(true);
        } else if (this.playerUmbrellaSprite.visible) {
          this.playerUmbrellaSprite.setVisible(false);
        }

        if (heldItemId && !isSleeping && this.playerDir !== 'up') {
          const isHandleTool =
            heldItemId === 'axe' || heldItemId === 'scythe' || heldItemId === 'fishing_rod';
          const facingLeft = this.playerDir === 'left';
          const handOffsetX = facingLeft ? -1 : this.playerDir === 'right' ? 1 : 4;
          const handOffsetY = isHandleTool ? (this.playerDir === 'down' ? -8 : -9) : -10;
          const itemDepth = this.playerY * TILE + 1;
          this.heldItemSprite
            .setTexture(`item_${heldItemId}`)
            .setOrigin(isHandleTool ? (facingLeft ? 0.88 : 0.12) : 0.5, isHandleTool ? 0.88 : 0.5)
            .setFlipX(isHandleTool && facingLeft)
            .setAngle(isHandleTool ? this.toolSwingAngle : 0)
            .setPosition(this.playerX * TILE + handOffsetX, this.playerY * TILE + handOffsetY)
            .setDepth(itemDepth)
            .setVisible(true);
        } else {
          this.heldItemSprite.setVisible(false);
        }

        if (this.playerBubbleTimer > 0) {
          this.playerBubbleTimer -= dt;
          this.drawBubbleBox(this.playerBubbleBg, this.playerBubbleTxt, this.playerX * TILE, this.playerY * TILE - 34);
          this.playerBubbleBg.setVisible(true);
          if (this.playerBubbleTimer <= 0) {
            this.playerBubbleBg.setVisible(false);
            this.playerBubbleTxt.setVisible(false);
          }
        }

        if (doorCooldown <= 0) {
          for (const door of this.doorTriggers) {
            if (Math.hypot(this.playerX - door.x, this.playerY - door.y) <= door.radius) {
              // Opening Sequence: Player steps back, Mayor Matt & First Lady Well walk in through the door!
              if (currentLocation === 'room' && !introCompleted) {
                if (!introGuestsSpawned) {
                  introGuestsSpawned = true;
                  introGuestsEntering = true;
                  for (const gObj of this.introDoorGuide) gObj.destroy();
                  this.introDoorGuide = [];
                  EventBus.emit(GameEvents.INTRO_DOOR_OPENED);
                  this.input?.keyboard?.resetKeys();
                  this.playerX = 10.5;
                  this.playerY = 9.0;
                  this.playerDir = 'down';
                  this.spawnNpc('matt', 10.3, 12.6);
                  this.spawnNpc('well', 10.7, 13.3);
                  this.npcs.forEach((n) => {
                    n.dir = 'up';
                    n.targetX = n.id === 'matt' ? 9.6 : 11.4;
                    n.targetY = 10.6;
                    n.sprite.setTexture(`char_${n.id}_up_0`).setVisible(true);
                  });
                }
                return;
              }
              if (door.target in COMMERCIAL_VENUES) {
                const vCfg = COMMERCIAL_VENUES[door.target as CommercialVenue];
                if (timeMinutes >= vCfg.closeMin) {
                  if (closedToastCooldown <= 0) {
                    closedToastCooldown = 2.5;
                    EventBus.emit(
                      GameEvents.SHOW_TOAST,
                      door.target === 'supermarket'
                        ? TEXT[currentLang].supermarketClosed
                        : door.target === 'art_atelier'
                        ? currentLang === 'pt-BR'
                          ? 'O ateliê da Roberta fechou por hoje! (Abre amanhã)'
                          : "Roberta's atelier is closed for today!"
                        : currentLang === 'pt-BR'
                        ? 'Estabelecimento fechado à noite! (Abre amanhã)'
                        : 'Closed at night! (Opens tomorrow)'
                    );
                  }
                  break;
                }
              }
              if (
                (door.target === 'mechanic_shop' && timeMinutes >= 1020) ||
                (door.target === 'town_hall_1' && timeMinutes >= 1080)
              ) {
                if (closedToastCooldown <= 0) {
                  closedToastCooldown = 2.5;
                  EventBus.emit(
                    GameEvents.SHOW_TOAST,
                    currentLang === 'pt-BR'
                      ? 'Estabelecimento fechado à noite! (Abre amanhã)'
                      : 'Closed at night! (Opens tomorrow)'
                  );
                }
                break;
              }
              if ((door.target.startsWith('npc_house_') || door.target === 'family_house') && timeMinutes >= 1200) {
                if (closedToastCooldown <= 0) {
                  closedToastCooldown = 2.5;
                  EventBus.emit(
                    GameEvents.SHOW_TOAST,
                    currentLang === 'pt-BR'
                      ? 'Proibido a entrada à noite.'
                      : 'Entry prohibited at night.'
                  );
                }
                break;
              }
              this.loadLocation(door.target, currentLocation);
              return;
            }
          }
        }

        for (const npc of this.npcs) {
          if (npc.isAtHome) continue;

          if (npc.bubbleTimer > 0) {
            npc.bubbleTimer -= dt;
            this.drawBubbleBox(npc.bubbleBg, npc.bubbleTxt, npc.x * TILE, npc.y * TILE - 46);
            npc.bubbleBg.setVisible(true);
            if (npc.bubbleTimer <= 0) {
              npc.bubbleBg.setVisible(false);
              npc.bubbleTxt.setVisible(false);
            }
          }
          if (currentLocation === 'room' && introGuestsEntering && (npc.id === 'matt' || npc.id === 'well')) {
            const d = Math.hypot(npc.targetX - npc.x, npc.targetY - npc.y);
            if (d > 0.12) {
              const dx = (npc.targetX - npc.x) / d;
              const dy = (npc.targetY - npc.y) / d;
              npc.x += dx * dt * 2.1;
              npc.y += dy * dt * 2.1;
              npc.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : 'up';
              npc.walkTime += dt * 7;
              const nf = Math.floor(npc.walkTime) % 2 === 0 ? 1 : 2;
              npc.sprite.setTexture(`char_${npc.id}_${npc.dir}_${nf}`).setPosition(npc.x * TILE, npc.y * TILE).setDepth(npc.y * TILE);
              npc.label.setPosition(npc.x * TILE, npc.y * TILE - 34);
            } else {
              npc.x = npc.targetX;
              npc.y = npc.targetY;
              npc.dir = 'up';
              npc.sprite.setTexture(`char_${npc.id}_up_0`).setPosition(npc.x * TILE, npc.y * TILE).setDepth(npc.y * TILE);
              npc.label.setPosition(npc.x * TILE, npc.y * TILE - 34);
            }
            const bothArrived = this.npcs
              .filter((n) => n.id === 'matt' || n.id === 'well')
              .every((n) => Math.hypot(n.targetX - n.x, n.targetY - n.y) <= 0.12);
            if (bothArrived) {
              introGuestsEntering = false;
              EventBus.emit(GameEvents.TRIGGER_INTRO_DOOR);
            }
            continue;
          }
          if (currentLocation === 'room' && introGuestsLeaving && (npc.id === 'matt' || npc.id === 'well')) {
            const exitX = 10.0;
            const exitY = 12.7;
            const d = Math.hypot(exitX - npc.x, exitY - npc.y);
            if (d <= 0.35) {
              npc.isAtHome = true;
              npc.sprite.setVisible(false);
              npc.umbrellaSprite.setVisible(false);
              npc.label.setVisible(false);
              continue;
            }
            const dx = (exitX - npc.x) / d;
            const dy = (exitY - npc.y) / d;
            npc.x += dx * dt * 2.2;
            npc.y += dy * dt * 2.2;
            npc.dir = 'down';
            npc.walkTime += dt * 7;
            const nf = Math.floor(npc.walkTime) % 2 === 0 ? 1 : 2;
            npc.sprite.setTexture(`char_${npc.id}_down_${nf}`).setPosition(npc.x * TILE, npc.y * TILE).setDepth(npc.y * TILE);
            npc.label.setPosition(npc.x * TILE, npc.y * TILE - 34);
            continue;
          }
          if (currentLocation === 'town') {
            // At 9:30 PM (1290 min), nobody remains on the streets!
            if (timeMinutes >= 1290) {
              npc.isAtHome = true;
              npc.sprite.setVisible(false);
              npc.umbrellaSprite.setVisible(false);
              npc.label.setVisible(false);
              npc.bubbleBg.setVisible(false);
              npc.bubbleTxt.setVisible(false);
              continue;
            }

            // Heading home at staggered curfew time
            if (timeMinutes >= npc.curfewMinutes) {
              npc.targetVenue = undefined;
              npc.targetX = npc.homeDoorX;
              npc.targetY = npc.homeDoorY;
              const distHome = Math.hypot(npc.homeDoorX - npc.x, npc.homeDoorY - npc.y);
              if (distHome <= 0.45) {
                npc.isAtHome = true;
                npc.sprite.setVisible(false);
                npc.umbrellaSprite.setVisible(false);
                npc.label.setVisible(false);
                continue;
              }
            } else if (npc.targetVenue) {
              const vCfg = COMMERCIAL_VENUES[npc.targetVenue];
              npc.targetX = vCfg.doorX;
              npc.targetY = vCfg.doorY;
              if (Math.hypot(vCfg.doorX - npc.x, vCfg.doorY - npc.y) <= 0.55) {
                venueVisitors[npc.targetVenue].add(npc.id);
                npc.targetVenue = undefined;
                npc.isAtHome = true;
                npc.sprite.setVisible(false);
                npc.umbrellaSprite.setVisible(false);
                npc.label.setVisible(false);
                continue;
              }
            }

            const d = Math.hypot(npc.targetX - npc.x, npc.targetY - npc.y);
            if (d > 0.15) {
              const dx = (npc.targetX - npc.x) / d;
              const dy = (npc.targetY - npc.y) / d;
              const stepSpeed = timeMinutes >= npc.curfewMinutes ? 2.4 : 1.4;
              const sx = npc.x + dx * dt * stepSpeed;
              const sy = npc.y + dy * dt * stepSpeed;
              if (this.isWalkable(sx, sy) || timeMinutes >= npc.curfewMinutes || npc.targetVenue) {
                npc.x = sx;
                npc.y = sy;
                npc.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
                npc.walkTime += dt * 6;
              } else {
                // Pick a fresh walkable destination immediately instead of standing frozen
                npc.targetX = Math.max(12, Math.min(64, npc.x + (Math.random() - 0.5) * 14));
                npc.targetY = Math.max(32, Math.min(39.5, npc.y + (Math.random() - 0.5) * 5));
              }
            } else {
              npc.waitTimer -= dt;
              if (npc.waitTimer <= 0 && timeMinutes < npc.curfewMinutes) {
                npc.waitTimer = 0.8 + Math.random() * 2.0;
                const isTownStroller =
                  npc.id === 'clara' ||
                  npc.id === 'lucas' ||
                  npc.id === 'maya' ||
                  npc.id === 'sofia' ||
                  npc.id === 'leo';
                if (isTownStroller && Math.random() < 0.18) {
                  const openVenues = (Object.keys(COMMERCIAL_VENUES) as CommercialVenue[]).filter(
                    (v) => timeMinutes < COMMERCIAL_VENUES[v].closeMin - 30 && venueVisitors[v].size < 2
                  );
                  if (openVenues.length > 0) {
                    npc.targetVenue = openVenues[Math.floor(Math.random() * openVenues.length)];
                  }
                }
                if (!npc.targetVenue) {
                  npc.targetX = Math.max(12, Math.min(64, npc.x + (Math.random() - 0.5) * 16));
                  npc.targetY = Math.max(32, Math.min(39.5, npc.y + (Math.random() - 0.5) * 5));
                }
              }
            }
            if (npc.id === 'clara' || npc.id === 'lucas' || npc.id === 'maya' || npc.id === 'sofia' || npc.id === 'leo') {
              townNpcState.set(npc.id, {
                x: npc.x,
                y: npc.y,
                targetX: npc.targetX,
                targetY: npc.targetY,
              });
            }
          } else if (currentLocation in COMMERCIAL_VENUES) {
            const vKey = currentLocation as CommercialVenue;
            const vCfg = COMMERCIAL_VENUES[vKey];
            if (npc.id !== vCfg.keeperId) {
              // Visiting town NPC browses spots inside the commercial building
              const d = Math.hypot(npc.targetX - npc.x, npc.targetY - npc.y);
              if (d > 0.14) {
                const dx = (npc.targetX - npc.x) / d;
                const dy = (npc.targetY - npc.y) / d;
                const sx = npc.x + dx * dt * 1.4;
                const sy = npc.y + dy * dt * 1.4;
                if (this.isWalkable(sx, sy)) {
                  npc.x = sx;
                  npc.y = sy;
                  npc.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
                  npc.walkTime += dt * 6;
                } else {
                  npc.targetX = npc.x;
                  npc.targetY = npc.y;
                }
              } else {
                npc.dir = npc.y < 3.9 ? 'up' : 'down';
                npc.waitTimer -= dt;
                if (npc.waitTimer <= 0) {
                  npc.waitTimer = 5 + Math.random() * 6;
                  const pick = vCfg.spots[Math.floor(Math.random() * vCfg.spots.length)];
                  npc.targetX = pick.x;
                  npc.targetY = pick.y;
                }
              }
            }
          }
          const nf = Math.hypot(npc.targetX - npc.x, npc.targetY - npc.y) > 0.15 ? (Math.floor(npc.walkTime) % 2 === 0 ? 1 : 2) : 0;
          const npcTex = `char_${npc.id}_${npc.dir}_${nf}`;
          if (npc.sprite.texture.key !== npcTex) {
            npc.sprite.setTexture(npcTex);
          }
          npc.sprite
            .setPosition(npc.x * TILE, npc.y * TILE)
            .setDepth(npc.y * TILE);
          const showNpcUmbrella = weather === 'Chuvoso' && currentLocation === 'town' && !npc.isAtHome;
          if (showNpcUmbrella) {
            npc.umbrellaSprite
              .setPosition(npc.x * TILE + (npc.dir === 'left' ? -3 : 3), npc.y * TILE - 13)
              .setDepth(npc.y * TILE + 2)
              .setVisible(true);
          } else if (npc.umbrellaSprite.visible) {
            npc.umbrellaSprite.setVisible(false);
          }
          npc.label.setPosition(npc.x * TILE, npc.y * TILE - 34);
        }

        // Background simulation: keep town NPCs walking even while player is indoors!
        if (currentLocation !== 'town') {
          townNpcState.forEach((st) => {
            const d = Math.hypot(st.targetX - st.x, st.targetY - st.y);
            if (d > 0.2) {
              st.x += ((st.targetX - st.x) / d) * dt * 1.4;
              st.y += ((st.targetY - st.y) / d) * dt * 1.4;
            } else {
              st.targetX = Math.max(12, Math.min(64, st.x + (Math.random() - 0.5) * 16));
              st.targetY = Math.max(32, Math.min(39.5, st.y + (Math.random() - 0.5) * 5));
            }
          });
        }

        // Background simulation: NPCs occasionally enter or leave commercial buildings even when you're away
        venueSimTimer -= dt;
        if (venueSimTimer <= 0) {
          venueSimTimer = 18 + Math.random() * 14;
          const venues = Object.keys(COMMERCIAL_VENUES) as CommercialVenue[];
          for (const v of venues) {
            if (timeMinutes >= COMMERCIAL_VENUES[v].closeMin) {
              venueVisitors[v].clear();
            }
          }
          const openVenues = venues.filter(
            (v) => v !== currentLocation && timeMinutes < COMMERCIAL_VENUES[v].closeMin - 20
          );
          if (openVenues.length > 0) {
            const vPick = openVenues[Math.floor(Math.random() * openVenues.length)];
            if (venueVisitors[vPick].size > 0 && Math.random() < 0.45) {
              const first = venueVisitors[vPick].values().next().value;
              if (first) venueVisitors[vPick].delete(first);
            } else if (currentLocation !== 'town' && venueVisitors[vPick].size < 2 && Math.random() < 0.55) {
              const pool: NpcId[] = (['clara', 'lucas', 'maya', 'sofia', 'leo'] as NpcId[]).filter(
                (id) => !isNpcInAnyVenue(id)
              );
              if (pool.length > 0) {
                const nPick = pool[Math.floor(Math.random() * pool.length)];
                venueVisitors[vPick].add(nPick);
              }
            }
          }
        }

        // Update 3-minute tree regrowth in town
        if (currentLocation === 'town' && this.choppableTrees.length > 0) {
          const nowMs = Date.now();
          for (const tree of this.choppableTrees) {
            const choppedAt = choppedTreeTimes.get(tree.key);
            if (choppedAt !== undefined && nowMs - choppedAt >= 180_000) {
              choppedTreeTimes.delete(tree.key);
              tree.sprite.setTexture('tree').setOrigin(0.5, 0.92);
            }
          }
        }

        // Water fish-jumping & splash ripple FX on Mirror Lake & Farm Pond (paused when lakes are frozen)
        if (currentLocation === 'town' && !CHRISTMAS_THEME) {
          fishJumpTimer -= dt;
          if (fishJumpTimer <= 0) {
            fishJumpTimer = 1.8 + Math.random() * 1.8;
            const useLake = Math.random() > 0.3;
            const wx = useLake ? 75 + Math.random() * 4.5 : 3.6 + Math.random() * 2.2;
            const wy = useLake ? 46.2 + Math.random() * 2.2 : 8.4 + Math.random() * 0.5;
            const px = wx * TILE;
            const py = wy * TILE;

            const ripple = this.add.ellipse(px, py, 4, 2, 0xffffff, 0).setStrokeStyle(1, 0xd8f3ff, 0.9).setDepth(py);
            const fish = this.add.ellipse(px, py, 5, 3, 0xf2d16b, 1).setStrokeStyle(1, 0x3e2226).setDepth(py + 2);
            this.entityLayer.add([ripple, fish]);

            this.tweens.add({
              targets: fish,
              y: py - 11,
              x: px + (Math.random() > 0.5 ? 6 : -6),
              duration: 280,
              ease: 'Quad.easeOut',
              yoyo: true,
              onComplete: () => fish.destroy(),
            });
            this.tweens.add({
              targets: ripple,
              scaleX: 3.2,
              scaleY: 2.4,
              alpha: 0,
              duration: 620,
              onComplete: () => ripple.destroy(),
            });
          }
        }

        // Update Farm Animals (walking happily inside coop, cow barn, or farmyard bounds; sleeping at night)
        for (const a of this.farmAnimals) {
          let hopY = 0;
          if (currentLocation === 'town' && a.kind === 'chicken' && timeMinutes >= 1080) {
            // Chickens head back inside the Coop at night (18:00+)
            if (a.sprite.visible) {
              const dCoop = Math.hypot(9.5 - a.x, 5.1 - a.y);
              if (dCoop < 0.35) {
                a.sprite.setVisible(false);
              } else {
                const dx = (9.5 - a.x) / dCoop;
                const dy = (5.1 - a.y) / dCoop;
                a.x += dx * dt * 1.6;
                a.y += dy * dt * 1.6;
                a.dir = dx < 0 ? 'left' : 'right';
                hopY = Math.abs(Math.sin(time * 0.015 + a.x)) * 1.2;
              }
            }
          } else if (
            currentLocation === 'town' &&
            (a.kind === 'capitu' || a.kind === 'megan') &&
            (timeMinutes < 540 || timeMinutes >= 1110)
          ) {
            // Capitu & Megan head back inside Matt & Well's house at 18:30+
            if (a.sprite.visible) {
              const dDoor = Math.hypot(9.0 - a.x, 5.1 - a.y);
              if (dDoor < 0.35) {
                a.sprite.setVisible(false);
              } else {
                const dx = (9.0 - a.x) / dDoor;
                const dy = (5.1 - a.y) / dDoor;
                a.x += dx * dt * 1.5;
                a.y += dy * dt * 1.5;
                a.dir = dx < 0 ? 'left' : 'right';
                hopY = Math.abs(Math.sin(time * 0.015 + a.x)) * 1.1;
              }
            }
          } else if (
            currentLocation === 'farmhouse' &&
            (a.kind === 'capitu' || a.kind === 'megan') &&
            timeMinutes >= 540 &&
            timeMinutes < 1110
          ) {
            // Capitu & Megan head outside to the yard at 09:00
            if (a.sprite.visible) {
              const exitY = this.mapRows - 0.8;
              const dDoor = Math.hypot(8.5 - a.x, exitY - a.y);
              if (dDoor < 0.35) {
                a.sprite.setVisible(false);
              } else {
                const dx = (8.5 - a.x) / dDoor;
                const dy = (exitY - a.y) / dDoor;
                a.x += dx * dt * 1.5;
                a.y += dy * dt * 1.5;
                a.dir = dx < 0 ? 'left' : 'right';
                hopY = Math.abs(Math.sin(time * 0.015 + a.x)) * 1.1;
              }
            }
          } else if (
            currentLocation === 'town' &&
            a.kind === 'illa_maria' &&
            (timeMinutes < 540 || timeMinutes >= 1110)
          ) {
            // Illa Maria heads back inside the family house at 18:30+
            if (a.sprite.visible) {
              const dDoor = Math.hypot(75.0 - a.x, 54.2 - a.y);
              if (dDoor < 0.35) {
                a.sprite.setVisible(false);
              } else {
                const dx = (75.0 - a.x) / dDoor;
                const dy = (54.2 - a.y) / dDoor;
                a.x += dx * dt * 1.6;
                a.y += dy * dt * 1.6;
                a.dir = dx < 0 ? 'left' : 'right';
                hopY = Math.abs(Math.sin(time * 0.015 + a.x)) * 1.1;
              }
            }
          } else if (
            currentLocation === 'family_house' &&
            a.kind === 'illa_maria' &&
            timeMinutes >= 540 &&
            timeMinutes < 1110
          ) {
            // Illa Maria heads outside to play with Serrano at 09:00
            if (a.sprite.visible) {
              const exitY = this.mapRows - 0.8;
              const dDoor = Math.hypot(8.5 - a.x, exitY - a.y);
              if (dDoor < 0.35) {
                a.sprite.setVisible(false);
              } else {
                const dx = (8.5 - a.x) / dDoor;
                const dy = (exitY - a.y) / dDoor;
                a.x += dx * dt * 1.6;
                a.y += dy * dt * 1.6;
                a.dir = dx < 0 ? 'left' : 'right';
                hopY = Math.abs(Math.sin(time * 0.015 + a.x)) * 1.1;
              }
            }
          } else if (
            currentLocation === 'farmhouse' &&
            (a.kind === 'capitu' || a.kind === 'megan') &&
            timeMinutes >= 1140
          ) {
            // At night (19:00+), Capitu & Megan curl up on their dog beds inside the house
            const bedX = 2.1;
            const bedY = a.kind === 'capitu' ? 5.2 : 6.8;
            const dBed = Math.hypot(bedX - a.x, bedY - a.y);
            if (dBed > 0.15) {
              const dx = (bedX - a.x) / dBed;
              const dy = (bedY - a.y) / dBed;
              a.x += dx * dt * 1.2;
              a.y += dy * dt * 1.2;
              a.dir = dx < 0 ? 'left' : 'right';
              hopY = Math.abs(Math.sin(time * 0.015 + a.x)) * 0.9;
            } else {
              a.dir = 'right';
            }
          } else if (
            (currentLocation === 'chicken_coop' || currentLocation === 'cow_barn') &&
            timeMinutes >= 1080
          ) {
            // Sleeping inside their respective houses at night
            a.dir = 'right';
          } else if (a.kind === 'emma') {
            // Emma sleeps peacefully on Arthur's bed
            a.sprite.setPosition(a.x * TILE, a.y * TILE).setDepth(2.1 * TILE);
            continue;
          } else if (a.kind === 'cow' && a.inStall) {
            // Resting in stall waiting to be milked
            a.dir = 'right';
          } else {
            const d = Math.hypot(a.targetX - a.x, a.targetY - a.y);
            if (d > 0.1) {
              const dx = (a.targetX - a.x) / d;
              const dy = (a.targetY - a.y) / d;
              const spd = a.returningToStall
                ? 1.8
                : a.kind === 'illa_maria' && currentLocation === 'town'
                ? 1.8
                : a.kind === 'serrano'
                ? 1.65
                : a.kind === 'chicken'
                ? 1.25
                : 0.75;
              const nx = a.x + dx * dt * spd;
              const ny = a.y + dy * dt * spd;
              if (a.returningToStall || this.isWalkable(nx, ny, a)) {
                a.x = nx;
                a.y = ny;
                a.dir = dx < 0 ? 'left' : 'right';
                hopY = Math.abs(Math.sin(time * 0.015 + a.x)) * (a.kind === 'chicken' ? 1.5 : 0.8);
              } else {
                a.targetX = a.x;
                a.targetY = a.y;
                a.waitTimer = 0.4;
              }
            } else if (a.returningToStall) {
              a.returningToStall = false;
              a.inStall = true;
              a.x = a.stallX ?? a.x;
              a.y = a.stallY ?? a.y;
            } else {
              a.waitTimer -= dt;
              if (a.waitTimer <= 0) {
                a.waitTimer = 1.2 + Math.random() * 2.2;
                let minX = 7.4;
                let maxX = 15.2;
                let minY = 6.6;
                let maxY = 10.2;
                if (currentLocation === 'chicken_coop') {
                  minX = 2.2;
                  maxX = this.mapCols - 1.5;
                  minY = 3.5;
                  maxY = this.mapRows - 1.8;
                } else if (currentLocation === 'cow_barn') {
                  minX = 2.0;
                  maxX = this.mapCols - 2.0;
                  minY = 4.6;
                  maxY = this.mapRows - 2.0;
                } else if (a.kind === 'pig') {
                  minX = 45.0;
                  maxX = 51.3;
                  minY = 2.0;
                  maxY = 4.3;
                } else if (a.kind === 'illa_maria') {
                  if (currentLocation === 'family_house') {
                    minX = 2.0;
                    maxX = 11.8;
                    minY = 4.6;
                    maxY = 8.4;
                    a.targetX = Math.max(minX, Math.min(maxX, a.x + (Math.random() - 0.5) * 3.2));
                    a.targetY = Math.max(minY, Math.min(maxY, a.y + (Math.random() - 0.5) * 2.2));
                  } else {
                    // Outside in the farmyard: Illa Maria playfully chases Serrano around!
                    minX = 73.2;
                    maxX = 82.0;
                    minY = 55.6;
                    maxY = 60.8;
                    const serrano = this.farmAnimals.find((other) => other.kind === 'serrano');
                    if (serrano) {
                      a.waitTimer = 0.45 + Math.random() * 0.55;
                      a.targetX = Math.max(minX, Math.min(maxX, serrano.x + (Math.random() - 0.5) * 1.8));
                      a.targetY = Math.max(minY, Math.min(maxY, serrano.y + (Math.random() - 0.5) * 1.4));
                    } else {
                      a.targetX = Math.max(minX, Math.min(maxX, a.x + (Math.random() - 0.5) * 3.2));
                      a.targetY = Math.max(minY, Math.min(maxY, a.y + (Math.random() - 0.5) * 2.2));
                    }
                    continue;
                  }
                } else if (a.kind === 'serrano') {
                  minX = 73.2;
                  maxX = 82.0;
                  minY = 55.6;
                  maxY = 60.8;
                  const illa = this.farmAnimals.find((other) => other.kind === 'illa_maria' && other.sprite.visible);
                  if (illa && Math.random() < 0.55) {
                    a.waitTimer = 0.6 + Math.random() * 0.8;
                    a.targetX = Math.max(minX, Math.min(maxX, illa.x + (Math.random() - 0.5) * 2.6));
                    a.targetY = Math.max(minY, Math.min(maxY, illa.y + (Math.random() - 0.5) * 2.0));
                    continue;
                  }
                } else if (a.kind === 'capitu' || a.kind === 'megan') {
                  if (currentLocation === 'farmhouse') {
                    minX = 2.2;
                    maxX = 13.8;
                    minY = 4.6;
                    maxY = 9.2;
                  } else {
                    minX = 5.8;
                    maxX = 12.6;
                    minY = 5.4;
                    maxY = 8.0;
                  }
                }
                a.targetX = Math.max(minX, Math.min(maxX, a.x + (Math.random() - 0.5) * 3.2));
                a.targetY = Math.max(minY, Math.min(maxY, a.y + (Math.random() - 0.5) * 2.2));
              }
            }
          }
          a.sprite
            .setTexture(`${a.kind}_${a.dir}`)
            .setPosition(a.x * TILE, a.y * TILE - hopY)
            .setDepth(a.y * TILE);
        }

        let nextPrompt: string | null = null;
        let bestDist = Infinity;
        for (const npc of this.npcs) {
          if (npc.isAtHome) continue;
          const d = Math.hypot(this.playerX - npc.x, this.playerY - npc.y);
          if (d <= 2.1 && d < bestDist) {
            bestDist = d;
            nextPrompt = `${TEXT[currentLang].promptTalk} ${npc.name}`;
          }
        }
        if (currentLocation === 'cow_barn') {
          for (const a of this.farmAnimals) {
            if (a.kind !== 'cow') continue;
            const d = Math.hypot(this.playerX - a.x, this.playerY - a.y);
            if (d <= 2.0 && d < bestDist) {
              bestDist = d;
              nextPrompt = a.inStall
                ? currentLang === 'pt-BR'
                  ? '[Espaço / Clicar] Tirar Leite'
                  : '[Space / Click] Milk Cow'
                : currentLang === 'pt-BR'
                ? '[Espaço / Clicar] Levar vaca para o cocho'
                : '[Space / Click] Guide cow to stall';
            }
          }
        }
        for (const item of this.interactables) {
          const d = Math.hypot(this.playerX - item.x, this.playerY - item.y);
          if (d <= item.radius && d < bestDist) {
            bestDist = d;
            nextPrompt = item.prompt;
          }
        }
        if (!nextPrompt) {
          for (const a of this.farmAnimals) {
            if ((a.kind !== 'capitu' && a.kind !== 'megan' && a.kind !== 'serrano' && a.kind !== 'illa_maria') || !a.sprite.visible) continue;
            const d = Math.hypot(this.playerX - a.x, this.playerY - a.y);
            if (d <= 2.0 && d < bestDist) {
              bestDist = d;
              const dogName =
                a.kind === 'capitu'
                  ? 'Capitu'
                  : a.kind === 'megan'
                  ? 'Megan'
                  : a.kind === 'serrano'
                  ? 'Serrano'
                  : 'Illa Maria';
              nextPrompt = currentLang === 'pt-BR' ? `[Espaço] ${dogName}` : `[Space] ${dogName}`;
            }
          }
        }
        if (!nextPrompt) {
          for (const a of this.farmAnimals) {
            if (a.kind !== 'chicken' || !a.sprite.visible) continue;
            const d = Math.hypot(this.playerX - a.x, this.playerY - a.y);
            if (d <= 1.6 && d < bestDist) {
              bestDist = d;
              nextPrompt = currentLang === 'pt-BR' ? '[Espaço] Galinha' : '[Space] Pet Chicken';
            }
          }
        }
        if (nextPrompt !== this.lastPrompt) {
          this.lastPrompt = nextPrompt;
          EventBus.emit(GameEvents.INTERACTION_PROMPT, nextPrompt);
        }

        // Day/Night Overlay (update only when visible)
        const hr = timeMinutes / 60;
        if (currentLocation === 'town' && (hr < 7.5 || hr >= 17)) {
          this.dayNightOverlay.setVisible(true);
          if (hr < 7.5) {
            this.dayNightOverlay.setFillStyle(0xe09f33, 0.12);
          } else if (hr < 19.5) {
            this.dayNightOverlay.setFillStyle(0xb55445, 0.22);
          } else {
            this.dayNightOverlay.setFillStyle(0x1e2136, 0.48);
          }
        } else {
          this.dayNightOverlay.setVisible(false);
        }

        if (CHRISTMAS_THEME && currentLocation === 'town') {
          this.rainGraphics.clear();
          this.rainGraphics.setVisible(true);
          // Gentle falling Christmas snowflakes across Yarville
          for (const drop of this.rainDrops) {
            drop.y += dt * 42;
            drop.x += Math.sin(time * 0.001 + drop.y * 0.02) * dt * 18;
            if (drop.y > 1080) {
              drop.y = 0;
              drop.x = Math.random() * 1920;
            }
            this.rainGraphics.fillStyle(0xffffff, 0.85);
            this.rainGraphics.fillRect(Math.round(drop.x), Math.round(drop.y), 2.5, 2.5);
          }
        } else if (!CHRISTMAS_THEME && weather === 'Chuvoso' && currentLocation === 'town') {
          this.rainGraphics.clear();
          this.rainGraphics.setVisible(true);
          this.rainGraphics.lineStyle(1, 0x5da0c9, 0.7);
          for (const drop of this.rainDrops) {
            drop.y += dt * 240;
            drop.x -= dt * 40;
            if (drop.y > 1080) {
              drop.y = 0;
              drop.x = Math.random() * 1920;
            }
            this.rainGraphics.lineBetween(drop.x, drop.y, drop.x - 2, drop.y + 6);
          }
        } else if (this.rainGraphics.visible) {
          this.rainGraphics.clear();
          this.rainGraphics.setVisible(false);
        }
      }
    }

    const scene = new CityScene();
    const game = new Phaser.Game({
      type: Phaser.CANVAS,
      parent: container,
      width: Math.max(1, container.clientWidth),
      height: Math.max(1, container.clientHeight),
      pixelArt: true,
      roundPixels: true,
      antialias: false,
      backgroundColor: '#1e2136',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      scene: [scene],
    });

    const handleResumeViewport = () => {
      if (document.hidden) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      game.scale.resize(w, h);
      scene.updateCameraFit();
    };
    document.addEventListener('visibilitychange', handleResumeViewport);
    window.addEventListener('focus', handleResumeViewport);

    const onUpdateAvatar = (payload: AvatarUpdatePayload) => {
      currentAvatar = payload.avatar;
      scene.refreshAvatar();
    };
    const onUpdateSurface = (payload: RoomSurfacePayload) => {
      currentFloor = payload.floor;
      currentWall = payload.wall;
      if (currentLocation === 'room') scene.loadLocation('room');
    };
    const onChangeLocation = (loc: LocationPayload) => {
      scene.loadLocation(loc, currentLocation);
    };
    const onSyncWorld = (payload: SyncWorldStatePayload) => {
      bikeOwned = Boolean(payload.bikeOwned);
      hasScythe = Boolean(payload.hasScythe);
      hasFishingRod = Boolean(payload.hasFishingRod);
      hasAxe = Boolean(payload.hasAxe);
      const nextCoffeeActive = Boolean(payload.coffeeQuestActive);
      if (nextCoffeeActive !== coffeeQuestActive) {
        coffeeQuestActive = nextCoffeeActive;
        scene.refreshCoffeeGate();
      }
      const nextCleanActive = Boolean(payload.cafeCleanTaskActive);
      if (nextCleanActive !== cafeCleanTaskActive) {
        cafeCleanTaskActive = nextCleanActive;
        scene.refreshCafeTables(nextCleanActive);
      }
      if (payload.lang && payload.lang !== currentLang) {
        currentLang = payload.lang;
        scene.loadLocation(currentLocation);
      }
      if (payload.introCompleted) {
        introCompleted = true;
      }
      if (payload.townHallChallengeAccepted) {
        townHallChallengeAccepted = true;
      }
      if (payload.day && payload.day !== currentDay) {
        currentDay = payload.day;
        eggsCollectedNests.clear();
        cowsMilkedStalls.clear();
      }
      timeMinutes = payload.timeMinutes;
      weather = payload.weather;
      if (payload.season && payload.season !== currentSeason) {
        currentSeason = payload.season;
        if (currentLocation === 'town') {
          scene.loadLocation('town', 'town');
        }
      }
      fireplaceOn = payload.fireplaceOn;
    };
    const onInputFocused = (focused: boolean) => {
      if (focused) {
        isInputFocused = true;
        scene.setKeyboardEnabled(false);
      } else {
        scene.setKeyboardEnabled(true);
        window.setTimeout(() => {
          isInputFocused = false;
        }, 120);
      }
    };
    const onEmote = (payload: EmotePayload) => {
      const map: Record<string, string> = { happy: ':)', heart: '<3', coffee: 'Coffee!', wave: 'Hey!' };
      scene.showSpeech('player', map[payload.emote] || '!', 2200);
    };
    const onNpcAction = (_payload: NpcActionPayload) => {
      // NPC reactions are shown inside the interaction dialogue rather than lingering world balloons
    };
    const onSpeechBubble = (payload: SpeechBubblePayload) => {
      scene.showSpeech(payload.target, payload.text, payload.durationMs);
    };

    const onSelectHotbarItem = (itemId: HotbarItemId | null) => {
      heldItemId = itemId;
    };

    const onPlayIntroExit = () => {
      introGuestsLeaving = true;
      introCompleted = true;
    };
    const onVirtualMove = (payload: { x: number; y: number }) => {
      virtualMoveX = payload?.x ?? 0;
      virtualMoveY = payload?.y ?? 0;
    };
    const onVirtualInteract = () => {
      scene.triggerInteract();
    };
    const onEggHarvested = (payload?: { nestIdx?: number }) => {
      if (typeof payload?.nestIdx === 'number') {
        scene.markNestCollected(payload.nestIdx);
      }
    };

    EventBus.on(GameEvents.VIRTUAL_MOVE, onVirtualMove);
    EventBus.on(GameEvents.VIRTUAL_INTERACT, onVirtualInteract);
    EventBus.on(GameEvents.EGG_HARVESTED, onEggHarvested);
    EventBus.on(GameEvents.PLAY_INTRO_EXIT, onPlayIntroExit);
    EventBus.on(GameEvents.SELECT_HOTBAR_ITEM, onSelectHotbarItem);
    EventBus.on(GameEvents.UPDATE_AVATAR, onUpdateAvatar);
    EventBus.on(GameEvents.UPDATE_ROOM_SURFACE, onUpdateSurface);
    EventBus.on(GameEvents.CHANGE_LOCATION, onChangeLocation);
    EventBus.on(GameEvents.SYNC_WORLD_STATE, onSyncWorld);
    EventBus.on(GameEvents.SET_INPUT_FOCUSED, onInputFocused);
    EventBus.on(GameEvents.TRIGGER_EMOTE, onEmote);
    EventBus.on(GameEvents.NPC_ACTION, onNpcAction);
    EventBus.on(GameEvents.SHOW_SPEECH_BUBBLE, onSpeechBubble);

    return () => {
      EventBus.off(GameEvents.VIRTUAL_MOVE, onVirtualMove);
      EventBus.off(GameEvents.VIRTUAL_INTERACT, onVirtualInteract);
      EventBus.off(GameEvents.EGG_HARVESTED, onEggHarvested);
      EventBus.off(GameEvents.PLAY_INTRO_EXIT, onPlayIntroExit);
      EventBus.off(GameEvents.SELECT_HOTBAR_ITEM, onSelectHotbarItem);
      EventBus.off(GameEvents.UPDATE_AVATAR, onUpdateAvatar);
      EventBus.off(GameEvents.UPDATE_ROOM_SURFACE, onUpdateSurface);
      EventBus.off(GameEvents.CHANGE_LOCATION, onChangeLocation);
      EventBus.off(GameEvents.SYNC_WORLD_STATE, onSyncWorld);
      EventBus.off(GameEvents.SET_INPUT_FOCUSED, onInputFocused);
      EventBus.off(GameEvents.TRIGGER_EMOTE, onEmote);
      EventBus.off(GameEvents.NPC_ACTION, onNpcAction);
      EventBus.off(GameEvents.SHOW_SPEECH_BUBBLE, onSpeechBubble);
      document.removeEventListener('visibilitychange', handleResumeViewport);
      window.removeEventListener('focus', handleResumeViewport);
      game.destroy(true);
    };
  }, []);

  return <div ref={mountRef} className="w-full h-full overflow-hidden select-none" />;
};
