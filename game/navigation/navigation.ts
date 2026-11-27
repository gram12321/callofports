import { LAND_MASK_BASE64 } from './landMask';
import { PASSAGES, type GeoPoint } from './navigationConstants';

export const GRID_WIDTH = 1440;
export const GRID_HEIGHT = 720;
const SCALE = 4;
const EARTH_RADIUS_KM = 6371.0088;
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const land = new Uint8Array(Math.floor(LAND_MASK_BASE64.length * 3 / 4));
let bits = 0, bitCount = 0, byte = 0;
for (const char of LAND_MASK_BASE64) {
  if (char === '=') break;
  bits = (bits << 6) | alphabet.indexOf(char); bitCount += 6;
  if (bitCount >= 8) { bitCount -= 8; land[byte++] = (bits >> bitCount) & 255; }
}
export const isLand = (index: number) => (land[index >> 3] & (1 << (index & 7))) !== 0;
const wrap = (x: number) => ((x % GRID_WIDTH) + GRID_WIDTH) % GRID_WIDTH;
export const cellPoint = (id: number): GeoPoint => ({ lat: 90 - (Math.floor(id / GRID_WIDTH) + 0.5) / SCALE, lon: (id % GRID_WIDTH + 0.5) / SCALE - 180 });
const toCell = (p: GeoPoint) => Math.max(0, Math.min(GRID_HEIGHT - 1, Math.floor((90 - p.lat) * SCALE))) * GRID_WIDTH + wrap(Math.floor((p.lon + 180) * SCALE));
export function distanceKm(a: GeoPoint, b: GeoPoint): number {
  const rad = Math.PI / 180, dlat = (b.lat - a.lat) * rad, dlon = (b.lon - a.lon) * rad;
  const h = Math.sin(dlat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dlon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(Math.min(1, h)));
}
function nearestWater(point: GeoPoint, radius = 2): number | null {
  const base = toCell(point), bx = base % GRID_WIDTH, by = Math.floor(base / GRID_WIDTH);
  let best: number | null = null, bestDistance = Infinity;
  for (let dy = -radius; dy <= radius; dy++) for (let dx = -radius; dx <= radius; dx++) {
    const y = by + dy; if (y < 0 || y >= GRID_HEIGHT) continue;
    const id = y * GRID_WIDTH + wrap(bx + dx);
    if (!isLand(id)) { const d = distanceKm(point, cellPoint(id)); if (d < bestDistance) { best = id; bestDistance = d; } }
  }
  return best;
}
type Edge = { to: number; points: GeoPoint[]; distance: number; name: string };
const passageEdges = new Map<number, Edge[]>();
for (const passage of PASSAGES) {
  const first = nearestWater(passage.points[0]), last = nearestWater(passage.points[passage.points.length - 1]);
  if (first === null || last === null || first === last) continue;
  const points = [cellPoint(first), ...passage.points, cellPoint(last)];
  const distance = points.slice(1).reduce((sum, point, i) => sum + distanceKm(points[i], point), 0);
  for (const [from, to, path] of [[first, last, points], [last, first, [...points].reverse()]] as const) {
    const edges = passageEdges.get(from) ?? []; edges.push({ to, points: path, distance, name: passage.name }); passageEdges.set(from, edges);
  }
}
class Heap {
  private items: { id: number; score: number }[] = [];
  push(id: number, score: number) { const a = this.items; let i = a.length; a.push({ id, score }); while (i > 0) { const p = (i - 1) >> 1; if (a[p].score <= score) break; a[i] = a[p]; i = p; } a[i] = { id, score }; }
  pop() { const a = this.items; if (!a.length) return undefined; const first = a[0], last = a.pop()!; if (a.length) { let i = 0; while (i * 2 + 1 < a.length) { let c = i * 2 + 1; if (c + 1 < a.length && a[c + 1].score < a[c].score) c++; if (a[c].score >= last.score) break; a[i] = a[c]; i = c; } a[i] = last; } return first; }
}
export type WaterRoute = { points: GeoPoint[]; distanceKm: number; passages: string[] };

// Mark the connected navigable ocean, including explicitly modelled passages.
// This avoids snapping ports into isolated inland lakes or pockets of water.
export async function findOceanConnectedCells(onProgress?: (visited: number, total: number) => void): Promise<Uint8Array> {
  const count = GRID_WIDTH * GRID_HEIGHT, connected = new Uint8Array(count), queue = new Int32Array(count);
  const seed = toCell({ lat: 30, lon: -40 });
  if (isLand(seed)) throw new Error('The ocean seed is not navigable.');
  let head = 0, tail = 0; queue[tail++] = seed; connected[seed] = 1;
  const add = (id: number) => { if (!connected[id] && !isLand(id)) { connected[id] = 1; queue[tail++] = id; } };
  while (head < tail) {
    const id = queue[head++], x = id % GRID_WIDTH, y = Math.floor(id / GRID_WIDTH);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const ny = y + dy; if (ny < 0 || ny >= GRID_HEIGHT) continue;
      if (dx && dy && (isLand(y * GRID_WIDTH + wrap(x + dx)) || isLand(ny * GRID_WIDTH + x))) continue;
      add(ny * GRID_WIDTH + wrap(x + dx));
    }
    for (const edge of passageEdges.get(id) ?? []) add(edge.to);
    if (head % 12000 === 0) {
      onProgress?.(head, count);
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    }
  }
  onProgress?.(head, count);
  return connected;
}

