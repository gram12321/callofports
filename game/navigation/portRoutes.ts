import { MAX_PORT_WATER_DISTANCE_KM, MIN_CARGO_DISTANCE_KM, PORTS } from '../core/gameConstants';
import type { PortId, RouteCatalog } from '../core/gameTypes';
import { PORT_WATER_OVERRIDES, type GeoPoint } from './navigationConstants';
import { distanceKm, findOceanConnectedCells, findPortWater, findWaterRoute, GRID_HEIGHT, GRID_WIDTH, oceanWaterCellAt } from './navigation';

export const routeKey = (from: PortId, to: PortId) => `${from}:${to}`;

export type RoutePreparationProgress = {
  stage: 'ocean' | 'routes';
  percentage: number;
  completed: number;
  total: number;
};

type PortPair = { from: (typeof PORTS)[number]; to: (typeof PORTS)[number]; fromIndex: number; toIndex: number };

function eligiblePortPairs(): PortPair[] {
  const pairs: PortPair[] = [];
  for (let i = 0; i < PORTS.length; i++) for (let j = i + 1; j < PORTS.length; j++) {
    if (distanceKm(PORTS[i], PORTS[j]) >= MIN_CARGO_DISTANCE_KM) {
      pairs.push({ from: PORTS[i], to: PORTS[j], fromIndex: i, toIndex: j });
    }
  }
  return pairs;
}

function isWaterRoute(value: unknown): value is { points: GeoPoint[]; distanceKm: number; passages: string[] } {
  if (!value || typeof value !== 'object') return false;
  const route = value as Partial<{ points: GeoPoint[]; distanceKm: number; passages: string[] }>;
  return typeof route.distanceKm === 'number' && Number.isFinite(route.distanceKm) && route.distanceKm > 0
    && Array.isArray(route.points) && route.points.length >= 2
    && route.points.every((point) => Number.isFinite(point.lat) && Number.isFinite(point.lon))
    && Array.isArray(route.passages) && route.passages.every((passage) => typeof passage === 'string');
}

// Saved catalogs are reusable only when they cover every current eligible pair in both directions.
export function isCompletePortRouteCatalog(value: unknown): value is RouteCatalog {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const catalog = value as Record<string, unknown>;
  const pairs = eligiblePortPairs();
  if (Object.keys(catalog).length !== pairs.length * 2) return false;
  return pairs.every(({ from, to }) => {
    const forward = catalog[routeKey(from.id, to.id)];
    const reverse = catalog[routeKey(to.id, from.id)];
    return isWaterRoute(forward) && isWaterRoute(reverse)
      && Math.abs(forward.distanceKm - reverse.distanceKm) < 0.001;
  });
}

export async function calculatePortPairRoute(from: GeoPoint, to: GeoPoint, a: GeoPoint, b: GeoPoint, onProgress?: (expandedCells: number) => void) {
  const direct = distanceKm(from, to);
  if (direct < MIN_CARGO_DISTANCE_KM) return null;
  // Ports in one grid cell still need a non-zero, explicitly approximate journey.
  if (a.lat === b.lat && a.lon === b.lon) return { points: [from, to], distanceKm: direct, passages: [] };
  const route = await findWaterRoute(a, b, undefined, onProgress);
  return route && route.distanceKm >= MIN_CARGO_DISTANCE_KM ? route : null;
}

// Prepare once for the port catalogue; game commands consume the resulting routes synchronously.
export async function preparePortRoutes(onProgress?: (progress: RoutePreparationProgress) => void): Promise<{ routes: RouteCatalog; unavailable: string[] }> {
  let oceanCellsVisited = 0;
  const totalCells = GRID_WIDTH * GRID_HEIGHT;
  const connected = await findOceanConnectedCells((visited, total) => {
    oceanCellsVisited = visited;
    onProgress?.({ stage: 'ocean', percentage: Math.min(20, visited / total * 20), completed: visited, total });
  });
  onProgress?.({ stage: 'ocean', percentage: 20, completed: oceanCellsVisited, total: totalCells });
  const water = PORTS.map((port) => {
    const override = PORT_WATER_OVERRIDES[port.id];
    return override ? oceanWaterCellAt(override, connected) : findPortWater(port, connected, MAX_PORT_WATER_DISTANCE_KM);
  });
  const unavailable: string[] = [], routes: RouteCatalog = {};
  // Offers can now choose any destination, so prepare every eligible pair once.
  // Each route search yields periodically in findWaterRoute to keep the UI responsive.
  const pairs = eligiblePortPairs();
  let completed = 0;
  onProgress?.({ stage: 'routes', percentage: 20, completed, total: pairs.length });
  for (const { from, to, fromIndex, toIndex } of pairs) {
    const a = water[fromIndex], b = water[toIndex];
    if (!a || !b) unavailable.push(`${from.city}â€“${to.city}`);
    else {
      const route = await calculatePortPairRoute(from, to, a, b, (expandedCells) => {
        // Search cost is unknown in advance; ease toward completion as cells are expanded.
        const currentPairFraction = 1 - Math.exp(-expandedCells / 30000);
        onProgress?.({ stage: 'routes', percentage: 20 + 79 * (completed + currentPairFraction) / pairs.length, completed, total: pairs.length });
      });
      if (!route || route.distanceKm <= 0) unavailable.push(`${from.city}â€“${to.city}`);
      else {
        routes[routeKey(from.id, to.id)] = route;
        routes[routeKey(to.id, from.id)] = { ...route, points: [...route.points].reverse(), passages: [...route.passages].reverse() };
      }
    }
    completed++;
    onProgress?.({ stage: 'routes', percentage: 20 + 79 * completed / pairs.length, completed, total: pairs.length });
  }
  onProgress?.({ stage: 'routes', percentage: 100, completed: pairs.length, total: pairs.length });
  return { routes, unavailable };
}
