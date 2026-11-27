import { Platform } from 'react-native';
import type { GameState } from '../core/gameTypes';

const SAVE_VERSION = 1;
const WEB_SAVE_KEY = 'callofports.save.v1';
const DATABASE_NAME = 'callofports.db';
const TABLE_NAME = 'game_save_v1';

type SaveEnvelope = { version: typeof SAVE_VERSION; state: GameState };

let databasePromise: ReturnType<typeof import('expo-sqlite').openDatabaseAsync> | undefined;

async function getDatabase() {
  const { openDatabaseAsync } = await import('expo-sqlite');
  databasePromise ??= openDatabaseAsync(DATABASE_NAME);
  const database = await databasePromise;
  await database.execAsync(`CREATE TABLE IF NOT EXISTS ${TABLE_NAME} (id INTEGER PRIMARY KEY CHECK (id = 1), payload TEXT NOT NULL)`);
  return database;
}

export async function loadGameSave(): Promise<GameState | null> {
  if (Platform.OS === 'web') {
    const raw = globalThis.localStorage?.getItem(WEB_SAVE_KEY);
    if (!raw) return null;
    try {
      const envelope = JSON.parse(raw) as SaveEnvelope;
      return envelope.version === SAVE_VERSION ? envelope.state : null;
    } catch { return null; }
  }

  const database = await getDatabase();
  const row = await database.getFirstAsync<{ payload: string }>(`SELECT payload FROM ${TABLE_NAME} WHERE id = 1`);
  if (!row) return null;
  try {
    const envelope = JSON.parse(row.payload) as SaveEnvelope;
    return envelope.version === SAVE_VERSION ? envelope.state : null;
  } catch { return null; }
}

export async function saveGame(state: GameState): Promise<void> {
  const envelope: SaveEnvelope = { version: SAVE_VERSION, state };
  const payload = JSON.stringify(envelope);
  if (Platform.OS === 'web') {
    globalThis.localStorage?.setItem(WEB_SAVE_KEY, payload);
    return;
  }

  const database = await getDatabase();
  await database.runAsync(`INSERT INTO ${TABLE_NAME} (id, payload) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET payload = excluded.payload`, payload);
}

export async function clearGameSave(): Promise<void> {
  if (Platform.OS === 'web') {
    globalThis.localStorage?.removeItem(WEB_SAVE_KEY);
    return;
  }
  const database = await getDatabase();
  await database.runAsync(`DELETE FROM ${TABLE_NAME} WHERE id = 1`);
}
