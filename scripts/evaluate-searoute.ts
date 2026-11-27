import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { MAX_PORT_WATER_DISTANCE_KM, MIN_CARGO_DISTANCE_KM, PORTS } from '../game/core/gameConstants';
import { distanceKm, findOceanConnectedCells, findPortWater, findWaterRoute, oceanWaterCellAt } from '../game/navigation/navigation';
import { PORT_WATER_OVERRIDES, type GeoPoint } from '../game/navigation/navigationConstants';

type RawNetwork = { nodes: [number, number][]; edges: [number, number, [number, number][], string | null][] };
type Edge = { to: number; weight: number; index: number; reverse: boolean };
type Entry = { id: number; distance: number };

class MinHeap {
  private values: Entry[] = [];
  push(value: Entry) {
    let i = this.values.length;
    this.values.push(value);
    while (i > 0) { const p = (i - 1) >> 1; if (this.values[p].distance <= value.distance) break; this.values[i] = this.values[p]; i = p; }
    this.values[i] = value;
  }
  pop(): Entry | undefined {
    const first = this.values[0], last = this.values.pop();
    if (!last || !this.values.length) return first;
    let i = 0;
    while (i * 2 + 1 < this.values.length) {
      let c = i * 2 + 1;
      if (c + 1 < this.values.length && this.values[c + 1].distance < this.values[c].distance) c++;
      if (this.values[c].distance >= last.distance) break;
      this.values[i] = this.values[c]; i = c;
    }
    this.values[i] = last;
    return first;
  }
}

function shortestPaths(start: number, adjacency: Edge[][]) {
  const costs = new Float64Array(adjacency.length); costs.fill(Infinity); costs[start] = 0;
  const previous = new Array<Edge | undefined>(adjacency.length);
  const heap = new MinHeap(); heap.push({ id: start, distance: 0 });
  for (let item = heap.pop(); item; item = heap.pop()) {
    if (item.distance !== costs[item.id]) continue;
    for (const edge of adjacency[item.id]) {
      const next = item.distance + edge.weight;
      if (next < costs[edge.to]) {
        costs[edge.to] = next;
        previous[edge.to] = { ...edge, to: item.id };
        heap.push({ id: edge.to, distance: next });
      }
    }
  }
  return { costs, previous };
}

async function main() {
  if (!process.argv[2]) throw new Error('Pass the extracted network JSON path.');
  const network = JSON.parse(await readFile(process.argv[2], 'utf8')) as RawNetwork;
  const points: GeoPoint[] = network.nodes.map(([lon, lat]) => ({ lat, lon }));
  const adjacency: Edge[][] = points.map(() => []);
  network.edges.forEach(([from, to, intermediate], index) => {
    const geometry = [points[from], ...intermediate.map(([lon, lat]) => ({ lat, lon })), points[to]];
    const weight = geometry.slice(1).reduce((sum, point, i) => sum + distanceKm(geometry[i], point), 0);
    adjacency[from].push({ to, weight, index, reverse: false });
    adjacency[to].push({ to: from, weight, index, reverse: true });
  });
  const connected = await findOceanConnectedCells();
  const portConnections = [];
  for (const port of PORTS) {
    const override = PORT_WATER_OVERRIDES[port.id];
    const water = override ? oceanWaterCellAt(override, connected) : findPortWater(port, connected, MAX_PORT_WATER_DISTANCE_KM);
    if (!water) throw new Error(`No water cell for ${port.city}`);
    let best = -1, bestDistance = Infinity;
    for (let i = 0; i < points.length; i++) {
      const distance = distanceKm(water, points[i]);
      if (distance < bestDistance && oceanWaterCellAt(points[i], connected)) { best = i; bestDistance = distance; }
    }
    if (best < 0) throw new Error(`No network node for ${port.city}`);
    const target = oceanWaterCellAt(points[best], connected)!;
    const connector = await findWaterRoute(water, target);
    if (!connector) throw new Error(`No grid connection for ${port.city}`);
    portConnections.push({ port: port.id, node: best, connector, nodeDistanceKm: bestDistance });
  }
  let missing = 0;
  const segments: { points: GeoPoint[]; passage: string | null }[] = [];
  const segmentIndexes = new Map<number, number>();
  const routes: Record<string, { distanceKm: number; segments: number[] }> = {};
  const segmentFor = (edge: Edge) => {
    let index = segmentIndexes.get(edge.index);
    if (index === undefined) {
      const [from, to, intermediate, passage] = network.edges[edge.index];
      index = segments.length;
      segments.push({ points: [points[from], ...intermediate.map(([lon, lat]) => ({ lon, lat })), points[to]], passage });
      segmentIndexes.set(edge.index, index);
    }
    return (index + 1) * (edge.reverse ? -1 : 1);
  };
  const started = performance.now();
  for (let i = 0; i < portConnections.length; i++) {
    const { costs, previous } = shortestPaths(portConnections[i].node, adjacency);
    for (let j = i + 1; j < portConnections.length; j++) {
      const from = portConnections[i], to = portConnections[j];
      if (distanceKm(PORTS[i], PORTS[j]) < MIN_CARGO_DISTANCE_KM) continue;
      if (!Number.isFinite(costs[to.node])) {
        console.log(`Unconnected: ${from.port} - ${to.port}`); missing++; continue;
      }
      const path: Edge[] = [];
      for (let node = to.node; node !== from.node;) {
        const edge = previous[node];
        if (!edge) throw new Error(`Broken path for ${from.port} - ${to.port}`);
        path.push(edge); node = edge.to;
      }
      path.reverse();
      const connectorDistance = (connection: typeof from) => connection.connector.distanceKm
        + distanceKm(connection.connector.points[connection.connector.points.length - 1], points[connection.node]);
      const routeDistance = costs[to.node] + connectorDistance(from) + connectorDistance(to);
      if (routeDistance < MIN_CARGO_DISTANCE_KM) throw new Error(`Route too short: ${from.port} - ${to.port}`);
      routes[`${from.port}:${to.port}`] = { distanceKm: routeDistance, segments: path.map(segmentFor) };
    }
  }
  console.log(JSON.stringify({ nodes: points.length, edges: network.edges.length, ports: portConnections.length, missing, searchMs: Math.round(performance.now() - started), connections: portConnections.map((p) => ({ port: p.port, nodeDistanceKm: Math.round(p.nodeDistanceKm), gridKm: Math.round(p.connector.distanceKm) })) }, null, 2));
  if (missing) process.exitCode = 1;
  if (!missing && process.argv[3]) {
    const hash = createHash('sha256').update(await readFile(process.argv[2])).digest('hex');
    const ports = Object.fromEntries(portConnections.map(({ port, node, connector }) => [port, { points: [...connector.points, points[node]], passages: connector.passages }]));
    const payload = JSON.stringify({ networkHash: hash, ports, segments, routes });
    await writeFile(process.argv[3], `${payload}\n`);
    console.log(`Wrote ${Object.keys(routes).length} routes using ${segments.length} shared segments; ${Buffer.byteLength(payload)} bytes.`);
  }
}

main().catch((error: unknown) => { console.error(error); process.exitCode = 1; });
