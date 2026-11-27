import { openDB, type DBSchema } from 'idb';
import type { SavedSkyCapture } from '../types/celestial';

interface StarLensDB extends DBSchema {
  captures: {
    key: string;
    value: SavedSkyCapture;
    indexes: { 'by-created': string };
  };
}

const DB_NAME = 'starlens-ar-library';
const DB_VERSION = 1;

async function getDb() {
  return openDB<StarLensDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      const store = db.createObjectStore('captures', { keyPath: 'id' });
      store.createIndex('by-created', 'createdAt');
    },
  });
}

export async function getAllCaptures(): Promise<SavedSkyCapture[]> {
  const db = await getDb();
  const list = await db.getAll('captures');
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function saveCapture(item: SavedSkyCapture): Promise<void> {
  const db = await getDb();
  await db.put('captures', item);
}

export async function deleteCaptureById(id: string): Promise<void> {
  const db = await getDb();
  await db.delete('captures', id);
}
