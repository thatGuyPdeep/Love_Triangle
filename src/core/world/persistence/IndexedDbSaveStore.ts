import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { SaveGame } from '../types';
import type { SaveStore } from './SaveStore';

interface ChimeraDb extends DBSchema {
  saves: {
    key: string;
    value: SaveGame;
  };
}

const DB_NAME = 'project-chimera';
const DB_VERSION = 1;
const STORE_NAME = 'saves';

export class IndexedDbSaveStore implements SaveStore {
  private dbPromise: Promise<IDBPDatabase<ChimeraDb>> | null = null;

  private getDb(): Promise<IDBPDatabase<ChimeraDb>> {
    if (!this.dbPromise) {
      this.dbPromise = openDB<ChimeraDb>(DB_NAME, DB_VERSION, {
        upgrade(db) {
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME);
          }
        },
      });
    }
    return this.dbPromise;
  }

  async save(slot: string, data: SaveGame): Promise<void> {
    const db = await this.getDb();
    await db.put(STORE_NAME, data, slot);
  }

  async load(slot: string): Promise<SaveGame | null> {
    const db = await this.getDb();
    return (await db.get(STORE_NAME, slot)) ?? null;
  }

  async delete(slot: string): Promise<void> {
    const db = await this.getDb();
    await db.delete(STORE_NAME, slot);
  }

  async listSlots(): Promise<string[]> {
    const db = await this.getDb();
    return (await db.getAllKeys(STORE_NAME)).sort();
  }
}
