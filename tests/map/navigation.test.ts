import assert from 'node:assert/strict';
import test from 'node:test';
import { MAP_PLACES } from '../../map/mapConstants';
import { distanceKm, findWaterRoute, GRID_WIDTH, isLand } from '../../game/navigation/navigation';

const place = (id: string) => MAP_PLACES.find((item) => item.id === id)!;
const landAt = (lat: number, lon: number) => isLand(Math.floor((90 - lat) * 4) * GRID_WIDTH + Math.floor((lon + 180) * 4));

test('land conversion handles the antimeridian polygon and rejects land endpoints', async () => {
  assert.equal(landAt(66.625, 22.125), true);
  assert.equal(landAt(20, 175), false);
  assert.equal(await findWaterRoute({ lat: 50, lon: 10 }, place('north-sea')), null);
  assert.equal(await findWaterRoute({ lat: 95, lon: 0 }, place('north-sea')), null);
});

test('global routes use the expected narrow passage and date-line connection', async () => {
  for (const [from, to, passage] of [
    ['new-york', 'los-angeles', 'Panama Canal'],
    ['mediterranean', 'dubai', 'Suez Canal'],
    ['north-sea', 'baltic', 'Øresund'],
  ]) {
    const route = await findWaterRoute(place(from), place(to));
    assert.ok(route, `${from} to ${to}`);
    assert.ok(route.passages.includes(passage), `${from} to ${to} should use ${passage}`);
    const measured = route.points.slice(1).reduce((sum, point, i) => sum + distanceKm(route.points[i], point), 0);
    assert.ok(Math.abs(route.distanceKm - measured) < 0.001);
  }
  const acrossDateLine = await findWaterRoute({ lat: 20, lon: 175 }, { lat: 20, lon: -175 });
  assert.ok(acrossDateLine && acrossDateLine.distanceKm < 1300);
  assert.ok(acrossDateLine.points.some((p, i, points) => i > 0 && Math.abs(p.lon - points[i - 1].lon) > 180));
});

test('long ocean voyage and cancellation', async () => {
  const route = await findWaterRoute(place('north-sea'), place('new-york'));
  assert.ok(route && route.distanceKm > 4500 && route.distanceKm < 8500);
  const abort = new AbortController(); abort.abort();
  await assert.rejects(findWaterRoute(place('north-sea'), place('new-york'), abort.signal), { name: 'AbortError' });
});
