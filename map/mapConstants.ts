import type { GeoPoint } from '../game/navigation/navigationConstants';
export type { GeoPoint } from '../game/navigation/navigationConstants';
export type MapPlace = GeoPoint & { id: string; name: string; description: string };

export { PORTS as MAP_CITIES } from '../game/core/gameConstants';

// Offshore fixpoints are intentional: terminal approaches will need their own navigation data.
export const MAP_PLACES: MapPlace[] = [
  { id: 'north-sea', name: 'Rotterdam approach', description: 'North Sea fixpoint', lat: 52, lon: 3.5 },
  { id: 'hamburg', name: 'Hamburg approach', description: 'Elbe estuary fixpoint', lat: 54.1, lon: 7.6 },
  { id: 'new-york', name: 'New York approach', description: 'Atlantic fixpoint', lat: 40.25, lon: -73.5 },
  { id: 'los-angeles', name: 'Los Angeles approach', description: 'Pacific fixpoint', lat: 33.4, lon: -118.8 },
  { id: 'singapore', name: 'Singapore approach', description: 'Singapore Strait fixpoint', lat: 1.1, lon: 103.5 },
  { id: 'shanghai', name: 'Shanghai approach', description: 'East China Sea fixpoint', lat: 31, lon: 122.5 },
  { id: 'dubai', name: 'Dubai approach', description: 'Persian Gulf fixpoint', lat: 25.5, lon: 55 },
  { id: 'mediterranean', name: 'Mediterranean', description: 'Eastern Mediterranean fixpoint', lat: 32, lon: 31 },
  { id: 'baltic', name: 'Baltic Sea', description: 'Southern Baltic fixpoint', lat: 55, lon: 13.5 },
  { id: 'auckland', name: 'Auckland approach', description: 'Pacific fixpoint', lat: -36.875, lon: 174.875 },
  { id: 'honolulu', name: 'Honolulu approach', description: 'Pacific fixpoint', lat: 21.125, lon: -157.875 },
];

