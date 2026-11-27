import assert from 'node:assert/strict';
import test from 'node:test';
import { bundledPortRoutes } from '../game/navigation/bundledPortRoutes';
import { isCompletePortRouteCatalog, preparePortRoutes } from '../game/navigation/portRoutes';

test('route preparation reports monotonic progress and produces a reusable catalog', async () => {
  const updates: number[] = [];
  const { routes, unavailable } = await preparePortRoutes((progress) => updates.push(progress.percentage));

  assert.deepEqual(unavailable, []);
  assert.deepEqual(bundledPortRoutes, routes);
  assert.equal(isCompletePortRouteCatalog(routes), true);
  assert.equal(isCompletePortRouteCatalog({}), false);
  assert.ok(updates.some((percentage) => percentage > 0 && percentage < 20));
  assert.equal(updates.at(-1), 100);
  assert.ok(updates.every((percentage, index) => index === 0 || percentage >= updates[index - 1]));
});
