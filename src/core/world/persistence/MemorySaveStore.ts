import type { SaveGame } from '../types';
import type { SaveStore } from './SaveStore';

export class MemorySaveStore implements SaveStore {
  private readonly saves = new Map<string, SaveGame>();

  async save(slot: string, data: SaveGame): Promise<void> {
    this.saves.set(slot, structuredClone(data));
  }

  async load(slot: string): Promise<SaveGame | null> {
    const save = this.saves.get(slot);
    return save ? structuredClone(save) : null;
  }

  async delete(slot: string): Promise<void> {
    this.saves.delete(slot);
  }

  async listSlots(): Promise<string[]> {
    return [...this.saves.keys()].sort();
  }
}
