import type { RouteCatalog } from '../core/gameTypes';
import generated from './generatedPortRoutes.json';

// Each generated route is stored once; the opposite direction shares its distance.
export const bundledPortRoutes: RouteCatalog = Object.fromEntries(
  Object.entries(generated.routes).flatMap(([key, route]) => {
    const [from, to] = key.split(':');
    return [
      [key, route],
      [`${to}:${from}`, { ...route, points: [...route.points].reverse(), passages: [...route.passages].reverse() }],
    ];
  }),
);
