import type { RouteCatalog } from '../core/gameTypes';
import type { WaterRoute } from './navigation';
import generated from './generatedPortRoutes.json';

const ports: Record<string, { points: { lat: number; lon: number }[]; passages: string[] }> = generated.ports;
const passageNames: Record<string, string> = {
  suez: 'Suez Canal', panama: 'Panama Canal', gibraltar: 'Strait of Gibraltar',
  babelmandeb: 'Bab el-Mandeb', dover: 'Strait of Dover', malacca: 'Strait of Malacca',
  corinth: 'Corinth Canal', kiel: 'Kiel Canal', magellan: 'Strait of Magellan',
  bering: 'Bering Strait', northwest: 'Northwest Passage', northeast: 'Northeast Passage',
};

function makeRoute(from: string, to: string, route: { distanceKm: number; segments: number[] }, reverse: boolean): WaterRoute {
  let geometry: WaterRoute['points'] | undefined;
  let names: string[] | undefined;
  function materialize() {
    if (geometry && names) return;
    const points = [...ports[from].points];
    const passages = [...ports[from].passages];
    for (const id of route.segments) {
      const segment = generated.segments[Math.abs(id) - 1];
      points.push(...(id < 0 ? [...segment.points].reverse() : segment.points));
      if (segment.passage) {
        const name = passageNames[segment.passage] ?? segment.passage;
        if (!passages.includes(name)) passages.push(name);
      }
      // The upstream network crosses these straits but does not tag them as passages.
      for (const point of segment.points) {
        const name = point.lat > 41.05 && point.lat < 41.4 && point.lon > 28.95 && point.lon < 29.4 ? 'Bosporus'
          : point.lat > 39.9 && point.lat < 40.5 && point.lon > 26.1 && point.lon < 26.8 ? 'Dardanelles' : null;
        if (name && !passages.includes(name)) passages.push(name);
      }
    }
    points.push(...[...ports[to].points].reverse());
    for (const name of [...ports[to].passages].reverse()) if (!passages.includes(name)) passages.push(name);
    geometry = reverse ? points.reverse() : points;
    names = reverse ? passages.reverse() : passages;
  }
  return {
    distanceKm: route.distanceKm,
    get points() { materialize(); return geometry!; },
    get passages() { materialize(); return names!; },
  };
}

// Shared line segments are expanded only when a route is displayed or inspected.
export const bundledPortRoutes: RouteCatalog = Object.fromEntries(
  Object.entries(generated.routes).flatMap(([key, route]) => {
    const [from, to] = key.split(':');
    return [[key, makeRoute(from, to, route, false)], [`${to}:${from}`, makeRoute(from, to, route, true)]];
  }),
);
