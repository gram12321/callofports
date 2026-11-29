import type { CargoTypeDefinition } from './cargoTypes';

export const PARTIAL_LOAD_PAYOUT_PENALTY = 0.05;
export const EXPIRED_CARGO_DISPOSAL_PENALTY_RATIO = 0.1;
export const OFFER_MIN_CARGO_TONS = 500;
export const OFFER_MAX_CARGO_TONS = 5_000;
export const INITIAL_RANDOM_SEED = 20261126;
export const INITIAL_OFFER_SCALE = 10;
export const OFFER_VARIATION_MIN = 0.85;
export const OFFER_VARIATION_MAX = 1.15;
export const OFFER_MIN_DEADLINE_PERIODS = 2;
export const OFFER_MAX_DEADLINE_PERIODS = 3;
export const OFFER_MIN_URGENCY_MULTIPLIER = 1;
export const OFFER_MAX_URGENCY_MULTIPLIER = 1.5;
export const DISTANCE_PAYOUT_RATE = 30;
export const OFFER_DISTANCE_MEDIAN_KM = 5_500;
export const OFFER_DISTANCE_LOG_SIGMA = 0.474;
export const CARGO_TYPES = [
  { id: 'consumer-goods', name: 'Consumer goods', valueModifier: 0.6, decayDays: 45 },
  { id: 'refrigerated-food', name: 'Refrigerated food', valueModifier: 0.8, decayDays: 20 },
  { id: 'machinery', name: 'Machinery', valueModifier: 1, decayDays: 90 },
] as const satisfies readonly CargoTypeDefinition[];
