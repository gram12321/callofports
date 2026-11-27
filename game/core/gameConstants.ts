export const STARTING_CASH = 40_000;
export const GAME_HOURS_PER_DAY = 24;
export const GAME_DAYS_PER_MONTH = 30;
export const GAME_DAYS_PER_YEAR = 360;
export const VESSEL_USEFUL_LIFE_YEARS = 20;
export const VESSEL_USEFUL_LIFE_HOURS = VESSEL_USEFUL_LIFE_YEARS * GAME_DAYS_PER_YEAR * GAME_HOURS_PER_DAY;
export const PARTIAL_LOAD_PAYOUT_PENALTY = 0.05;
export const OFFER_MIN_CARGO_TONS = 500;
export const OFFER_MAX_CARGO_TONS = 5_000;
export const INITIAL_RANDOM_SEED = 20261126;
export const INITIAL_OFFER_SCALE = 10;
export const MAX_OFFERS_PER_PORT = 4;
export const OFFER_REFRESH_HOURS = 24;
export const OFFER_VARIATION_MIN = 0.85;
export const OFFER_VARIATION_MAX = 1.15;
export const OFFER_MIN_DEADLINE_PERIODS = 2;
export const OFFER_MAX_DEADLINE_PERIODS = 3;
export const OFFER_MIN_URGENCY_MULTIPLIER = 1;
export const OFFER_MAX_URGENCY_MULTIPLIER = 1.5;
export const DISTANCE_PAYOUT_RATE = 30;
export const OFFER_DISTANCE_MEDIAN_KM = 5_500;
export const OFFER_DISTANCE_LOG_SIGMA = 0.474;
export const VESSEL_TYPES = [
  { id: 'coastal-trader', name: 'Coastal Trader', price: 25_000, usefulLifeHours: VESSEL_USEFUL_LIFE_HOURS, speedKmh: 22, capacityTons: 2_000, color: 0xfff4d5 },
  { id: 'express-freighter', name: 'Express Freighter', price: 60_000, usefulLifeHours: VESSEL_USEFUL_LIFE_HOURS, speedKmh: 30, capacityTons: 1_500, color: 0x68d9ef },
  { id: 'bulk-freighter', name: 'Bulk Freighter', price: 100_000, usefulLifeHours: VESSEL_USEFUL_LIFE_HOURS, speedKmh: 18, capacityTons: 5_000, color: 0xf2b653 },
] as const;
export const MIN_CARGO_DISTANCE_KM = 5;
export const MAX_PORT_WATER_DISTANCE_KM = 150;

export const PORTS = [
  { id: 'rotterdam', city: 'Rotterdam', terminal: 'Maasvlakte', country: 'Netherlands', size: 0.2, incomingRatio: 0.9, lat: 51.9244, lon: 4.4777 },
  { id: 'antwerp', city: 'Antwerp', terminal: 'Deurganck Dock', country: 'Belgium', size: 0.18, incomingRatio: 0.78, lat: 51.2194, lon: 4.4025 },
  { id: 'hamburg', city: 'Hamburg', terminal: 'Altenwerder', country: 'Germany', size: 0.18, incomingRatio: 0.85, lat: 53.5511, lon: 9.9937 },
  { id: 'new-york', city: 'New York', terminal: 'Port of New York and New Jersey', country: 'United States', size: 0.2, incomingRatio: 0.92, lat: 40.7128, lon: -74.006 },
  { id: 'los-angeles', city: 'Los Angeles', terminal: 'Port of Los Angeles', country: 'United States', size: 0.2, incomingRatio: 0.88, lat: 33.7405, lon: -118.2714 },
  { id: 'honolulu', city: 'Honolulu', terminal: 'Honolulu Harbor', country: 'United States', size: 0.12, incomingRatio: 0.48, lat: 21.3069, lon: -157.8583 },
  { id: 'auckland', city: 'Auckland', terminal: 'Port of Auckland', country: 'New Zealand', size: 0.15, incomingRatio: 0.62, lat: -36.8485, lon: 174.7633 },
  { id: 'shanghai', city: 'Shanghai', terminal: 'Port of Shanghai', country: 'China', size: 0.2, incomingRatio: 0.98, lat: 31.2304, lon: 121.4737 },
  { id: 'singapore', city: 'Singapore', terminal: 'Port of Singapore', country: 'Singapore', size: 0.2, incomingRatio: 0.96, lat: 1.2903, lon: 103.8519 },
  { id: 'dubai', city: 'Dubai', terminal: 'Jebel Ali', country: 'United Arab Emirates', size: 0.18, incomingRatio: 0.82, lat: 25.0118, lon: 55.061 },
  { id: 'alexandria', city: 'Alexandria', terminal: 'Port of Alexandria', country: 'Egypt', size: 0.12, incomingRatio: 0.52, lat: 31.2001, lon: 29.9187 },
  { id: 'malmo', city: 'Malmö', terminal: 'Port of Malmö', country: 'Sweden', size: 0.1, incomingRatio: 0.42, lat: 55.605, lon: 13.0038 },
] as const;

