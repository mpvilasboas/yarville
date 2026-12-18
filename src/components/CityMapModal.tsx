import React, { useEffect, useRef, useState } from 'react';
import { CHRISTMAS_THEME } from '../config/theme';
import type { Language } from '../i18n/translations';
import {
  createChickenSprite,
  createCityBuildingSprite,
  createCoffeeBushSprite,
  createCountryRoadTile,
  createCowSprite,
  createFenceSprite,
  createGrassTile,
  createHospitalSprite,
  createHorseSprite,
  createParkedCarSprite,
  createPickupTruckSprite,
  createPigSprite,
  createRadioStationSprite,
  createRoadTile,
  createSadiaFactorySprite,
  createSchoolSprite,
  createSidewalkTile,
  createSwineResearchSprite,
  createTilledSoilTile,
  createTreeSprite,
  createWaterFishTile,
  createWaterTile,
  RAMP,
} from '../phaser/PixelArtAtlas';
import type { GameLocation, Season } from '../types/game';

interface CityMapModalProps {
  lang: Language;
  season: Season;
  currentLocation?: GameLocation;
  currentChapter: number;
  onClose: () => void;
}

const SEASON_META: Record<
  Season,
  {
    icon: string;
    labelPt: string;
    labelEn: string;
    badgeCls: string;
    paperBg: string;
    borderCol: string;
    grassTint: string;
    overlayTint: string;
  }
> = {
  Primavera: {
    icon: '🌸',
    labelPt: 'Primavera',
    labelEn: 'Spring',
    badgeCls: 'border-pink-400 bg-pink-100 text-pink-900',
    paperBg: 'radial-gradient(circle at 20% 20%, rgba(255,245,250,0.7), transparent 60%), linear-gradient(135deg, #f8ecdc 0%, #ecd9bd 100%)',
    borderCol: '#5a3d28',
    grassTint: 'rgba(134, 239, 172, 0.14)',
    overlayTint: 'rgba(253, 230, 240, 0.10)',
  },
  Verão: {
    icon: '☀️',
    labelPt: 'Verão',
    labelEn: 'Summer',
    badgeCls: 'border-amber-400 bg-amber-100 text-amber-900',
    paperBg: 'radial-gradient(circle at 20% 20%, rgba(255,250,225,0.75), transparent 60%), linear-gradient(135deg, #f7e9c6 0%, #e8cf9b 100%)',
    borderCol: '#6b441f',
    grassTint: 'rgba(250, 204, 21, 0.14)',
    overlayTint: 'rgba(254, 240, 138, 0.14)',
  },
  Outono: {
    icon: '🍂',
    labelPt: 'Outono',
    labelEn: 'Autumn',
    badgeCls: 'border-orange-500 bg-orange-100 text-orange-950',
    paperBg: 'radial-gradient(circle at 20% 20%, rgba(255,238,214,0.7), transparent 60%), linear-gradient(135deg, #f3dfc1 0%, #dfc094 100%)',
    borderCol: '#5c3419',
    grassTint: 'rgba(217, 119, 6, 0.34)',
    overlayTint: 'rgba(234, 88, 12, 0.16)',
  },
  Inverno: {
    icon: '❄️',
    labelPt: 'Inverno',
    labelEn: 'Winter',
    badgeCls: 'border-sky-400 bg-sky-100 text-sky-950',
    paperBg: 'radial-gradient(circle at 20% 20%, rgba(240,249,255,0.85), transparent 60%), linear-gradient(135deg, #e7eff6 0%, #cfdce8 100%)',
    borderCol: '#334e68',
    grassTint: 'rgba(235, 245, 255, 0.62)',
    overlayTint: 'rgba(186, 230, 253, 0.18)',
  },
};

interface MapLabel {
  id: string;
  x: number; // grid x center
  y: number; // grid y anchor
  labelPt: string;
  labelEn: string;
  locations?: GameLocation[];
}

const MAP_COLS = 86;
const MAP_ROWS = 64;
const TILE = 16;
const CY = 18;

