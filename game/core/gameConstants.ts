export const STARTING_CASH = 40_000;
export const GAME_HOURS_PER_DAY = 24;
export const GAME_DAYS_PER_MONTH = 30;
export const GAME_DAYS_PER_YEAR = 360;
export const VESSEL_USEFUL_LIFE_YEARS = 20;
export const VESSEL_USEFUL_LIFE_HOURS = VESSEL_USEFUL_LIFE_YEARS * GAME_DAYS_PER_YEAR * GAME_HOURS_PER_DAY;
export const PARTIAL_LOAD_PAYOUT_PENALTY = 0.05;
export const VESSEL_MIN_SPEED_RATIO = 0.01;
export const VESSEL_MAX_SPEED_RATIO = 1;
export const VESSEL_OPTIMAL_FUEL_SPEED_RATIO = 0.5;
export const VESSEL_HIGH_SPEED_FUEL_PENALTY = 3;
export const VESSEL_MIN_SPEED_FUEL_MULTIPLIER = 0.5;
export const VESSEL_REFERENCE_WEIGHT_TONS = 1_000;
export const VESSEL_WEIGHT_FUEL_EXPONENT = 2 / 3;
export const VESSEL_WEIGHT_SPEED_EXPONENT = 1 / 3;
export const FUEL_BASE_PRICE_PER_LITER = 0.5;
export const FUEL_PRICE_WEALTH_OFFSET = 0.75;
export const FUEL_PORT_PRICE_VARIATION = 0.2;
export const NET_EXPORTER_FUEL_DISCOUNT = 0.15;
export const NET_EXPORTER_DISCOUNT_VARIATION = 0.25;
export const MAYDAY_RECOVERY_COST_PER_KM = 10;
export const MAYDAY_RECOVERY_SPEED_KMH = 5;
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
// Discount-eligible net exporters for game balance; the US is deliberately excluded.
export const NET_EXPORTING_NATIONS = ['Canada', 'Brazil', 'United Arab Emirates', 'Nigeria', 'Russia'] as const;
export const VESSEL_TYPES = [
  { id: 'coastal-trader', name: 'Coastal Trader', price: 25_000, usefulLifeHours: VESSEL_USEFUL_LIFE_HOURS, weightTons: 1_000, speedKmh: 22, capacityTons: 2_000, fuelCapacityLiters: 30_000, fuelLitersPerKm: 1, color: 0xfff4d5 },
  { id: 'express-freighter', name: 'Express Freighter', price: 60_000, usefulLifeHours: VESSEL_USEFUL_LIFE_HOURS, weightTons: 1_200, speedKmh: 30, capacityTons: 1_500, fuelCapacityLiters: 45_000, fuelLitersPerKm: 1.5, color: 0x68d9ef },
  { id: 'bulk-freighter', name: 'Bulk Freighter', price: 100_000, usefulLifeHours: VESSEL_USEFUL_LIFE_HOURS, weightTons: 3_000, speedKmh: 18, capacityTons: 5_000, fuelCapacityLiters: 70_000, fuelLitersPerKm: 2, color: 0xf2b653 },
] as const;
export const MIN_CARGO_DISTANCE_KM = 5;
export const MAX_PORT_WATER_DISTANCE_KM = 150;

