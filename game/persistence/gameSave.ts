import { Platform } from 'react-native';
import { CARGO_TYPES, PORTS, VESSEL_TYPES } from '../core/gameConstants';
import type { GameState } from '../core/gameTypes';

type GameSave = Omit<GameState, 'routes'>;

const WEB_SAVE_KEY = 'callofports.save';
const DATABASE_NAME = 'callofports.db';
const TABLE_NAME = 'game_save';

function isCargoOffer(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const offer = value as Partial<GameState['offers'][number]>;
  return typeof offer.id === 'string'
    && PORTS.some((port) => port.id === offer.origin)
    && PORTS.some((port) => port.id === offer.destination)
    && CARGO_TYPES.some((cargo) => cargo.id === offer.cargoType)
    && [offer.distanceKm, offer.amountTons, offer.createdAtHours, offer.deadlineAtHours, offer.decayPeriodHours, offer.basePayout, offer.payout].every(Number.isFinite)
    && typeof offer.amountTons === 'number' && offer.amountTons > 0;
}

function isVessel(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const vessel = value as Partial<GameState['vessels'][number]>;
  return typeof vessel.id === 'string'
    && VESSEL_TYPES.some((type) => type.id === vessel.typeId)
    && typeof vessel.purchasedAtHours === 'number' && Number.isFinite(vessel.purchasedAtHours)
    && PORTS.some((port) => port.id === vessel.portId)
    && (vessel.activeCargo === null || isCargoOffer(vessel.activeCargo))
    && (vessel.voyageHoursRemaining === null || (typeof vessel.voyageHoursRemaining === 'number' && Number.isFinite(vessel.voyageHoursRemaining)))
    && (vessel.voyageHoursRemaining === null || vessel.activeCargo !== null);
}

function isGoodsRatioRecord(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const ratios = value as Record<string, unknown>;
  return CARGO_TYPES.every((cargo) => typeof ratios[cargo.id] === 'number' && Number.isFinite(ratios[cargo.id]));
}

function isPortEconomyRecord(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const economies = value as Record<string, unknown>;
  return PORTS.every((port) => {
    const economy = economies[port.id] as { size?: unknown; incomingRatio?: unknown; goodsRatios?: unknown } | undefined;
    return !!economy && typeof economy === 'object'
      && typeof economy.size === 'number' && Number.isFinite(economy.size)
      && typeof economy.incomingRatio === 'number' && Number.isFinite(economy.incomingRatio)
      && isGoodsRatioRecord(economy.goodsRatios);
  });
}

function isCountryEconomyRecord(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const economies = value as Record<string, unknown>;
  const countries = [...new Set(PORTS.map((port) => port.country))];
  return countries.every((country) => {
    const economy = economies[country] as { wealth?: unknown; goodsRatios?: unknown } | undefined;
    return !!economy && typeof economy === 'object'
      && typeof economy.wealth === 'number' && Number.isFinite(economy.wealth)
      && isGoodsRatioRecord(economy.goodsRatios);
  });
}

function isOfferSchedule(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const schedule = value as Record<string, unknown>;
  return PORTS.every((port) => schedule[port.id] === null || (typeof schedule[port.id] === 'number' && Number.isFinite(schedule[port.id])));
}

function isGameState(value: unknown): value is GameSave {
  if (!value || typeof value !== 'object') return false;
  const state = value as Partial<GameState>;
  return !('routes' in state)
    && typeof state.companyName === 'string' && state.companyName.length <= 40
    && typeof state.hasCompletedWelcome === 'boolean'
    && typeof state.cash === 'number' && Number.isFinite(state.cash)
    && Array.isArray(state.financeTransactions) && state.financeTransactions.every((transaction) => !!transaction && typeof transaction.id === 'string' && typeof transaction.elapsedGameHours === 'number' && Number.isFinite(transaction.elapsedGameHours) && typeof transaction.description === 'string' && typeof transaction.amount === 'number' && Number.isFinite(transaction.amount) && (transaction.category === 'income' || transaction.category === 'capital') && typeof transaction.cashAfter === 'number' && Number.isFinite(transaction.cashAfter))
    && (state.homePort === null || PORTS.some((port) => port.id === state.homePort))
    && Array.isArray(state.vessels) && state.vessels.every(isVessel)
    && (state.vessels.length === 0 || state.homePort !== null)
    && state.vessels.length === new Set(state.vessels.map((vessel) => vessel.id)).size
    && typeof state.elapsedGameHours === 'number' && Number.isFinite(state.elapsedGameHours)
    && isOfferSchedule(state.nextOfferAtHoursByPort)
    && Array.isArray(state.offers) && state.offers.every(isCargoOffer)
    && isPortEconomyRecord(state.portEconomy)
    && isCountryEconomyRecord(state.countryEconomy)
    && typeof state.randomSeed === 'number' && Number.isFinite(state.randomSeed)
    && typeof state.notice === 'string';
}

function readSave(raw: string): GameSave {
  let state: unknown;
  try {
    state = JSON.parse(raw);
  } catch {
    throw new Error('Saved game data is malformed. Reset the save to start fresh.');
  }
  if (!isGameState(state)) {
    throw new Error('Saved game data is incompatible with the current game. Reset the save to start fresh.');
  }
  return state;
}

let databasePromise: ReturnType<typeof import('expo-sqlite').openDatabaseAsync> | undefined;
let persistenceQueue: Promise<void> = Promise.resolve();

function enqueuePersistence(operation: () => Promise<void>): Promise<void> {
  const result = persistenceQueue.then(operation);
  persistenceQueue = result.catch(() => undefined);
  return result;
}

async function getDatabase() {
  const { openDatabaseAsync } = await import('expo-sqlite');
  databasePromise ??= openDatabaseAsync(DATABASE_NAME);
  const database = await databasePromise;
  await database.execAsync(`CREATE TABLE IF NOT EXISTS ${TABLE_NAME} (id INTEGER PRIMARY KEY CHECK (id = 1), payload TEXT NOT NULL)`);
  return database;
}

export async function loadGameSave(): Promise<GameSave | null> {
  if (Platform.OS === 'web') {
    const raw = globalThis.localStorage?.getItem(WEB_SAVE_KEY);
    if (raw == null) return null;
    return readSave(raw);
  }

  const database = await getDatabase();
  const row = await database.getFirstAsync<{ payload: string }>(`SELECT payload FROM ${TABLE_NAME} WHERE id = 1`);
  if (!row) return null;
  return readSave(row.payload);
}

export async function saveGame(state: GameSave): Promise<void> {
  const payload = JSON.stringify(state);
  return enqueuePersistence(async () => {
    if (Platform.OS === 'web') {
      globalThis.localStorage?.setItem(WEB_SAVE_KEY, payload);
      return;
    }

    const database = await getDatabase();
    await database.runAsync(`INSERT INTO ${TABLE_NAME} (id, payload) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET payload = excluded.payload`, payload);
  });
}

export async function clearGameSave(): Promise<void> {
  return enqueuePersistence(async () => {
    if (Platform.OS === 'web') {
      globalThis.localStorage?.removeItem(WEB_SAVE_KEY);
      return;
    }
    const database = await getDatabase();
    await database.runAsync(`DELETE FROM ${TABLE_NAME} WHERE id = 1`);
  });
}
