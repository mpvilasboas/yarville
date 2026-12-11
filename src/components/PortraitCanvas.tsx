import { useEffect, useRef } from 'react';
import { NPCS } from '../data/quests';
import { createDogPortraitSprite, createPortraitSprite } from '../phaser/PixelArtAtlas';
import type { NpcId } from '../types/game';

interface PortraitCanvasProps {
  npcId: NpcId;
  petId?: 'capitu' | 'megan' | 'serrano' | 'illa_maria' | 'emma';
  size?: number;
}

export function PortraitCanvas({ npcId, petId, size = 76 }: PortraitCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, c.width, c.height);
    const portrait = petId
      ? createDogPortraitSprite(petId)
      : createPortraitSprite(npcId, NPCS[npcId].avatar);
    ctx.drawImage(portrait, 0, 0, c.width, c.height);
  }, [npcId, petId]);

  return (
    <div className="pixel-slot p-1 shrink-0 bg-[#cf9359]">
      <canvas
        ref={ref}
        width={size}
        height={size}
        style={{ imageRendering: 'pixelated' }}
      />
    </div>
  );
}
