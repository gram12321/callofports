export const STARTING_CASH = 40_000;
export const SHIP_PRICE = 25_000;
export const INITIAL_RANDOM_SEED = 20261126;
export const OFFER_COUNT_PER_PORT = 2;
export const VESSEL_SPEED_KMH = 22;
export const MIN_CARGO_DISTANCE_KM = 5;
export const MAX_PORT_WATER_DISTANCE_KM = 150;
export const TIME_ADVANCE_HOURS = 6;

export const PORTS = [
  { id: 'rotterdam', city: 'Rotterdam', terminal: 'Maasvlakte', country: 'Netherlands', lat: 51.9244, lon: 4.4777 },
  { id: 'antwerp', city: 'Antwerp', terminal: 'Deurganck Dock', country: 'Belgium', lat: 51.2194, lon: 4.4025 },
  { id: 'hamburg', city: 'Hamburg', terminal: 'Altenwerder', country: 'Germany', lat: 53.5511, lon: 9.9937 },
  { id: 'new-york', city: 'New York', terminal: 'Port of New York and New Jersey', country: 'United States', lat: 40.7128, lon: -74.006 },
  { id: 'los-angeles', city: 'Los Angeles', terminal: 'Port of Los Angeles', country: 'United States', lat: 33.7405, lon: -118.2714 },
  { id: 'honolulu', city: 'Honolulu', terminal: 'Honolulu Harbor', country: 'United States', lat: 21.3069, lon: -157.8583 },
  { id: 'auckland', city: 'Auckland', terminal: 'Port of Auckland', country: 'New Zealand', lat: -36.8485, lon: 174.7633 },
  { id: 'shanghai', city: 'Shanghai', terminal: 'Port of Shanghai', country: 'China', lat: 31.2304, lon: 121.4737 },
  { id: 'singapore', city: 'Singapore', terminal: 'Port of Singapore', country: 'Singapore', lat: 1.2903, lon: 103.8519 },
  { id: 'dubai', city: 'Dubai', terminal: 'Jebel Ali', country: 'United Arab Emirates', lat: 25.0118, lon: 55.061 },
  { id: 'alexandria', city: 'Alexandria', terminal: 'Port of Alexandria', country: 'Egypt', lat: 31.2001, lon: 29.9187 },
  { id: 'malmo', city: 'Malmö', terminal: 'Port of Malmö', country: 'Sweden', lat: 55.605, lon: 13.0038 },
] as const;

export const CARGO_TYPES = [
  { id: 'consumer-goods', name: 'Consumer goods', baseRate: 18.3585313174946 },
  { id: 'refrigerated-food', name: 'Refrigerated food', baseRate: 23.2181425485961 },
  { id: 'machinery', name: 'Machinery', baseRate: 27.5377969762419 },
] as const;
