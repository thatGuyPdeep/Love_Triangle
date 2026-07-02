import type { SaveGame } from '../types';

export interface SaveStore {
  save(slot: string, data: SaveGame): Promise<void>;
  load(slot: string): Promise<SaveGame | null>;
  delete(slot: string): Promise<void>;
  listSlots(): Promise<string[]>;
}
