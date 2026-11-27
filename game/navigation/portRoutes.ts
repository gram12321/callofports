import { MAX_PORT_WATER_DISTANCE_KM, MIN_CARGO_DISTANCE_KM, OFFER_COUNT_PER_PORT, PORTS } from '../core/gameConstants';
import type { PortId, RouteCatalog } from '../core/gameTypes';
import { PORT_WATER_OVERRIDES, type GeoPoint } from './navigationConstants';
import { distanceKm, findOceanConnectedCells, findPortWater, findWaterRoute, oceanWaterCellAt } from './navigation';

export const routeKey = (from: PortId, to: PortId) => `${from}:${to}`;

export async function calculatePortPairRoute(from: GeoPoint, to: GeoPoint, a: GeoPoint, b: GeoPoint) {
  const direct = distanceKm(from, to);
  if (direct < MIN_CARGO_DISTANCE_KM) return null;
  // Ports in one grid cell still need a non-zero, explicitly approximate journey.
  if (a.lat === b.lat && a.lon === b.lon) return { points: [from, to], distanceKm: direct, passages: [] };
  const route = await findWaterRoute(a, b);
  return route && route.distanceKm >= MIN_CARGO_DISTANCE_KM ? route : null;
}

// Prepare once for the port catalogue; game commands consume the resulting routes synchronously.
export async function preparePortRoutes(): Promise<{ routes: RouteCatalog; unavailable: string[] }> {
  const connected = await findOceanConnectedCells();
  const water = PORTS.map((port) => {
    const override = PORT_WATER_OVERRIDES[port.id];
    return override ? oceanWaterCellAt(override, connected) : findPortWater(port, connected, MAX_PORT_WATER_DISTANCE_KM);
  });
  const unavailable: string[] = [], routes: RouteCatalog = {}, attempted = new Set<string>();
  for (let i = 0; i < PORTS.length; i++) for (let offset = 1; offset <= Math.min(OFFER_COUNT_PER_PORT, PORTS.length - 1); offset++) {
    const j = (i + offset) % PORTS.length;
    const from = PORTS[i], to = PORTS[j], direct = distanceKm(from, to);
    if (attempted.has(routeKey(from.id, to.id))) continue;
    attempted.add(routeKey(from.id, to.id)); attempted.add(routeKey(to.id, from.id));
    if (direct < MIN_CARGO_DISTANCE_KM) continue;
    const a = water[i], b = water[j];
    if (!a || !b) { unavailable.push(`${from.city}–${to.city}`); continue; }
    const route = await calculatePortPairRoute(from, to, a, b);
    if (!route || route.distanceKm <= 0) { unavailable.push(`${from.city}–${to.city}`); continue; }
    routes[routeKey(from.id, to.id)] = route;
    routes[routeKey(to.id, from.id)] = { ...route, points: [...route.points].reverse(), passages: [...route.passages].reverse() };
  }
  return { routes, unavailable };
}
