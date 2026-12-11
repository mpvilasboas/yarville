import { DEFAULT_SAVE_STATE } from '../data/catalog';
import type { PlayerSaveState } from '../types/game';
import { getStoredAuthSession } from './authService';

const STORAGE_KEY = 'tuavila_save_v2';

export interface RoomPersistenceAdapter {
  loadState(): Promise<PlayerSaveState>;
  saveState(state: PlayerSaveState): Promise<void>;
  resetState(): Promise<PlayerSaveState>;
}

export function normalizeSaveState(parsed: Partial<PlayerSaveState>): PlayerSaveState {
  return {
    ...structuredClone(DEFAULT_SAVE_STATE),
    ...parsed,
    avatar: {
      ...DEFAULT_SAVE_STATE.avatar,
      ...(parsed.avatar ?? {}),
    },
    npcRelations: {
      ...DEFAULT_SAVE_STATE.npcRelations,
      ...(parsed.npcRelations ?? {}),
    },
    inventory: { ...(parsed.inventory ?? {}) },
    foodInventory: { ...(parsed.foodInventory ?? {}) },
    giftsInventory: { ...(parsed.giftsInventory ?? {}) },
    placedFurniture: Array.isArray(parsed.placedFurniture) ? parsed.placedFurniture : [],
  };
}

let cloudSyncTimer: number | null = null;

function scheduleCloudSave(state: PlayerSaveState) {
  const session = getStoredAuthSession();
  if (!session || session.token === 'dev-local') return;
  if (cloudSyncTimer !== null) {
    window.clearTimeout(cloudSyncTimer);
  }
  cloudSyncTimer = window.setTimeout(() => {
    cloudSyncTimer = null;
    fetch('/api/save', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.token}`,
      },
      body: JSON.stringify({ save: state }),
    }).catch(() => {
      // ignore transient network errors; localStorage already holds the latest save
    });
  }, 1200);
}

export async function loadCloudSave(token: string): Promise<PlayerSaveState | null> {
  if (!token || token === 'dev-local') return null;
  try {
    const res = await fetch('/api/save', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { save?: Partial<PlayerSaveState> | null };
    if (!data.save || data.save.version !== 2) return null;
    const normalized = normalizeSaveState(data.save);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    return normalized;
  } catch {
    return null;
  }
}

export class LocalStorageAdapter implements RoomPersistenceAdapter {
  async loadState(): Promise<PlayerSaveState> {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return structuredClone(DEFAULT_SAVE_STATE);
      }
      const parsed = JSON.parse(raw) as Partial<PlayerSaveState>;
      if (parsed.version !== 2) {
        return structuredClone(DEFAULT_SAVE_STATE);
      }
      return normalizeSaveState(parsed);
    } catch {
      return structuredClone(DEFAULT_SAVE_STATE);
    }
  }

  async saveState(state: PlayerSaveState): Promise<void> {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      scheduleCloudSave(state);
    } catch (err) {
      console.warn('Falha ao salvar estado no localStorage:', err);
    }
  }

  async resetState(): Promise<PlayerSaveState> {
    const fresh = structuredClone(DEFAULT_SAVE_STATE);
    await this.saveState(fresh);
    return fresh;
  }
}

export const storageService: RoomPersistenceAdapter = new LocalStorageAdapter();
