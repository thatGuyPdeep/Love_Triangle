import type { SaveGame } from '../types';
import type { SaveStore } from './SaveStore';

export class MemorySaveStore implements SaveStore {
  private readonly saves = new Map<string, SaveGame>();

  save(slot: string, data: SaveGame): Promise<void> {
    this.saves.set(slot, structuredClone(data));
    return Promise.resolve();
  }

  load(slot: string): Promise<SaveGame | null> {
    const save = this.saves.get(slot);
    return Promise.resolve(save ? structuredClone(save) : null);
  }

  delete(slot: string): Promise<void> {
    this.saves.delete(slot);
    return Promise.resolve();
  }

  listSlots(): Promise<string[]> {
    return Promise.resolve([...this.saves.keys()].sort());
  }
}
