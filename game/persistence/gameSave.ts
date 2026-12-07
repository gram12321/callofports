import { Platform } from 'react-native';
import { CARGO_TYPES, PORTS, VESSEL_MAX_SPEED_RATIO, VESSEL_MIN_SPEED_RATIO, VESSEL_TYPES } from '../core/gameConstants';
import { calculateAvailableCargoCapacity } from '../core/cargo/cargoQueries';
import type { GameState, RouteCatalog } from '../core/gameTypes';

type GameSave = Omit<GameState, 'routes' | 'notice'> & { notice: string };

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
  const type = VESSEL_TYPES.find((item) => item.id === vessel.typeId);
  return !!type && typeof vessel.fuelLiters === 'number' && Number.isFinite(vessel.fuelLiters) && vessel.fuelLiters >= 0 && vessel.fuelLiters <= type.fuelCapacityLiters
    && typeof vessel.speedRatio === 'number' && Number.isFinite(vessel.speedRatio) && vessel.speedRatio >= VESSEL_MIN_SPEED_RATIO && vessel.speedRatio <= VESSEL_MAX_SPEED_RATIO
    && typeof vessel.structuralCondition === 'number' && Number.isFinite(vessel.structuralCondition) && vessel.structuralCondition >= 0 && vessel.structuralCondition <= 1
    && typeof vessel.condition === 'number' && Number.isFinite(vessel.condition) && vessel.condition >= 0 && vessel.condition <= vessel.structuralCondition
    && typeof vessel.maintenanceTarget === 'number' && Number.isFinite(vessel.maintenanceTarget) && vessel.maintenanceTarget >= 0 && vessel.maintenanceTarget <= 1
    && (vessel.voyageDistanceRemainingKm === null || (typeof vessel.voyageDistanceRemainingKm === 'number' && Number.isFinite(vessel.voyageDistanceRemainingKm) && vessel.voyageDistanceRemainingKm >= 0))
    && (vessel.voyageHoursRemaining === null) === (vessel.voyageDistanceRemainingKm === null)
    && (vessel.maydayDiversion === null || (!!vessel.maydayDiversion && typeof vessel.maydayDiversion === 'object' && PORTS.some((port) => port.id === vessel.maydayDiversion?.portId) && typeof vessel.maydayDiversion.distanceKm === 'number' && Number.isFinite(vessel.maydayDiversion.distanceKm) && vessel.maydayDiversion.distanceKm >= 0 && Number.isFinite(vessel.maydayDiversion.startPoint?.lat) && Number.isFinite(vessel.maydayDiversion.startPoint?.lon)))
    && typeof vessel.id === 'string'
    && VESSEL_TYPES.some((type) => type.id === vessel.typeId)
    && typeof vessel.purchasedAtHours === 'number' && Number.isFinite(vessel.purchasedAtHours)
    && PORTS.some((port) => port.id === vessel.portId)
    && Array.isArray(vessel.activeCargo) && vessel.activeCargo.every(isCargoOffer)
    && calculateAvailableCargoCapacity(type.capacityTons, vessel.activeCargo) >= 0
    && (vessel.destination === null || PORTS.some((port) => port.id === vessel.destination))
    && (vessel.voyageHoursRemaining === null || (typeof vessel.voyageHoursRemaining === 'number' && Number.isFinite(vessel.voyageHoursRemaining)))
    && (vessel.voyageHoursRemaining === null || vessel.destination !== null);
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
    const economy = economies[country] as { wealth?: unknown; netExporter?: unknown; goodsRatios?: unknown } | undefined;
    return !!economy && typeof economy === 'object'
      && typeof economy.wealth === 'number' && Number.isFinite(economy.wealth)
      && typeof economy.netExporter === 'boolean'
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
    && Array.isArray(state.financeTransactions) && state.financeTransactions.every((transaction) => !!transaction && typeof transaction.id === 'string' && typeof transaction.elapsedGameHours === 'number' && Number.isFinite(transaction.elapsedGameHours) && typeof transaction.description === 'string' && typeof transaction.amount === 'number' && Number.isFinite(transaction.amount) && (transaction.category === 'income' || transaction.category === 'capital' || transaction.category === 'expense') && typeof transaction.cashAfter === 'number' && Number.isFinite(transaction.cashAfter))
    && (state.homePort === null || PORTS.some((port) => port.id === state.homePort))
    && Array.isArray(state.vessels) && state.vessels.every(isVessel)
    && Array.isArray(state.pendingMaydayEvents) && state.pendingMaydayEvents.every((event) => !!event && typeof event.id === 'string' && typeof event.vesselId === 'string' && typeof event.vesselName === 'string' && PORTS.some((port) => port.id === event.portId) && typeof event.distanceKm === 'number' && Number.isFinite(event.distanceKm) && event.distanceKm >= 0 && typeof event.cost === 'number' && Number.isFinite(event.cost) && event.cost >= 0 && typeof event.elapsedGameHours === 'number' && Number.isFinite(event.elapsedGameHours))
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

function validateSavedRoutes(save: GameSave, routes: RouteCatalog): void {
  const cargos = [...save.offers, ...save.vessels.flatMap((vessel) => vessel.activeCargo)];
  if (cargos.some((cargo) => {
    const route = routes[`${cargo.origin}:${cargo.destination}`];
    return !route || Math.abs(route.distanceKm - cargo.distanceKm) > 0.001;
  })) throw new Error('Saved game routes are incompatible with the current game. Reset the save to start fresh.');
}

export async function loadGameSave(routes: RouteCatalog): Promise<GameSave | null> {
  if (Platform.OS === 'web') {
    const raw = globalThis.localStorage?.getItem(WEB_SAVE_KEY);
    if (raw == null) return null;
    const save = readSave(raw);
    validateSavedRoutes(save, routes);
    return save;
  }

  const database = await getDatabase();
  const row = await database.getFirstAsync<{ payload: string }>(`SELECT payload FROM ${TABLE_NAME} WHERE id = 1`);
  if (!row) return null;
  const save = readSave(row.payload);
  validateSavedRoutes(save, routes);
  return save;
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