export function findPortWater(point: GeoPoint, connected: Uint8Array, maxDistanceKm: number): GeoPoint | null {
  // Longitude cells become narrower toward the poles; search each row using its local width.
  const base = toCell(point), bx = base % GRID_WIDTH, by = Math.floor(base / GRID_WIDTH);
  const rows = Math.ceil(maxDistanceKm / 27.7) + 1;
  let best: GeoPoint | null = null, bestDistance = maxDistanceKm;
  for (let dy = -rows; dy <= rows; dy++) {
    const y = by + dy; if (y < 0 || y >= GRID_HEIGHT) continue;
    const latitude = 90 - (y + 0.5) / SCALE;
    const columns = Math.min(GRID_WIDTH / 2, Math.ceil(maxDistanceKm / Math.max(0.01, 27.7 * Math.cos(latitude * Math.PI / 180))) + 1);
    for (let dx = -columns; dx <= columns; dx++) {
      const id = y * GRID_WIDTH + wrap(bx + dx); if (!connected[id]) continue;
      const candidate = cellPoint(id), d = distanceKm(point, candidate);
      if (d < bestDistance) { bestDistance = d; best = candidate; }
    }
  }
  return best;
}

export function oceanWaterCellAt(point: GeoPoint, connected: Uint8Array): GeoPoint | null {
  if (!Number.isFinite(point.lat) || !Number.isFinite(point.lon) || Math.abs(point.lat) > 90 || Math.abs(point.lon) > 180) return null;
  const id = toCell(point);
  return connected[id] ? cellPoint(id) : null;
}
// Yield periodically so global searches do not monopolize the browser UI thread.
export async function findWaterRoute(start: GeoPoint, end: GeoPoint, signal?: AbortSignal, onProgress?: (expandedCells: number) => void): Promise<WaterRoute | null> {
  if (![start.lat, start.lon, end.lat, end.lon].every(Number.isFinite) || Math.abs(start.lat) > 90 || Math.abs(end.lat) > 90 || Math.abs(start.lon) > 180 || Math.abs(end.lon) > 180) return null;
  const from = toCell(start), to = toCell(end);
  // Never silently snap a newly added point across a coastline.
  if (isLand(from) || isLand(to)) return null;
  const count = GRID_WIDTH * GRID_HEIGHT, costs = new Float64Array(count); costs.fill(Infinity);
  const previous = new Int32Array(count); previous.fill(-1);
  const closed = new Uint8Array(count), heap = new Heap();
  costs[from] = 0; heap.push(from, distanceKm(cellPoint(from), cellPoint(to)));
  let iterations = 0;
  while (true) {
    if (signal?.aborted) throw new DOMException('Route cancelled', 'AbortError');
    const item = heap.pop(); if (!item) return null;
    const id = item.id; if (closed[id]) continue;
    if (id === to) break;
    closed[id] = 1;
    const x = id % GRID_WIDTH, y = Math.floor(id / GRID_WIDTH), here = cellPoint(id);
    const visit = (next: number, cost: number) => { const tentative = costs[id] + cost; if (!closed[next] && tentative < costs[next]) { costs[next] = tentative; previous[next] = id; heap.push(next, tentative + distanceKm(cellPoint(next), cellPoint(to))); } };
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue; const ny = y + dy; if (ny < 0 || ny >= GRID_HEIGHT) continue;
      const next = ny * GRID_WIDTH + wrap(x + dx); if (isLand(next)) continue;
      if (dx && dy && (isLand(y * GRID_WIDTH + wrap(x + dx)) || isLand(ny * GRID_WIDTH + x))) continue;
      visit(next, distanceKm(here, cellPoint(next)));
    }
    for (const edge of passageEdges.get(id) ?? []) visit(edge.to, edge.distance);
    if (++iterations % 4000 === 0) {
      onProgress?.(iterations);
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    }
  }
  const ids: number[] = []; for (let id = to; id !== -1; id = previous[id]) ids.push(id); ids.reverse();
  const points = [cellPoint(ids[0])], passages: string[] = [];
  for (let i = 1; i < ids.length; i++) {
    const edge = passageEdges.get(ids[i - 1])?.find((candidate) => candidate.to === ids[i]);
    if (edge) { points.push(...edge.points.slice(1)); passages.push(edge.name); } else points.push(cellPoint(ids[i]));
  }
  return { points, distanceKm: costs[to], passages };
}