const MAP_LABELS: MapLabel[] = [
  {
    id: 'mayor_farm',
    x: 11.5,
    y: 1.8,
    labelPt: 'Fazenda do Prefeito',
    labelEn: "Mayor's Farm",
    locations: ['farmhouse', 'chicken_coop', 'cow_barn'],
  },
  { id: 'coffee', x: 26.5, y: 2.8, labelPt: 'Cafezal', labelEn: 'Coffee Field' },
  { id: 'swine', x: 48.5, y: 3.3, labelPt: 'Pesquisa Agro', labelEn: 'Agro-Research' },
  { id: 'radio', x: 77.0, y: 4.3, labelPt: 'Rádio FM', labelEn: 'Radio Station' },

  { id: 'football', x: 39.5, y: 22.5, labelPt: 'Campinho', labelEn: 'Football Field' },
  { id: 'pool', x: 55.0, y: 22.5, labelPt: 'Piscina ($2)', labelEn: 'Pool ($2)' },
  { id: 'padel', x: 70.0, y: 22.5, labelPt: 'Padel', labelEn: 'Paddle Court' },

  { id: 'apt', x: 12.0, y: 26.8, labelPt: 'Sua Casa', labelEn: 'Your Apt', locations: ['room'] },
  { id: 'market', x: 21.0, y: 32.0, labelPt: 'Mercado', labelEn: 'Market', locations: ['supermarket'] },
  { id: 'cafe', x: 33.5, y: 26.8, labelPt: 'Cafeteria', labelEn: 'Café', locations: ['cafeteria'] },
  { id: 'office', x: 41.5, y: 32.0, labelPt: 'Centro de Tecnologia', labelEn: 'Tech Center', locations: ['office'] },
  { id: 'post', x: 49.0, y: 26.8, labelPt: 'Correios', labelEn: 'Post Office', locations: ['post_office'] },
  { id: 'library', x: 55.5, y: 32.0, labelPt: 'Biblioteca', labelEn: 'Library', locations: ['library'] },
  { id: 'tailor', x: 62.5, y: 26.8, labelPt: 'Loja de Costura', labelEn: 'Sewing Shop', locations: ['tailor_shop'] },
  { id: 'wood', x: 69.5, y: 32.0, labelPt: 'Madeireira', labelEn: 'Wood Shop', locations: ['construction_shop'] },
  { id: 'townhall', x: 77.0, y: 26.3, labelPt: 'Prefeitura', labelEn: 'Town Hall', locations: ['town_hall_1', 'town_hall_2'] },

  {
    id: 'houses',
    x: 39.0,
    y: 44.8,
    labelPt: 'Bairro Residencial',
    labelEn: 'Neighborhood',
    locations: [
      'npc_house_bento',
      'npc_house_marina',
      'npc_house_clara',
      'npc_house_lucas',
      'npc_house_maya',
      'npc_house_leo',
      'npc_house_sofia',
      'npc_house_gina',
    ],
  },
  { id: 'mirror_lake', x: 77.5, y: 47.0, labelPt: 'Lago Espelho', labelEn: 'Mirror Lake' },

  { id: 'sadia', x: 10.5, y: 49.3, labelPt: 'Fábrica Sanduba', labelEn: 'Sanduba Factory' },
  { id: 'hospital', x: 38.0, y: 49.3, labelPt: 'Hospital', labelEn: 'Hospital' },
  { id: 'school', x: 55.0, y: 49.3, labelPt: 'Escola', labelEn: 'School' },
  {
    id: 'art_atelier',
    x: 65.5,
    y: 53.5,
    labelPt: 'Atelier',
    labelEn: 'Art Atelier',
    locations: ['art_atelier'],
  },
  {
    id: 'family_farm',
    x: 78.0,
    y: 55.5,
    labelPt: 'Fazenda & Oficina',
    labelEn: 'Farm & Workshop',
    locations: ['family_house', 'mechanic_shop'],
  },
];

const MAP_STAGE_W = 960;
const MAP_STAGE_H = Math.round((MAP_STAGE_W * MAP_ROWS) / MAP_COLS);
const HALF_STAGE_W = MAP_STAGE_W / 2;
const HALF_STAGE_H = Math.round(MAP_STAGE_H / 2);

type FoldMode = 'none' | 'horizontal' | 'vertical';

