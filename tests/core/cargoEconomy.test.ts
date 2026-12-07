import assert from 'node:assert/strict';
import test from 'node:test';
import { CARGO_TYPES, PORTS } from '../../game/core/gameConstants';
import { advanceTime, createNewGame } from '../../game/core/index';
import { bundledPortRoutes } from '../../game/navigation/bundledPortRoutes';

test('reports available offers by port, accounting for generation and expiry', () => {
  const initial = createNewGame(bundledPortRoutes);
  const generated = new Map(PORTS.map((port) => [port.id, 0]));
  const expired = new Map(PORTS.map((port) => [port.id, 0]));
  const snapshots = new Map([0, 15, 30, 45, 60].map((day) => [day, new Map(PORTS.map((port) => [port.id, 0]))]));
  for (const offer of initial.offers) snapshots.get(0)!.set(offer.origin, snapshots.get(0)!.get(offer.origin)! + 1);
  let daily = initial;

  // A new offer survives at least 1.5 decay periods, so daily samples cannot miss an entire offer lifetime.
  assert.ok(CARGO_TYPES.every((cargo) => cargo.decayDays * 1.5 > 1));
  for (let day = 0; day < 60; day += 1) {
    const previousOffers = daily.offers;
    daily = advanceTime(daily, 24);
    const previousIds = new Set(previousOffers.map((offer) => offer.id));
    const currentIds = new Set(daily.offers.map((offer) => offer.id));
    for (const offer of daily.offers) {
      if (!previousIds.has(offer.id)) generated.set(offer.origin, generated.get(offer.origin)! + 1);
      const snapshot = snapshots.get(day + 1);
      if (snapshot) snapshot.set(offer.origin, snapshot.get(offer.origin)! + 1);
    }
    for (const offer of previousOffers) {
      if (!currentIds.has(offer.id)) expired.set(offer.origin, expired.get(offer.origin)! + 1);
    }
  }

  const singleStep = advanceTime(initial, 60 * 24);
  assert.deepEqual(daily.offers, singleStep.offers);
  assert.deepEqual(daily.nextOfferAtHoursByPort, singleStep.nextOfferAtHoursByPort);
  assert.equal(daily.randomSeed, singleStep.randomSeed);
  assert.ok([...generated.values()].some((count) => count > 0));
  assert.ok([...expired.values()].some((count) => count > 0));

  console.table(PORTS.map((port) => ({
    port: port.city,
    day0: snapshots.get(0)!.get(port.id)!,
    day15: snapshots.get(15)!.get(port.id)!,
    day30: snapshots.get(30)!.get(port.id)!,
    day45: snapshots.get(45)!.get(port.id)!,
    day60: snapshots.get(60)!.get(port.id)!,
    generatedIn60Days: generated.get(port.id)!,
    expiredIn60Days: expired.get(port.id)!,
  })));
  for (const port of PORTS) {
    assert.equal(snapshots.get(60)!.get(port.id), snapshots.get(0)!.get(port.id)! + generated.get(port.id)! - expired.get(port.id)!);
  }
});

test('estimates long-run offer availability and turnover per port', () => {
  const warmupDays = Math.ceil(Math.max(...CARGO_TYPES.map((cargo) => cargo.decayDays)) * 2.5);
  const sampleDays = 3650;
  const stats = new Map(PORTS.map((port) => [port.id, {
    totalAvailable: 0, firstHalf: 0, secondHalf: 0, generated: 0, expired: 0,
  }]));
  const destinationStats = new Map(PORTS.map((port) => [port.id, {
    totalAvailable: 0, firstHalf: 0, secondHalf: 0, generated: 0, expired: 0,
  }]));
  let state = advanceTime(createNewGame(bundledPortRoutes), warmupDays * 24);
  const initialCounts = new Map(PORTS.map((port) => [port.id, state.offers.filter((offer) => offer.origin === port.id).length]));
  const initialDestinationCounts = new Map(PORTS.map((port) => [port.id, state.offers.filter((offer) => offer.destination === port.id).length]));

  assert.ok(CARGO_TYPES.every((cargo) => cargo.decayDays * 1.5 > 1));
  for (let day = 0; day < sampleDays; day += 1) {
    const previousOffers = state.offers;
    state = advanceTime(state, 24);
    const previousIds = new Set(previousOffers.map((offer) => offer.id));
    const currentIds = new Set(state.offers.map((offer) => offer.id));
    for (const offer of state.offers) {
      for (const port of [stats.get(offer.origin)!, destinationStats.get(offer.destination)!]) {
        port.totalAvailable += 1;
        if (day < sampleDays / 2) port.firstHalf += 1;
        else port.secondHalf += 1;
        if (!previousIds.has(offer.id)) port.generated += 1;
      }
    }
    for (const offer of previousOffers) {
      if (!currentIds.has(offer.id)) {
        stats.get(offer.origin)!.expired += 1;
        destinationStats.get(offer.destination)!.expired += 1;
      }
    }
  }

  const report = PORTS.map((port) => {
    const result = stats.get(port.id)!;
    const remaining = state.offers.filter((offer) => offer.origin === port.id).length;
    assert.equal(remaining, initialCounts.get(port.id)! + result.generated - result.expired);
    return {
      port: port.city,
      averageAvailable: Number((result.totalAvailable / sampleDays).toFixed(1)),
      firstHalfAverage: Number((result.firstHalf / (sampleDays / 2)).toFixed(1)),
      secondHalfAverage: Number((result.secondHalf / (sampleDays / 2)).toFixed(1)),
      generatedPerYear: Number((result.generated * 365 / sampleDays).toFixed(1)),
      expiredPerYear: Number((result.expired * 365 / sampleDays).toFixed(1)),
    };
  });
  console.log(`Offer market: ${warmupDays}-day warm-up, then ${sampleDays} daily samples; no player accepts offers.`);
  console.log('Offers by origin port:');
  console.table(report);
  const destinationReport = PORTS.map((port) => {
    const result = destinationStats.get(port.id)!;
    const remaining = state.offers.filter((offer) => offer.destination === port.id).length;
    assert.equal(remaining, initialDestinationCounts.get(port.id)! + result.generated - result.expired);
    return {
      destination: port.city,
      averageAvailable: Number((result.totalAvailable / sampleDays).toFixed(1)),
      firstHalfAverage: Number((result.firstHalf / (sampleDays / 2)).toFixed(1)),
      secondHalfAverage: Number((result.secondHalf / (sampleDays / 2)).toFixed(1)),
      generatedPerYear: Number((result.generated * 365 / sampleDays).toFixed(1)),
      expiredPerYear: Number((result.expired * 365 / sampleDays).toFixed(1)),
    };
  });
  console.log('Offers by destination port (available at their origin ports):');
  console.table(destinationReport);
});
