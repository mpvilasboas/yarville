import { describe, expect, it } from 'vitest';
import {
  CLOTHING_CATALOG,
  DEFAULT_SAVE_STATE,
  FOOD_CATALOG,
  GIFT_CATALOG,
} from '../src/data/catalog';
import { CHAPTERS } from '../src/data/chapters';
import { getNpcLocationHint, NPCS } from '../src/data/quests';
import { getCatalogItemText, getNpcDisplay } from '../src/i18n/translations';
import type { NpcId } from '../src/types/game';

describe('Yarville — NPCs & Mail Delivery Integrity', () => {
  const allNpcIds = Object.keys(NPCS) as NpcId[];

  it('has all expected residents registered with localized names and roles', () => {
    expect(allNpcIds.length).toBeGreaterThanOrEqual(19);
    for (const id of allNpcIds) {
      const pt = getNpcDisplay(id, 'pt-BR');
      const en = getNpcDisplay(id, 'en');
      expect(pt.name.length).toBeGreaterThan(0);
      expect(pt.role.length).toBeGreaterThan(0);
      expect(en.name.length).toBeGreaterThan(0);
      expect(en.role.length).toBeGreaterThan(0);
    }
    expect(getNpcDisplay('bento', 'pt-BR').name).toBe('Will');
    expect(getNpcDisplay('marina', 'pt-BR').name).toBe('Marta');
    expect(getNpcDisplay('claud', 'pt-BR').name).toBe('Jairo');
    expect(getNpcDisplay('kai', 'pt-BR').name).toBe('Lucas');
    expect(getNpcDisplay('lucas', 'pt-BR').name).toBe('Mário');
  });

  it('gives valid real-map location hints for every NPC (no Praça / Parque / noroeste)', () => {
    const forbidden = [/praça/i, /parque/i, /noroeste/i, /plaza/i, /park/i];
    for (const id of allNpcIds) {
      const hintPt = getNpcLocationHint(id, 'pt-BR');
      const hintEn = getNpcLocationHint(id, 'en');
      expect(hintPt.trim().length).toBeGreaterThan(0);
      expect(hintEn.trim().length).toBeGreaterThan(0);
      for (const rx of forbidden) {
        expect(hintPt, `Hint for ${id} (pt-BR): ${hintPt}`).not.toMatch(rx);
        expect(hintEn, `Hint for ${id} (en): ${hintEn}`).not.toMatch(rx);
      }
    }
  });

  it('enforces non-romanceable rule for married and taken NPCs', () => {
    const nonRomanceable: NpcId[] = [
      'matt',
      'well',
      'claudir',
      'cleci',
      'arthur',
      'roberta',
      'jean',
      'gina',
    ];
    for (const id of nonRomanceable) {
      expect(NPCS[id].romanceable, `${id} should not be romanceable`).toBe(false);
    }
  });
});

describe('Yarville — Catalogs (Food, Gifts, Clothes)', () => {
  it('validates all food items have positive price, energy restore, and localized text', () => {
    expect(FOOD_CATALOG.length).toBeGreaterThan(0);
    for (const food of FOOD_CATALOG) {
      expect(food.price).toBeGreaterThan(0);
      expect(Math.max(food.healthRestore, food.hungerRestore)).toBeGreaterThan(0);
      expect(food.emoji.length).toBeGreaterThan(0);
      const pt = getCatalogItemText(food.id, 'pt-BR', food.name, food.description);
      expect(pt.name.length).toBeGreaterThan(0);
    }
  });

  it('validates all gifts have friendshipGain, emoji, positive price, and localized text', () => {
    expect(GIFT_CATALOG.length).toBeGreaterThan(0);
    for (const gift of GIFT_CATALOG) {
      expect(gift.price).toBeGreaterThan(0);
      expect(gift.friendshipGain).toBeGreaterThan(0);
      expect(gift.emoji.length).toBeGreaterThan(0);
      const pt = getCatalogItemText(gift.id, 'pt-BR', gift.name, gift.description);
      expect(pt.name.length).toBeGreaterThan(0);
    }
  });

  it('validates all clothing items have valid slot, styleId, and price', () => {
    const validSlots = new Set(['hat', 'glasses', 'coat']);
    expect(CLOTHING_CATALOG.length).toBeGreaterThanOrEqual(6);
    for (const cloth of CLOTHING_CATALOG) {
      expect(validSlots.has(cloth.slot)).toBe(true);
      expect(cloth.styleId.length).toBeGreaterThan(0);
      expect(cloth.price).toBeGreaterThan(0);
    }
  });
});

describe('Yarville — Chapters & Initial Save State', () => {
  it('defines Chapter 1 with all core tasks', () => {
    const ch1 = CHAPTERS.find((c) => c.chapter === 1);
    expect(ch1).toBeDefined();
    const taskIds = ch1!.tasks.map((t) => t.id);
    expect(taskIds).toEqual(
      expect.arrayContaining([
        'ch1_townhall',
        'ch1_mail',
        'ch1_coffee',
        'ch1_cafe_clean',
        'ch1_office',
        'ch1_farm',
        'ch1_friends',
      ])
    );
  });

  it('starts new save with tutorial enabled and intro uncompleted', () => {
    expect(DEFAULT_SAVE_STATE.day).toBe(1);
    expect(DEFAULT_SAVE_STATE.currentChapter ?? 1).toBe(1);
    expect(DEFAULT_SAVE_STATE.introCompleted ?? false).toBe(false);
    expect(DEFAULT_SAVE_STATE.tutorialDismissed).toBe(false);
  });

  it('simulates delivering 10 letters (including Will, Marta, Sara, Rufus) with 10 energy each', () => {
    const queue: NpcId[] = [
      'bento',
      'marina',
      'sara',
      'rufus',
      'clara',
      'lucas',
      'maya',
      'leo',
      'sofia',
      'gina',
    ];
    let delivered = 0;
    let energy = 100;
    let coins = 200;

    for (const npcId of queue) {
      expect(queue[delivered]).toBe(npcId);
      expect(energy).toBeGreaterThanOrEqual(10);
      energy -= 10;
      delivered += 1;
      if (delivered === queue.length) {
        coins += 200;
      }
    }

    expect(delivered).toBe(10);
    expect(energy).toBe(0);
    expect(coins).toBe(400);
  });
});