export const CityMapModal: React.FC<CityMapModalProps> = ({
  lang,
  season,
  currentChapter,
  onClose,
}) => {
  const isPt = lang === 'pt-BR';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [stageScale, setStageScale] = useState(1);
  const [foldMode, setFoldMode] = useState<FoldMode>('none');
  const [mapHalf, setMapHalf] = useState<0 | 1>(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const updateScale = () => {
      const vw = window.visualViewport?.width ?? window.innerWidth;
      const vh = window.visualViewport?.height ?? window.innerHeight;
      const isLandscapeMobile = vh < 520;
      const isPortraitMobile = !isLandscapeMobile && vw < 768;
      const nextFold: FoldMode = isLandscapeMobile
        ? 'vertical'
        : isPortraitMobile
        ? 'horizontal'
        : 'none';
      setFoldMode(nextFold);

      const availW = Math.max(200, Math.min(960, vw - (isLandscapeMobile ? 76 : 64)));
      const availH = Math.max(
        120,
        vh - (isLandscapeMobile ? 104 : isPortraitMobile ? 188 : 150)
      );
      const targetW = nextFold === 'horizontal' ? HALF_STAGE_W : MAP_STAGE_W;
      const targetH = nextFold === 'vertical' ? HALF_STAGE_H : MAP_STAGE_H;
      setStageScale(Math.min(1, availW / targetW, availH / targetH));
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    window.visualViewport?.addEventListener('resize', updateScale);
    return () => {
      window.removeEventListener('resize', updateScale);
      window.visualViewport?.removeEventListener('resize', updateScale);
    };
  }, []);
  const seasonMeta = SEASON_META[season] ?? SEASON_META.Primavera;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const grass = [createGrassTile(0), createGrassTile(1), createGrassTile(2)];
    const road = createRoadTile(false);
    const crosswalk = createRoadTile(true);
    const sidewalk = createSidewalkTile();
    const countryRoad = createCountryRoadTile();
    const water = createWaterTile(false);
    const waterEdge = createWaterTile(true);
    const waterFish = createWaterFishTile();
    const tilledSoil = createTilledSoilTile();
    const coffeeBush = createCoffeeBushSprite(true);
    const tree = createTreeSprite();

    const fenceH = createFenceSprite('h');
    const fenceV = createFenceSprite('v');
    const fenceTL = createFenceSprite('tl');
    const fenceTR = createFenceSprite('tr');
    const fenceBL = createFenceSprite('bl');
    const fenceBR = createFenceSprite('br');

    // 1. Base Ground Tiles (exact layout of CityGameView)
    for (let gy = 0; gy < MAP_ROWS; gy++) {
      for (let gx = 0; gx < MAP_COLS; gx++) {
        let tile = grass[0];
        if (
          (gy >= 16 + CY && gy <= 18 + CY) ||
          (gx >= 2 && gx <= 3 && gy >= 19 + CY && gy <= 58) ||
          (gy >= 57 && gy <= 58 && gx >= 4 && gx <= 70) ||
          (gx >= 69 && gx <= 70 && gy >= 19 + CY && gy <= 58) ||
          (gx >= 81 && gx <= 82 && gy >= 11 && gy <= 15 + CY) ||
          (gy >= 11 && gy <= 12 && gx >= 43 && gx <= 82)
        ) {
          tile = gy >= 16 + CY && gy <= 18 + CY && (gx === 14 || gx === 27 || gx === 40) ? crosswalk : road;
        } else if (
          (gy >= 14 + CY && gy <= 15 + CY) ||
          (gy >= 19 + CY && gy <= 21 + CY) ||
          (gx >= 26 && gx <= 29 && gy >= 8 + CY && gy <= 28 + CY) ||
          (gx === 1 && gy >= 19 + CY && gy <= 59) ||
          (gx === 4 && gy >= 19 + CY && gy <= 56) ||
          (gy === 56 && gx >= 5 && gx <= 68) ||
          (gy === 59 && gx >= 1 && gx <= 71) ||
          (gx === 68 && gy >= 19 + CY && gy <= 56) ||
          (gx === 71 && gy >= 19 + CY && gy <= 59) ||
          (gx === 80 && gy >= 13 && gy <= 15 + CY) ||
          (gx === 83 && gy >= 10 && gy <= 15 + CY) ||
          (gy === 10 && gx >= 43 && gx <= 83) ||
          (gy === 13 && gx >= 43 && gx <= 80)
        ) {
          tile = sidewalk;
        } else if (
          (gx >= 27 && gx <= 28 && gy >= 14 && gy <= 14 + CY) ||
          (gy >= 14 && gy <= 15 && gx >= 10 && gx <= 28) ||
          (gx >= 10 && gx <= 11 && gy >= 12 && gy <= 14) ||
          (gx >= 18 && gx <= 19 && gy >= 6 && gy <= 14) ||
          (gy >= 38 && gy <= 39 && gx >= 69 && gx <= 76) ||
          (gx >= 75 && gx <= 76 && gy >= 39 && gy <= 44) ||
          (gy >= 55 && gy <= 56 && gx >= 71 && gx <= 80) ||
          (gx >= 74 && gx <= 75 && gy >= 54 && gy <= 56) ||
          (gx >= 79 && gx <= 80 && gy >= 54 && gy <= 56)
        ) {
          tile = countryRoad;
        } else {
          const h = Math.abs((gx * 37 + gy * 17) % 11);
          tile = h === 0 ? grass[2] : h < 4 ? grass[1] : grass[0];
        }
        ctx.drawImage(tile, gx * TILE, gy * TILE);
        // Apply seasonal grass/ground tint only on grass tiles (leave roads/sidewalks crisp)
        if (tile === grass[0] || tile === grass[1] || tile === grass[2]) {
          ctx.fillStyle = seasonMeta.grassTint;
          ctx.fillRect(gx * TILE, gy * TILE, TILE, TILE);
          if (season === 'Primavera' && (gx * 19 + gy * 31) % 17 === 0) {
            ctx.fillStyle = (gx + gy) % 2 === 0 ? '#f472b6' : '#fef08a';
            ctx.fillRect(gx * TILE + 5, gy * TILE + 6, 3, 3);
          } else if (season === 'Outono' && (gx * 17 + gy * 29) % 15 === 0) {
            ctx.fillStyle = (gx + gy) % 2 === 0 ? '#ea580c' : '#f59e0b';
            ctx.fillRect(gx * TILE + 4, gy * TILE + 5, 4, 3);
          } else if (season === 'Inverno' && (gx * 23 + gy * 13) % 19 === 0) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(gx * TILE + 3, gy * TILE + 4, 4, 3);
          }
        }
      }
    }

    // 2. Ponds, Coffee Field, Sports Fields & Parking Lot
    for (let wy = 8; wy <= 9; wy++) {
      for (let wx = 3; wx <= 6; wx++) {
        ctx.drawImage(wy === 8 ? waterEdge : (wx + wy) % 2 === 0 ? waterFish : water, wx * TILE, wy * TILE);
      }
    }
    for (let wy = 44; wy <= 49; wy++) {
      for (let wx = 74; wx <= 80; wx++) {
        ctx.drawImage(wy === 44 ? waterEdge : (wx + wy) % 2 === 0 ? waterFish : water, wx * TILE, wy * TILE);
      }
    }

    // Coffee Field
    for (const cy of [3, 5, 7, 9, 11]) {
      for (let sx = 22; sx <= 26; sx++) {
        ctx.drawImage(tilledSoil, sx * TILE, cy * TILE);
      }
      for (const cx of [22, 24, 26]) {
        ctx.drawImage(coffeeBush, cx * TILE, cy * TILE - 3);
      }
    }

    // Football Field (gx: 33..45, gy: 19..25)
    for (let fx = 33; fx <= 45; fx++) {
      ctx.fillStyle = fx % 2 === 0 ? '#469848' : '#52a854';
      ctx.fillRect(fx * TILE, 19 * TILE, TILE, 7 * TILE);
    }
    ctx.strokeStyle = '#f4f7f2';
    ctx.lineWidth = 2;
    ctx.strokeRect(33.4 * TILE, 19.4 * TILE, 12.2 * TILE, 6.2 * TILE);
    ctx.beginPath();
    ctx.moveTo(39.5 * TILE, 19.4 * TILE);
    ctx.lineTo(39.5 * TILE, 25.6 * TILE);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(39.5 * TILE, 22.5 * TILE, 1.3 * TILE, 0, Math.PI * 2);
    ctx.stroke();

    // Swimming Pool (gx: 49..60, gy: 19..25)
    ctx.fillStyle = '#d9d2c5';
    ctx.fillRect(50 * TILE, 20 * TILE, 10 * TILE, 5 * TILE);
    for (let wy = 21; wy <= 23; wy++) {
      for (let wx = 51; wx <= 58; wx++) {
        ctx.drawImage(wy === 21 ? waterEdge : water, wx * TILE, wy * TILE);
      }
    }
    ctx.drawImage(fenceTL, 49 * TILE, 19 * TILE);
    ctx.drawImage(fenceTR, 60 * TILE, 19 * TILE);
    ctx.drawImage(fenceBL, 49 * TILE, 25 * TILE);
    ctx.drawImage(fenceBR, 60 * TILE, 25 * TILE);
    for (let fx = 50; fx <= 59; fx++) {
      ctx.drawImage(fenceH, fx * TILE, 19 * TILE);
      if (fx !== 54 && fx !== 55) ctx.drawImage(fenceH, fx * TILE, 25 * TILE);
    }
    for (let fy = 20; fy <= 24; fy++) {
      ctx.drawImage(fenceV, 49 * TILE, fy * TILE);
      ctx.drawImage(fenceV, 60 * TILE, fy * TILE);
    }

    // Paddle Court (gx: 65..75, gy: 20..25)
    ctx.fillStyle = '#255a85';
    ctx.fillRect(65 * TILE, 20 * TILE, 10 * TILE, 5 * TILE);
    ctx.fillStyle = '#2f74ab';
    ctx.fillRect(65.5 * TILE, 20.4 * TILE, 9 * TILE, 4.2 * TILE);
    ctx.strokeStyle = '#f4f7f2';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(65.5 * TILE, 20.4 * TILE, 9 * TILE, 4.2 * TILE);
    ctx.strokeStyle = '#1e3547';
    ctx.lineWidth = 3;
    ctx.strokeRect(65.2 * TILE, 20.1 * TILE, 9.6 * TILE, 4.8 * TILE);

    // Sanduba Parking Lot (gx: 17..24, gy: 51..56)
    ctx.fillStyle = '#373e47';
    ctx.fillRect(17 * TILE, 51 * TILE, 7 * TILE, 5 * TILE);
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 1.5;
    for (const sx of [17.6, 19.6, 21.6, 23.6]) {
      ctx.beginPath();
      ctx.moveTo(sx * TILE, 51.2 * TILE);
      ctx.lineTo(sx * TILE, 53.0 * TILE);
      ctx.moveTo(sx * TILE, 53.9 * TILE);
      ctx.lineTo(sx * TILE, 55.7 * TILE);
      ctx.stroke();
    }
    const mapCars = [
      { cx: 18.6, cy: 52.2, img: createParkedCarSprite('#991b1b', '#dc2626', '#f87171') },
      { cx: 20.6, cy: 52.2, img: createParkedCarSprite('#1e3a8a', '#2563eb', '#60a5fa') },
      { cx: 22.6, cy: 52.2, img: createParkedCarSprite('#64748b', '#94a3b8', '#e2e8f0') },
      { cx: 18.6, cy: 54.9, img: createParkedCarSprite('#a16207', '#eab308', '#fde047') },
    ];
    for (const mc of mapCars) {
      ctx.drawImage(mc.img, mc.cx * TILE - mc.img.width / 2, mc.cy * TILE - mc.img.height * 0.75);
    }

    // NW Farm Fence & Animals
    ctx.drawImage(fenceTL, 2 * TILE, 2 * TILE);
    ctx.drawImage(fenceTR, 16 * TILE, 2 * TILE);
    ctx.drawImage(fenceBL, 2 * TILE, 11 * TILE);
    ctx.drawImage(fenceBR, 16 * TILE, 11 * TILE);
    for (let fx = 3; fx <= 15; fx++) {
      ctx.drawImage(fenceH, fx * TILE, 2 * TILE);
      if (fx !== 10 && fx !== 11) ctx.drawImage(fenceH, fx * TILE, 11 * TILE);
    }
    for (let fy = 3; fy <= 10; fy++) {
      ctx.drawImage(fenceV, 2 * TILE, fy * TILE);
      ctx.drawImage(fenceV, 16 * TILE, fy * TILE);
    }
    const cow = createCowSprite('right');
    const chicken = createChickenSprite('right');
    ctx.drawImage(cow, 12.5 * TILE, 7.2 * TILE);
    ctx.drawImage(chicken, 8.2 * TILE, 8.5 * TILE);

    // Pig Farm behind Research Center
    ctx.drawImage(fenceTL, 44 * TILE, 1 * TILE);
    ctx.drawImage(fenceTR, 52 * TILE, 1 * TILE);
    for (let fx = 45; fx <= 51; fx++) ctx.drawImage(fenceH, fx * TILE, 1 * TILE);
    for (let fy = 2; fy <= 5; fy++) {
      ctx.drawImage(fenceV, 44 * TILE, fy * TILE);
      ctx.drawImage(fenceV, 52 * TILE, fy * TILE);
    }
    const pig = createPigSprite('right');
    ctx.drawImage(pig, 46 * TILE, 2.5 * TILE);
    ctx.drawImage(pig, 49 * TILE, 2.8 * TILE);

    // Family Farm & Mechanic Shop Perimeter Fence (gx: 72..83, gy: 50..62)
    ctx.drawImage(fenceTL, 72 * TILE, 50 * TILE);
    ctx.drawImage(fenceTR, 83 * TILE, 50 * TILE);
    ctx.drawImage(fenceBL, 72 * TILE, 62 * TILE);
    ctx.drawImage(fenceBR, 83 * TILE, 62 * TILE);
    for (let fx = 73; fx <= 82; fx++) {
      ctx.drawImage(fenceH, fx * TILE, 50 * TILE);
      ctx.drawImage(fenceH, fx * TILE, 62 * TILE);
    }
    for (let fy = 51; fy <= 61; fy++) {
      ctx.drawImage(fenceV, 83 * TILE, fy * TILE);
      if (fy !== 55 && fy !== 56) ctx.drawImage(fenceV, 72 * TILE, fy * TILE);
    }
    const rangerImg = createPickupTruckSprite();
    ctx.drawImage(rangerImg, 80.3 * TILE - rangerImg.width / 2, 56.6 * TILE - rangerImg.height * 0.8);
    const serranoImg = createHorseSprite('right');
    ctx.drawImage(serranoImg, 77.5 * TILE - serranoImg.width / 2, 59.0 * TILE - serranoImg.height * 0.85);

    // 3. Draw All Actual City Buildings & Houses
    const buildings: Array<{ gx: number; gy: number; img: HTMLCanvasElement }> = [
      // Farmstead
      { gx: 3, gy: 3, img: createCityBuildingSprite(4, 3, RAMP.plaster, RAMP.terracotta) },
      { gx: 8, gy: 3, img: createCityBuildingSprite(3, 2, RAMP.wood, RAMP.gold) },
      { gx: 12, gy: 3, img: createCityBuildingSprite(4, 3, RAMP.crimson, RAMP.wood) },
      // North Campus
      { gx: 43, gy: 4, img: createSwineResearchSprite() },
      { gx: 74, gy: 5, img: createRadioStationSprite() },
      // Commercial Strip
      { gx: 10, gy: 10 + CY, img: createCityBuildingSprite(4, 3, RAMP.brick, RAMP.denim) },
      { gx: 18, gy: 10 + CY, img: createCityBuildingSprite(6, 3, RAMP.plaster, RAMP.glass, RAMP.glass) },
      { gx: 31, gy: 10 + CY, img: createCityBuildingSprite(5, 3, RAMP.terracotta, RAMP.wood, RAMP.crimson) },
      { gx: 39, gy: 9 + CY, img: createCityBuildingSprite(5, 4, RAMP.steel, RAMP.asphalt) },
      { gx: 47, gy: 10 + CY, img: createCityBuildingSprite(4, 3, RAMP.brick, RAMP.gold) },
      { gx: 53, gy: 10 + CY, img: createCityBuildingSprite(5, 3, RAMP.wood, RAMP.terracotta) },
      { gx: 60, gy: 10 + CY, img: createCityBuildingSprite(4, 3, RAMP.plaster, RAMP.crimson, RAMP.crimson) },
      { gx: 66, gy: 10 + CY, img: createCityBuildingSprite(4, 3, RAMP.wood, RAMP.gold) },
      { gx: 73, gy: 9 + CY, img: createCityBuildingSprite(6, 4, RAMP.plaster, RAMP.crimson, RAMP.gold) },
      // NPC Houses (matching exact building widths & residential sidewalks)
      { gx: 10, gy: 23 + CY, img: createCityBuildingSprite(3, 3, RAMP.terracotta, RAMP.wood) },
      { gx: 18, gy: 23 + CY, img: createCityBuildingSprite(4, 3, RAMP.brick, RAMP.crimson) },
      { gx: 31, gy: 23 + CY, img: createCityBuildingSprite(5, 3, RAMP.plaster, RAMP.denim) },
      { gx: 39, gy: 23 + CY, img: createCityBuildingSprite(4, 3, RAMP.wood, RAMP.mint) },
      { gx: 47, gy: 23 + CY, img: createCityBuildingSprite(4, 3, RAMP.brick, RAMP.crimson) },
      { gx: 53, gy: 23 + CY, img: createCityBuildingSprite(5, 3, RAMP.plaster, RAMP.denim) },
      { gx: 59, gy: 23 + CY, img: createCityBuildingSprite(4, 3, RAMP.wood, RAMP.mint) },
      { gx: 64, gy: 23 + CY, img: createCityBuildingSprite(3, 3, RAMP.terracotta, RAMP.wood) },
      // Bottom Avenue + Art Atelier + Family Farm & Mechanic Shop
      { gx: 5, gy: 49, img: createSadiaFactorySprite() },
      { gx: 33, gy: 49, img: createHospitalSprite() },
      { gx: 50, gy: 49, img: createSchoolSprite(currentChapter < 2) },
      { gx: 64, gy: 52, img: createCityBuildingSprite(3, 3, RAMP.plaster, RAMP.mint) },
      { gx: 73, gy: 51, img: createCityBuildingSprite(4, 3, RAMP.plaster, RAMP.wood) },
      { gx: 78, gy: 51, img: createCityBuildingSprite(4, 3, RAMP.asphalt, RAMP.gold) },
    ];
    // Sidewalk paths connecting every shop & residential house door to the main sidewalks
    const walkwayTargets: Array<{ gx: number; gy: number; w: number; h: number }> = [
      { gx: 10, gy: 10 + CY, w: 4, h: 3 },
      { gx: 18, gy: 10 + CY, w: 6, h: 3 },
      { gx: 31, gy: 10 + CY, w: 5, h: 3 },
      { gx: 39, gy: 9 + CY, w: 5, h: 4 },
      { gx: 47, gy: 10 + CY, w: 4, h: 3 },
      { gx: 53, gy: 10 + CY, w: 5, h: 3 },
      { gx: 60, gy: 10 + CY, w: 4, h: 3 },
      { gx: 66, gy: 10 + CY, w: 4, h: 3 },
      { gx: 73, gy: 9 + CY, w: 6, h: 4 },
      { gx: 10, gy: 23 + CY, w: 3, h: 3 },
      { gx: 18, gy: 23 + CY, w: 4, h: 3 },
      { gx: 31, gy: 23 + CY, w: 5, h: 3 },
      { gx: 39, gy: 23 + CY, w: 4, h: 3 },
      { gx: 47, gy: 23 + CY, w: 4, h: 3 },
      { gx: 53, gy: 23 + CY, w: 5, h: 3 },
      { gx: 59, gy: 23 + CY, w: 4, h: 3 },
      { gx: 64, gy: 23 + CY, w: 3, h: 3 },
    ];
    for (const wt of walkwayTargets) {
      const doorCx = Math.floor(wt.gx + wt.w / 2);
      const doorFrontY = wt.gy + wt.h;
      if (wt.gy < 16 + CY) {
        for (let sy = doorFrontY; sy <= 14 + CY; sy++) {
          ctx.drawImage(sidewalk, (doorCx - 1) * TILE, sy * TILE);
          ctx.drawImage(sidewalk, doorCx * TILE, sy * TILE);
        }
      } else {
        for (let sy = 21 + CY; sy < doorFrontY; sy++) {
          ctx.drawImage(sidewalk, (doorCx - 1) * TILE, sy * TILE);
          ctx.drawImage(sidewalk, doorCx * TILE, sy * TILE);
        }
      }
    }
    for (const b of buildings) {
      ctx.drawImage(b.img, b.gx * TILE, b.gy * TILE);
    }

    // 4. Trees across Yarville
    const trees = [
      [31, 4], [36, 9], [32, 8], [22, 18], [32, 20], [16, 22], [44, 18],
      [35, 12], [40, 15], [39, 8], [58, 14], [64, 9], [68, 16],
      [4, 8 + CY], [16, 8 + CY], [28, 7 + CY], [46, 9 + CY],
      [5, 29 + CY], [25, 31 + CY], [46, 29 + CY], [62, 30 + CY], [68, 30 + CY],
    ];
    for (const [tx, ty] of trees) {
      ctx.drawImage(tree, tx * TILE - tree.width / 2, ty * TILE - tree.height * 0.92);
      if (season === 'Outono') {
        ctx.fillStyle = 'rgba(234, 88, 12, 0.42)';
        ctx.fillRect(tx * TILE - 10, ty * TILE - 32, 20, 18);
      } else if (season === 'Inverno') {
        ctx.fillStyle = 'rgba(241, 245, 249, 0.72)';
        ctx.fillRect(tx * TILE - 9, ty * TILE - 33, 18, 9);
      } else if (season === 'Primavera') {
        ctx.fillStyle = '#f9a8d4';
        ctx.fillRect(tx * TILE - 5, ty * TILE - 27, 3, 3);
        ctx.fillRect(tx * TILE + 3, ty * TILE - 22, 3, 3);
      }
    }

    // Christmas snowy parchment overlay + custom roof/field decorations on every building
    if (CHRISTMAS_THEME) {
      ctx.fillStyle = 'rgba(235, 246, 255, 0.45)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Frosted football field with delicate white snow mounds along corners & touchlines
      const mapDrifts: Array<[number, number, number, number]> = [
        [34.3, 19.9, 13, 6],
        [44.2, 19.8, 14, 6],
        [34.6, 25.0, 12, 5],
        [44.0, 24.9, 15, 6],
        [38.8, 19.6, 10, 4],
        [40.6, 25.3, 11, 4.5],
        [36.8, 22.8, 8, 3.5],
        [42.1, 21.7, 7.5, 3],
      ];
      for (const [dx, dy, rx, ry] of mapDrifts) {
        ctx.fillStyle = 'rgba(248, 250, 252, 0.92)';
        ctx.beginPath();
        ctx.ellipse(dx * TILE, dy * TILE, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Icy winter sheen on Swimming Pool & Padel Court
      ctx.fillStyle = 'rgba(224, 242, 254, 0.55)';
      ctx.fillRect(49 * TILE, 19 * TILE, 12 * TILE, 7 * TILE);
      ctx.fillStyle = 'rgba(224, 242, 254, 0.38)';
      ctx.fillRect(65 * TILE, 20 * TILE, 10 * TILE, 5 * TILE);

      // Snowy roofs + twinkling string lights + wreath dot on EVERY building
      const bulbCols = ['#ef4444', '#fde047', '#22c55e', '#38bdf8'];
      for (const b of buildings) {
        const bx = b.gx * TILE;
        const by = b.gy * TILE;
        const bw = b.img.width;
        const bh = b.img.height;
        ctx.fillStyle = 'rgba(248, 250, 252, 0.92)';
        ctx.fillRect(bx + 2, by + 1, bw - 4, 6);
        for (let lx = bx + 6; lx < bx + bw - 4; lx += 8) {
          ctx.fillStyle = bulbCols[Math.floor((lx + by) / 8) % bulbCols.length];
          ctx.fillRect(lx, by + 11, 3, 3);
        }
        // Wreath centered on door
        ctx.fillStyle = '#166534';
        ctx.fillRect(bx + bw / 2 - 3, by + bh - 11, 6, 6);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(bx + bw / 2 - 2, by + bh - 12, 4, 2);
      }

      // Giant public Christmas Tree marker in the plaza below the central sidewalk
      const tx = 27.5;
      const ty = 48.2;
      const px = tx * TILE;
      const py = ty * TILE;
      ctx.fillStyle = '#166534';
      ctx.fillRect(px - 11, py - 20, 22, 18);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(px - 8, py - 30, 16, 12);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(px - 3, py - 36, 6, 6);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(px - 6, py - 14, 4, 4);
      ctx.fillRect(px + 3, py - 18, 4, 4);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(px - 2, py - 24, 4, 4);
    }

    // Seasonal parchment tint overlay
    ctx.fillStyle = seasonMeta.overlayTint;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, [currentChapter, season, seasonMeta]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-2 backdrop-blur-[2px] sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[96dvh] w-fit max-w-[calc(100vw-16px)] flex-col overflow-hidden rounded-xl border-4 bg-[#f4e7cb] p-2.5 shadow-[0_20px_55px_rgba(0,0,0,0.7)] sm:p-3"
        style={{
          borderColor: seasonMeta.borderCol,
          backgroundImage: seasonMeta.paperBg,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="mb-1 sm:mb-2 flex items-center justify-between gap-2 border-b-2 border-[#8c6b43]/40 pb-1">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="text-base sm:text-xl">🗺️</span>
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <h2 className="font-serif text-xs sm:text-lg font-bold tracking-wide text-[#3d2614]">
                {isPt ? 'Mapa de Yarville' : 'Map of Yarville'}
              </h2>
              {CHRISTMAS_THEME && (
                <span className="inline-flex items-center gap-1 rounded-full border border-red-600 bg-red-100 px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[11px] font-bold text-red-900">
                  <span>🎄</span>
                  <span>{isPt ? 'Especial de Natal' : 'Christmas Edition'}</span>
                </span>
              )}
              <span className={`inline-flex items-center gap-1 rounded-full border px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[11px] font-bold ${seasonMeta.badgeCls}`}>
                <span>{seasonMeta.icon}</span>
                <span>{isPt ? seasonMeta.labelPt : seasonMeta.labelEn}</span>
              </span>
              {foldMode === 'none' && (
                <span className="hidden sm:inline text-xs font-medium text-[#6e4e2e]">
                  • {isPt ? `Capítulo ${currentChapter}` : `Chapter ${currentChapter}`}
                </span>
              )}
            </div>
          </div>

          {/* Inline equal-width toggle in landscape mobile */}
          {foldMode === 'vertical' && (
            <div className="grid grid-cols-2 gap-1.5 w-56 shrink-0">
              <button
                type="button"
                onClick={() => setMapHalf(0)}
                className={`rounded border-2 px-2 py-1 text-[10px] font-bold text-center whitespace-nowrap transition cursor-pointer ${
                  mapHalf === 0
                    ? 'border-[#3d2614] bg-[#fae078] text-[#3d2614]'
                    : 'border-[#8c6b43] bg-[#e6cf9f]/70 text-[#5a3d28]'
                }`}
              >
                ▲ {isPt ? 'Norte (1/2)' : 'North (1/2)'}
              </button>
              <button
                type="button"
                onClick={() => setMapHalf(1)}
                className={`rounded border-2 px-2 py-1 text-[10px] font-bold text-center whitespace-nowrap transition cursor-pointer ${
                  mapHalf === 1
                    ? 'border-[#3d2614] bg-[#fae078] text-[#3d2614]'
                    : 'border-[#8c6b43] bg-[#e6cf9f]/70 text-[#5a3d28]'
                }`}
              >
                ▼ {isPt ? 'Sul (2/2)' : 'South (2/2)'}
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-lg border-2 border-[#5a3d28] bg-[#e6cf9f] px-2 sm:px-2.5 py-0.5 sm:py-1 text-[10px] sm:text-xs font-bold text-[#3d2614] shadow-sm transition hover:bg-[#d9bc82] cursor-pointer"
          >
            {isPt ? 'Fechar [M]' : 'Close [M]'}
          </button>
        </div>

        {/* Folded Map Controls on Portrait Mobile (equal-width grid) */}
        {foldMode === 'horizontal' && (
          <div className="mb-1.5 grid grid-cols-2 gap-2 w-full">
            <button
              type="button"
              onClick={() => setMapHalf(0)}
              className={`rounded border-2 px-2 py-1.5 text-[10px] font-bold text-center whitespace-nowrap transition cursor-pointer ${
                mapHalf === 0
                  ? 'border-[#3d2614] bg-[#fae078] text-[#3d2614]'
                  : 'border-[#8c6b43] bg-[#e6cf9f]/70 text-[#5a3d28]'
              }`}
            >
              ◀ {isPt ? 'Esquerda (1/2)' : 'Left (1/2)'}
            </button>
            <button
              type="button"
              onClick={() => setMapHalf(1)}
              className={`rounded border-2 px-2 py-1.5 text-[10px] font-bold text-center whitespace-nowrap transition cursor-pointer ${
                mapHalf === 1
                  ? 'border-[#3d2614] bg-[#fae078] text-[#3d2614]'
                  : 'border-[#8c6b43] bg-[#e6cf9f]/70 text-[#5a3d28]'
              }`}
            >
              {isPt ? 'Direita (2/2)' : 'Right (2/2)'} ▶
            </button>
          </div>
        )}

        {/* Proportionally Scaled Map Stage (folded left/right in portrait, top/bottom in landscape, full on desktop) */}
        <div
          className="mx-auto overflow-hidden rounded-lg border-2 border-[#6e4e2e] shadow-inner touch-none"
          onTouchStart={(e) => {
            if (foldMode === 'none') return;
            const t = e.touches[0];
            if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
          }}
          onTouchEnd={(e) => {
            if (foldMode === 'none' || !touchStartRef.current) return;
            const t = e.changedTouches[0];
            if (!t) return;
            const dx = t.clientX - touchStartRef.current.x;
            const dy = t.clientY - touchStartRef.current.y;
            touchStartRef.current = null;
            if (foldMode === 'horizontal') {
              if (dx < -35) setMapHalf(1);
              else if (dx > 35) setMapHalf(0);
            } else if (foldMode === 'vertical') {
              if (dy < -30) setMapHalf(1);
              else if (dy > 30) setMapHalf(0);
            }
          }}
        >
          <div
            className="relative overflow-hidden"
            style={{
              width: Math.round((foldMode === 'horizontal' ? HALF_STAGE_W : MAP_STAGE_W) * stageScale),
              height: Math.round((foldMode === 'vertical' ? HALF_STAGE_H : MAP_STAGE_H) * stageScale),
            }}
          >
            <div
              className="relative origin-top-left transition-transform duration-300 ease-out"
              style={{
                width: MAP_STAGE_W,
                height: MAP_STAGE_H,
                transform: `scale(${stageScale}) translate(${
                  foldMode === 'horizontal' && mapHalf === 1 ? -HALF_STAGE_W : 0
                }px, ${foldMode === 'vertical' && mapHalf === 1 ? -HALF_STAGE_H : 0}px)`,
              }}
            >
              <canvas
                ref={canvasRef}
                width={MAP_COLS * TILE}
                height={MAP_ROWS * TILE}
                className="block h-full w-full select-none object-contain"
                style={{ imageRendering: 'pixelated' }}
              />

              {/* Paper Fold Creases */}
              <div className="pointer-events-none absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-[#5a3d28]/20 shadow-[0_0_8px_rgba(90,61,40,0.25)]" />
              <div className="pointer-events-none absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-[#5a3d28]/15 shadow-[0_0_8px_rgba(90,61,40,0.2)]" />

              {/* Place Name Labels */}
              {MAP_LABELS.map((lbl) => (
                <div
                  key={lbl.id}
                  style={{
                    left: `${(lbl.x / MAP_COLS) * 100}%`,
                    top: `${(lbl.y / MAP_ROWS) * 100}%`,
                  }}
                  className="font-sans pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded border border-[#5a3d28]/80 bg-[#fbf3df]/92 px-1.5 py-[2px] text-[10px] font-bold leading-none text-[#2f1d0e] shadow-sm"
                >
                  {isPt ? lbl.labelPt : lbl.labelEn}
                </div>
              ))}
              {CHRISTMAS_THEME && (
                <div
                  style={{
                    left: `${(27.5 / MAP_COLS) * 100}%`,
                    top: `${(49.6 / MAP_ROWS) * 100}%`,
                  }}
                  className="font-sans pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded border border-red-700 bg-[#fee2e2] px-1.5 py-[2px] text-[10px] font-bold leading-none text-red-900 shadow-sm"
                >
                  🎄 {isPt ? 'Árvore de Natal' : 'Christmas Tree'}
                </div>
              )}

              {/* Compass Rose (bottom-right corner) */}
              <div className="font-sans pointer-events-none absolute bottom-2 right-2 flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#5a3d28] bg-[#f4e7cb]/92 text-[10px] font-extrabold text-[#3d2614] shadow-md">
                <span className="absolute top-0.5 text-[#b91c1c]">N</span>
                <span className="absolute bottom-0.5">S</span>
                <span className="absolute left-1">{isPt ? 'O' : 'W'}</span>
                <span className="absolute right-1">{isPt ? 'L' : 'E'}</span>
                <span className="text-xs">✦</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-1 flex items-center justify-between gap-2 text-[10px] sm:text-[11px] font-medium text-[#5a3d28]">
          <span>
            {foldMode === 'horizontal'
              ? isPt
                ? '⇄ Arraste para o lado para ver a outra metade'
                : '⇄ Swipe sideways to see the other half'
              : foldMode === 'vertical'
              ? isPt
                ? '⇅ Arraste para cima/baixo ou toque em Norte / Sul'
                : '⇅ Swipe up/down or tap North / South'
              : isPt
              ? 'Mapa completo de Yarville'
              : 'Full map of Yarville'}
          </span>
          {foldMode === 'none' && (
            <span className="hidden sm:inline">
              {isPt ? 'Pressione M ou Esc para fechar' : 'Press M or Esc to close'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
