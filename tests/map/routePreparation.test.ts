import assert from 'node:assert/strict';
import test from 'node:test';
import { bundledPortRoutes } from '../../game/navigation/bundledPortRoutes';
import { distanceKm } from '../../game/navigation/navigation';
import { isCompletePortRouteCatalog } from '../../game/navigation/portRoutes';

test('bundled network routes cover the current ports in both directions', () => {
  assert.equal(isCompletePortRouteCatalog(bundledPortRoutes), true);
  for (const [key, route] of Object.entries(bundledPortRoutes)) {
    const measured = route.points.slice(1).reduce((sum, point, index) => sum + distanceKm(route.points[index], point), 0);
    assert.ok(Math.abs(measured - route.distanceKm) < 0.001, `${key}: geometry and distance differ`);
    const [from, to] = key.split(':');
    const reverse = bundledPortRoutes[`${to}:${from}`];
    assert.deepEqual(route.points, [...reverse.points].reverse());
  }
});

test('network includes important canals and Black Sea connections', () => {
  assert.ok(bundledPortRoutes['rotterdam:singapore'].passages.includes('Suez Canal'));
  assert.ok(bundledPortRoutes['new-york:los-angeles'].passages.includes('Panama Canal'));
  assert.ok(bundledPortRoutes['istanbul:batumi'].distanceKm > 500);
  assert.ok(bundledPortRoutes['istanbul:batumi'].passages.includes('Bosporus'));
  assert.ok(bundledPortRoutes['rotterdam:novorossiysk'].passages.includes('Dardanelles'));
  assert.ok(bundledPortRoutes['istanbul:novorossiysk'].distanceKm > 500);
  assert.ok(bundledPortRoutes['novorossiysk:batumi'].distanceKm < 1000);
});