export const PORTS = [
  { id: 'rotterdam', city: 'Rotterdam', terminal: 'Maasvlakte', country: 'Netherlands', size: 0.2, incomingRatio: 0.58, lat: 51.9244, lon: 4.4777 },
  { id: 'antwerp', city: 'Antwerp', terminal: 'Deurganck Dock', country: 'Belgium', size: 0.18, incomingRatio: 0.55, lat: 51.2194, lon: 4.4025 },
  { id: 'hamburg', city: 'Hamburg', terminal: 'Altenwerder', country: 'Germany', size: 0.18, incomingRatio: 0.57, lat: 53.5511, lon: 9.9937 },
  { id: 'new-york', city: 'New York', terminal: 'Port of New York and New Jersey', country: 'United States', size: 0.2, incomingRatio: 0.62, lat: 40.7128, lon: -74.006 },
  { id: 'los-angeles', city: 'Los Angeles', terminal: 'Port of Los Angeles', country: 'United States', size: 0.2, incomingRatio: 0.58, lat: 33.7405, lon: -118.2714 },
  { id: 'honolulu', city: 'Honolulu', terminal: 'Honolulu Harbor', country: 'United States', size: 0.12, incomingRatio: 0.5, lat: 21.3069, lon: -157.8583 },
  { id: 'auckland', city: 'Auckland', terminal: 'Port of Auckland', country: 'New Zealand', size: 0.15, incomingRatio: 0.52, lat: -36.8485, lon: 174.7633 },
  { id: 'shanghai', city: 'Shanghai', terminal: 'Port of Shanghai', country: 'China', size: 0.2, incomingRatio: 0.42, lat: 31.2304, lon: 121.4737 },
  { id: 'singapore', city: 'Singapore', terminal: 'Port of Singapore', country: 'Singapore', size: 0.2, incomingRatio: 0.5, lat: 1.2903, lon: 103.8519 },
  { id: 'dubai', city: 'Dubai', terminal: 'Jebel Ali', country: 'United Arab Emirates', size: 0.18, incomingRatio: 0.55, lat: 25.0118, lon: 55.061 },
  { id: 'alexandria', city: 'Alexandria', terminal: 'Port of Alexandria', country: 'Egypt', size: 0.12, incomingRatio: 0.42, lat: 31.2001, lon: 29.9187 },
  { id: 'malmo', city: 'Malmö', terminal: 'Port of Malmö', country: 'Sweden', size: 0.1, incomingRatio: 0.55, lat: 55.605, lon: 13.0038 },
  { id: 'vancouver', city: 'Vancouver', terminal: 'Port of Vancouver', country: 'Canada', size: 0.18, incomingRatio: 0.55, lat: 49.283333, lon: -123.116667 },
  { id: 'houston', city: 'Houston', terminal: 'Port of Houston', country: 'United States', size: 0.18, incomingRatio: 0.5, lat: 29.75, lon: -95.283333 },
  { id: 'miami', city: 'Miami', terminal: 'PortMiami', country: 'United States', size: 0.14, incomingRatio: 0.55, lat: 25.783333, lon: -80.183333 },
  { id: 'santos', city: 'Santos', terminal: 'Port of Santos', country: 'Brazil', size: 0.2, incomingRatio: 0.35, lat: -23.95, lon: -46.3 },
  { id: 'buenos-aires', city: 'Buenos Aires', terminal: 'Port of Buenos Aires', country: 'Argentina', size: 0.16, incomingRatio: 0.4, lat: -34.6, lon: -58.366667 },
  { id: 'callao', city: 'Callao', terminal: 'Port of Callao', country: 'Peru', size: 0.15, incomingRatio: 0.35, lat: -12.05, lon: -77.15 },
  { id: 'cape-town', city: 'Cape Town', terminal: 'Port of Cape Town', country: 'South Africa', size: 0.16, incomingRatio: 0.42, lat: -33.916667, lon: 18.416667 },
  { id: 'durban', city: 'Durban', terminal: 'Port of Durban', country: 'South Africa', size: 0.18, incomingRatio: 0.4, lat: -29.866667, lon: 31.066667 },
  { id: 'lagos', city: 'Lagos', terminal: 'Apapa Port', country: 'Nigeria', size: 0.15, incomingRatio: 0.35, lat: 6.4, lon: 3.4 },
  { id: 'mombasa', city: 'Mombasa', terminal: 'Port of Mombasa', country: 'Kenya', size: 0.12, incomingRatio: 0.35, lat: -4.066667, lon: 39.666667 },
  { id: 'lisbon', city: 'Lisbon', terminal: 'Port of Lisbon', country: 'Portugal', size: 0.14, incomingRatio: 0.52, lat: 38.7, lon: -9.166667 },
  { id: 'istanbul', city: 'Istanbul', terminal: 'Port of Istanbul', country: 'Turkey', size: 0.16, incomingRatio: 0.48, lat: 41.016667, lon: 28.966667 },
  { id: 'piraeus', city: 'Piraeus', terminal: 'Port of Piraeus', country: 'Greece', size: 0.14, incomingRatio: 0.5, lat: 37.933333, lon: 23.65 },
  { id: 'tokyo', city: 'Tokyo', terminal: 'Port of Tokyo', country: 'Japan', size: 0.2, incomingRatio: 0.62, lat: 35.666667, lon: 139.75 },
  { id: 'mumbai', city: 'Mumbai', terminal: 'Mumbai Port', country: 'India', size: 0.18, incomingRatio: 0.4, lat: 18.966667, lon: 72.866667 },
  { id: 'busan', city: 'Busan', terminal: 'Port of Busan', country: 'South Korea', size: 0.18, incomingRatio: 0.48, lat: 35.1, lon: 129.033333 },
  { id: 'hong-kong', city: 'Hong Kong', terminal: 'Port of Hong Kong', country: 'China', size: 0.18, incomingRatio: 0.5, lat: 22.266667, lon: 114.2 },
  { id: 'sydney', city: 'Sydney', terminal: 'Port Jackson', country: 'Australia', size: 0.17, incomingRatio: 0.55, lat: -33.866667, lon: 151.2 },
  { id: 'melbourne', city: 'Melbourne', terminal: 'Port of Melbourne', country: 'Australia', size: 0.16, incomingRatio: 0.52, lat: -37.833333, lon: 144.966667 },
  { id: 'fremantle', city: 'Fremantle', terminal: 'Port of Fremantle', country: 'Australia', size: 0.13, incomingRatio: 0.38, lat: -32.05, lon: 115.75 },
  { id: 'novorossiysk', city: 'Novorossiysk', terminal: 'Port of Novorossiysk', country: 'Russia', size: 0.17, incomingRatio: 0.42, lat: 44.716667, lon: 37.783333 },
  { id: 'batumi', city: 'Batumi', terminal: 'Port of Batumi', country: 'Georgia', size: 0.13, incomingRatio: 0.4, lat: 41.65, lon: 41.65 },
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
  vancouver: { 'consumer-goods': 0.35, 'refrigerated-food': 0.3, machinery: 0.35 },
  houston: { 'consumer-goods': 0.35, 'refrigerated-food': 0.2, machinery: 0.45 },
  miami: { 'consumer-goods': 0.45, 'refrigerated-food': 0.4, machinery: 0.15 },
  santos: { 'consumer-goods': 0.35, 'refrigerated-food': 0.3, machinery: 0.35 },
  'buenos-aires': { 'consumer-goods': 0.4, 'refrigerated-food': 0.4, machinery: 0.2 },
  callao: { 'consumer-goods': 0.45, 'refrigerated-food': 0.35, machinery: 0.2 },
  'cape-town': { 'consumer-goods': 0.3, 'refrigerated-food': 0.3, machinery: 0.4 },
  durban: { 'consumer-goods': 0.35, 'refrigerated-food': 0.4, machinery: 0.25 },
  lagos: { 'consumer-goods': 0.45, 'refrigerated-food': 0.4, machinery: 0.15 },
  mombasa: { 'consumer-goods': 0.35, 'refrigerated-food': 0.45, machinery: 0.2 },
  lisbon: { 'consumer-goods': 0.4, 'refrigerated-food': 0.35, machinery: 0.25 },
  istanbul: { 'consumer-goods': 0.4, 'refrigerated-food': 0.3, machinery: 0.3 },
  piraeus: { 'consumer-goods': 0.35, 'refrigerated-food': 0.35, machinery: 0.3 },
  tokyo: { 'consumer-goods': 0.3, 'refrigerated-food': 0.25, machinery: 0.45 },
  mumbai: { 'consumer-goods': 0.45, 'refrigerated-food': 0.35, machinery: 0.2 },
  busan: { 'consumer-goods': 0.3, 'refrigerated-food': 0.3, machinery: 0.4 },
  'hong-kong': { 'consumer-goods': 0.45, 'refrigerated-food': 0.3, machinery: 0.25 },
  sydney: { 'consumer-goods': 0.35, 'refrigerated-food': 0.3, machinery: 0.35 },
  melbourne: { 'consumer-goods': 0.3, 'refrigerated-food': 0.35, machinery: 0.35 },
  fremantle: { 'consumer-goods': 0.35, 'refrigerated-food': 0.25, machinery: 0.4 },
  novorossiysk: { 'consumer-goods': 0.35, 'refrigerated-food': 0.3, machinery: 0.35 },
  batumi: { 'consumer-goods': 0.4, 'refrigerated-food': 0.4, machinery: 0.2 },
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
  Canada: { wealth: 0.78, goodsRatios: { 'consumer-goods': 0.35, 'refrigerated-food': 0.3, machinery: 0.35 } },
  Brazil: { wealth: 0.62, goodsRatios: { 'consumer-goods': 0.4, 'refrigerated-food': 0.35, machinery: 0.25 } },
  Argentina: { wealth: 0.64, goodsRatios: { 'consumer-goods': 0.4, 'refrigerated-food': 0.4, machinery: 0.2 } },
  Peru: { wealth: 0.55, goodsRatios: { 'consumer-goods': 0.45, 'refrigerated-food': 0.35, machinery: 0.2 } },
  'South Africa': { wealth: 0.68, goodsRatios: { 'consumer-goods': 0.35, 'refrigerated-food': 0.3, machinery: 0.35 } },
  Nigeria: { wealth: 0.48, goodsRatios: { 'consumer-goods': 0.45, 'refrigerated-food': 0.4, machinery: 0.15 } },
  Kenya: { wealth: 0.5, goodsRatios: { 'consumer-goods': 0.4, 'refrigerated-food': 0.4, machinery: 0.2 } },
  Portugal: { wealth: 0.7, goodsRatios: { 'consumer-goods': 0.4, 'refrigerated-food': 0.35, machinery: 0.25 } },
  Turkey: { wealth: 0.66, goodsRatios: { 'consumer-goods': 0.4, 'refrigerated-food': 0.3, machinery: 0.3 } },
  Greece: { wealth: 0.68, goodsRatios: { 'consumer-goods': 0.35, 'refrigerated-food': 0.35, machinery: 0.3 } },
  Japan: { wealth: 0.9, goodsRatios: { 'consumer-goods': 0.3, 'refrigerated-food': 0.25, machinery: 0.45 } },
  India: { wealth: 0.58, goodsRatios: { 'consumer-goods': 0.45, 'refrigerated-food': 0.35, machinery: 0.2 } },
  'South Korea': { wealth: 0.82, goodsRatios: { 'consumer-goods': 0.3, 'refrigerated-food': 0.3, machinery: 0.4 } },
  Australia: { wealth: 0.82, goodsRatios: { 'consumer-goods': 0.35, 'refrigerated-food': 0.3, machinery: 0.35 } },
  Russia: { wealth: 0.62, goodsRatios: { 'consumer-goods': 0.35, 'refrigerated-food': 0.3, machinery: 0.35 } },
  Georgia: { wealth: 0.55, goodsRatios: { 'consumer-goods': 0.4, 'refrigerated-food': 0.4, machinery: 0.2 } },
};
