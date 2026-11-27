export const STARTING_CASH = 40_000;
export const SHIP_PRICE = 25_000;
export const INITIAL_RANDOM_SEED = 20261126;
export const OFFER_COUNT_PER_PORT = 2;
export const VESSEL_SPEED_KNOTS = 12;
export const TIME_ADVANCE_HOURS = 6;

export const PORTS = [
  { id: 'rotterdam', city: 'Rotterdam', terminal: 'Maasvlakte', country: 'Netherlands' },
  { id: 'antwerp', city: 'Antwerp', terminal: 'Deurganck Dock', country: 'Belgium' },
  { id: 'hamburg', city: 'Hamburg', terminal: 'Altenwerder', country: 'Germany' },
] as const;

export const CARGO_TYPES = [
  { id: 'consumer-goods', name: 'Consumer goods', baseRate: 34 },
  { id: 'refrigerated-food', name: 'Refrigerated food', baseRate: 43 },
  { id: 'machinery', name: 'Machinery', baseRate: 51 },
] as const;

export const ROUTE_DISTANCE_NM: Record<string, number> = {
  'antwerp-rotterdam': 70,
  'hamburg-rotterdam': 300,
  'antwerp-hamburg': 360,
};