export const CARGO_TYPES = [
  { id: 'consumer-goods', name: 'Consumer goods', valueModifier: 0.6, decayDays: 45 },
  { id: 'refrigerated-food', name: 'Refrigerated food', valueModifier: 0.8, decayDays: 20 },
  { id: 'machinery', name: 'Machinery', valueModifier: 1, decayDays: 90 },
] as const;

export const INITIAL_PORT_GOODS_RATIOS: Record<string, Record<string, number>> = {
  rotterdam: { 'consumer-goods': 0.45, 'refrigerated-food': 0.3, machinery: 0.25 },
  antwerp: { 'consumer-goods': 0.4, 'refrigerated-food': 0.35, machinery: 0.25 },
  hamburg: { 'consumer-goods': 0.35, 'refrigerated-food': 0.3, machinery: 0.35 },
  'new-york': { 'consumer-goods': 0.4, 'refrigerated-food': 0.35, machinery: 0.25 },
  'los-angeles': { 'consumer-goods': 0.45, 'refrigerated-food': 0.3, machinery: 0.25 },
  honolulu: { 'consumer-goods': 0.5, 'refrigerated-food': 0.35, machinery: 0.15 },
  auckland: { 'consumer-goods': 0.35, 'refrigerated-food': 0.45, machinery: 0.2 },
  shanghai: { 'consumer-goods': 0.35, 'refrigerated-food': 0.25, machinery: 0.4 },
  singapore: { 'consumer-goods': 0.4, 'refrigerated-food': 0.3, machinery: 0.3 },
  dubai: { 'consumer-goods': 0.4, 'refrigerated-food': 0.25, machinery: 0.35 },
  alexandria: { 'consumer-goods': 0.4, 'refrigerated-food': 0.4, machinery: 0.2 },
  malmo: { 'consumer-goods': 0.4, 'refrigerated-food': 0.3, machinery: 0.3 },
};

export const INITIAL_COUNTRY_ECONOMY: Record<string, { wealth: number; goodsRatios: Record<string, number> }> = {
  Netherlands: { wealth: 0.72, goodsRatios: { 'consumer-goods': 0.4, 'refrigerated-food': 0.3, machinery: 0.3 } },
  Belgium: { wealth: 0.68, goodsRatios: { 'consumer-goods': 0.4, 'refrigerated-food': 0.35, machinery: 0.25 } },
  Germany: { wealth: 0.8, goodsRatios: { 'consumer-goods': 0.3, 'refrigerated-food': 0.25, machinery: 0.45 } },
  'United States': { wealth: 0.82, goodsRatios: { 'consumer-goods': 0.4, 'refrigerated-food': 0.35, machinery: 0.25 } },
  'New Zealand': { wealth: 0.66, goodsRatios: { 'consumer-goods': 0.3, 'refrigerated-food': 0.5, machinery: 0.2 } },
  China: { wealth: 0.62, goodsRatios: { 'consumer-goods': 0.35, 'refrigerated-food': 0.25, machinery: 0.4 } },
  Singapore: { wealth: 0.86, goodsRatios: { 'consumer-goods': 0.4, 'refrigerated-food': 0.3, machinery: 0.3 } },
  'United Arab Emirates': { wealth: 0.78, goodsRatios: { 'consumer-goods': 0.4, 'refrigerated-food': 0.25, machinery: 0.35 } },
  Egypt: { wealth: 0.38, goodsRatios: { 'consumer-goods': 0.4, 'refrigerated-food': 0.4, machinery: 0.2 } },
  Sweden: { wealth: 0.76, goodsRatios: { 'consumer-goods': 0.35, 'refrigerated-food': 0.3, machinery: 0.35 } },
};
