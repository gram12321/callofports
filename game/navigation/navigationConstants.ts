export type GeoPoint = { lat: number; lon: number };
export type Passage = { name: string; points: GeoPoint[] };

// Add an explicit water position only when automatic placement chooses the wrong side.
export const PORT_WATER_OVERRIDES: Partial<Record<string, GeoPoint>> = {};

// Curated waterway geometry supplements passages lost to raster resolution.
export const PASSAGES: Passage[] = [
  { name: 'Strait of Gibraltar', points: [{ lat: 35.95, lon: -6.1 }, { lat: 35.95, lon: -5.6 }, { lat: 36.0, lon: -5.3 }, { lat: 36.1, lon: -5.1 }] },
  { name: 'Suez Canal', points: [{ lat: 31.5, lon: 32.3 }, { lat: 31.26, lon: 32.31 }, { lat: 30.59, lon: 32.34 }, { lat: 30.05, lon: 32.55 }, { lat: 29.8, lon: 32.55 }, { lat: 29.25, lon: 33 }] },
  { name: 'Panama Canal', points: [{ lat: 9.55, lon: -79.9 }, { lat: 9.36, lon: -79.9 }, { lat: 9.15, lon: -79.84 }, { lat: 9.0, lon: -79.68 }, { lat: 8.85, lon: -79.5 }, { lat: 8.65, lon: -79.45 }] },
  { name: 'Øresund', points: [{ lat: 56.25, lon: 12.4 }, { lat: 56.05, lon: 12.6 }, { lat: 55.7, lon: 12.7 }, { lat: 55.4, lon: 12.75 }, { lat: 55.2, lon: 13 }] },
  { name: 'Bab el-Mandeb', points: [{ lat: 12.9, lon: 43.1 }, { lat: 12.65, lon: 43.3 }, { lat: 12.4, lon: 43.5 }] },
  { name: 'Strait of Hormuz', points: [{ lat: 26.8, lon: 56 }, { lat: 26.5, lon: 56.3 }, { lat: 26.3, lon: 56.6 }, { lat: 25.9, lon: 56.8 }] },
];
