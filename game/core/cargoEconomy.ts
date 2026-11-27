import { CARGO_TYPES, OFFER_COUNT_PER_PORT, PORTS } from './gameConstants';
import type { CargoOffer, RouteCatalog } from './gameTypes';

function nextRandom(seed: number): { value: number; seed: number } {
  const nextSeed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return { value: nextSeed / 0x1_0000_0000, seed: nextSeed };
}

export function generateCargoOffers(
  seed: number,
  routes: RouteCatalog,
): { offers: CargoOffer[]; seed: number } {
  const offers: CargoOffer[] = [];
  let currentSeed = seed;

  PORTS.forEach((origin, portIndex) => {
    for (let index = 0; index < OFFER_COUNT_PER_PORT; index += 1) {
      const destination = PORTS[(portIndex + index + 1) % PORTS.length];
      const cargo = CARGO_TYPES[(portIndex + index) % CARGO_TYPES.length];
      const roll = nextRandom(currentSeed);
      currentSeed = roll.seed;
      const route = routes[`${origin.id}:${destination.id}`];
      if (!route) continue;
      const variation = 0.85 + roll.value * 0.3;

      offers.push({
        id: `${origin.id}-${index}-${currentSeed}`,
        origin: origin.id,
        destination: destination.id,
        cargoType: cargo.id,
        distanceKm: route.distanceKm,
        payout: Math.round(route.distanceKm * cargo.baseRate * variation),
      });
    }
  });

  return { offers, seed: currentSeed };
}
