import { Application, Container, Graphics, Sprite, Texture } from 'pixi.js';
import { GRID_HEIGHT, GRID_WIDTH, cellPoint, distanceKm, isLand, type WaterRoute } from '../game/navigation/navigation';
import { MAP_CITIES, MAP_PLACES, type GeoPoint } from './mapConstants';
import { Text } from 'pixi.js';

const WORLD_W = GRID_WIDTH, WORLD_H = GRID_HEIGHT;
const project = (p: GeoPoint) => ({ x: (p.lon + 180) * 4, y: (90 - p.lat) * 4 });

export type GameplayVesselMarker = { point: GeoPoint; route: WaterRoute | null; progress?: number; color: number; label: string };

export class WorldMapScene {
  private app = new Application();
  private world = new Container();
  private overlay = new Graphics();
  private ship = new Graphics();
  private fleetRoutes = new Graphics();
  private fleetShips = new Container();
  private markers = new Graphics();
  private routeMarkers = new Graphics();
  private cityLabels: { id: string; point: { x: number; y: number }; label: Text }[] = [];
  private offerPortIds = new Set<string>();
  private previewPortIds = new Set<string>();
  private previewRoute: WaterRoute | null = null;
  private observer?: ResizeObserver;
  private route: WaterRoute | null = null;
  private gameplayFleet: GameplayVesselMarker[] = [];
  private manualShip = false;
  private elapsed = 0;
  private dragging: { x: number; y: number } | null = null;
  private disposed = false;
  private initialized = false;
  private zoom = 1;
  constructor(private host: HTMLElement, private showFixpoints = true) {}
  async initialize() {
    await this.app.init({ background: '#143e50', resizeTo: this.host, antialias: true, resolution: Math.min(window.devicePixelRatio || 1, 2), autoDensity: true });
    this.initialized = true;
    if (this.disposed) { this.app.destroy(true, { children: true }); return; }
    this.host.appendChild(this.app.canvas);
    const canvas = document.createElement('canvas'); canvas.width = WORLD_W; canvas.height = WORLD_H;
    const ctx = canvas.getContext('2d')!; const pixels = ctx.createImageData(WORLD_W, WORLD_H);
    for (let i = 0; i < WORLD_W * WORLD_H; i++) {
      const color = isLand(i) ? [177, 188, 152] : [30, 91, 109];
      pixels.data.set([...color, 255], i * 4);
    }
    ctx.putImageData(pixels, 0, 0);
    this.world.addChild(new Sprite(Texture.from(canvas)), this.markers, this.overlay, this.routeMarkers, this.ship, this.fleetRoutes, this.fleetShips);
    this.app.stage.addChild(this.world);
    for (const city of MAP_CITIES) {
      const label = new Text({ text: city.city, resolution: Math.min(window.devicePixelRatio || 1, 2), style: { fontFamily: 'sans-serif', fontSize: 13, fill: 0xffffff, stroke: { color: 0x143e50, width: 3 } } });
      this.cityLabels.push({ id: city.id, point: project(city), label });
      this.app.stage.addChild(label);
    }
    this.observer = new ResizeObserver(() => this.fit()); this.observer.observe(this.host);
    this.app.canvas.addEventListener('pointerdown', this.onDown);
    this.app.canvas.addEventListener('pointermove', this.onMove);
    this.app.canvas.addEventListener('pointerup', this.onUp);
    this.app.canvas.addEventListener('pointercancel', this.onUp);
    this.app.canvas.addEventListener('wheel', this.onWheel, { passive: false });
    this.app.ticker.add(this.tick);
    this.fit();
  }
  private fit() { const scale = Math.min(this.host.clientWidth / WORLD_W, this.host.clientHeight / WORLD_H); this.zoom = scale; this.world.scale.set(scale); this.world.position.set((this.host.clientWidth - WORLD_W * scale) / 2, (this.host.clientHeight - WORLD_H * scale) / 2); this.layoutLabels(); }
  private layoutLabels() {
    const width = this.host.clientWidth, height = this.host.clientHeight;
    const toScreen = (point: { x: number; y: number }) => ({ x: this.world.x + point.x * this.zoom, y: this.world.y + point.y * this.zoom });
    this.markers.clear();
    this.routeMarkers.clear();
    this.ship.scale.set(1 / this.zoom);
    this.renderGameplayFleet();
    if (!this.showFixpoints) {
      this.overlay.clear();
      if (this.previewRoute?.points.length) this.drawRoute(this.overlay, this.previewRoute, 0xffcf70, 3 / this.zoom);
    }
    const fixpoints = this.showFixpoints ? MAP_PLACES : [];
    for (const place of fixpoints) { const p = project(place); this.markers.circle(p.x, p.y, 3 / this.zoom).fill(0xeac878); }
    for (const city of MAP_CITIES) { const p = project(city); this.markers.circle(p.x, p.y, 2.5 / this.zoom).fill(0xffffff); }
    const markerBoxes = [...MAP_CITIES, ...fixpoints].map((place) => {
      const p = toScreen(project(place));
      const radius = 6;
      return { x: p.x - radius, y: p.y - radius, width: radius * 2, height: radius * 2 };
    });
    const occupied: { x: number; y: number; width: number; height: number }[] = [];
    if (this.route?.points.length) for (const point of [this.route.points[0], this.route.points[this.route.points.length - 1]]) {
      const projected = project(point), p = toScreen(projected), radius = 9;
      this.routeMarkers.circle(projected.x, projected.y, 6 / this.zoom).fill(0xfff4d5).circle(projected.x, projected.y, 3 / this.zoom).fill(0xe9893c);
      occupied.push({ x: p.x - radius, y: p.y - radius, width: radius * 2, height: radius * 2 });
    }
    const priority = (id: string) => this.previewPortIds.has(id) ? 2 : this.offerPortIds.has(id) ? 1 : 0;
    for (const { id, point, label } of [...this.cityLabels].sort((a, b) => priority(b.id) - priority(a.id))) {
      label.style.fill = this.previewPortIds.has(id) || this.offerPortIds.has(id) ? 0xffcf70 : 0xffffff;
      const p = toScreen(point), w = label.width, h = label.height;
      label.visible = false;
      if (p.x < 0 || p.y < 0 || p.x > width || p.y > height) continue;
      const gap = 8;
      const candidates = [
        { x: p.x + gap, y: p.y - h / 2 },
        { x: p.x - w / 2, y: p.y - gap - h },
        { x: p.x - w / 2, y: p.y + gap },
        { x: p.x - gap - w, y: p.y - h / 2 },
        { x: p.x + gap, y: p.y - gap - h },
        { x: p.x + gap, y: p.y + gap },
        { x: p.x - gap - w, y: p.y - gap - h },
        { x: p.x - gap - w, y: p.y + gap },
      ];
      for (const candidate of candidates) {
        const box = { ...candidate, width: w, height: h };
        if (box.x < 0 || box.y < 0 || box.x + w > width || box.y + h > height) continue;
        if (occupied.some((other) => box.x < other.x + other.width && box.x + w > other.x && box.y < other.y + other.height && box.y + h > other.y)) continue;
        if (!priority(id) && markerBoxes.some((other) => box.x < other.x + other.width && box.x + w > other.x && box.y < other.y + other.height && box.y + h > other.y)) continue;
        label.position.set(box.x, box.y); label.visible = true;
        occupied.push({ x: box.x - 3, y: box.y - 3, width: w + 6, height: h + 6 });
        break;
      }
    }
  }
  resetView() { if (this.initialized && !this.disposed) this.fit(); }
  private onDown = (e: PointerEvent) => { this.dragging = { x: e.clientX, y: e.clientY }; this.app.canvas.setPointerCapture(e.pointerId); };
  private onMove = (e: PointerEvent) => { if (!this.dragging) return; this.world.x += e.clientX - this.dragging.x; this.world.y += e.clientY - this.dragging.y; this.dragging = { x: e.clientX, y: e.clientY }; this.layoutLabels(); };
  private onUp = () => { this.dragging = null; };
  private onWheel = (e: WheelEvent) => { e.preventDefault(); const rect = this.app.canvas.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top; const base = Math.min(this.host.clientWidth / WORLD_W, this.host.clientHeight / WORLD_H); const next = Math.max(base, Math.min(base * 12, this.zoom * Math.exp(-e.deltaY * .001))); const ratio = next / this.zoom; this.world.position.set(x - (x - this.world.x) * ratio, y - (y - this.world.y) * ratio); this.zoom = next; this.world.scale.set(next); this.layoutLabels(); };
  setRoute(route: WaterRoute | null) {
    this.route = route; this.manualShip = false; this.elapsed = 0; this.overlay.clear(); this.ship.clear();
    if (!route || !route.points.length) { this.layoutLabels(); return; }
    let previous = project(route.points[0]); this.overlay.moveTo(previous.x, previous.y);
    for (const point of route.points.slice(1)) {
      const next = project(point);
      if (Math.abs(next.x - previous.x) > WORLD_W / 2) {
        const unwrapped = next.x + (next.x < previous.x ? WORLD_W : -WORLD_W);
        const boundary = unwrapped > previous.x ? WORLD_W : 0;
        const y = previous.y + (next.y - previous.y) * (boundary - previous.x) / (unwrapped - previous.x);
        this.overlay.lineTo(boundary, y).moveTo(boundary === 0 ? WORLD_W : 0, y);
      }
      this.overlay.lineTo(next.x, next.y); previous = next;
    }
    this.overlay.stroke({ color: 0xffcf70, width: 3 });
    this.ship.circle(0, 0, 5).fill(0xffffff).circle(0, 0, 2).fill(0x143e50);
    this.positionShip(0);
    this.layoutLabels();
  }
  setGameplayShip(point: GeoPoint | null, progress?: number) {
    this.manualShip = true;
    this.ship.clear();
    if (!point && progress === undefined) return;
    this.ship.circle(0, 0, 5).fill(0xffffff).circle(0, 0, 2).fill(0x143e50);
    if (progress !== undefined && this.route) this.positionShip(Math.max(0, Math.min(1, progress)));
    else if (point) { const p = project(point); this.ship.position.set(p.x, p.y); }
  }
  setOfferPreview(offerPortIds: string[], route: WaterRoute | null, previewPortIds: string[]) {
    this.offerPortIds = new Set(offerPortIds);
    this.previewPortIds = new Set(previewPortIds);
    this.previewRoute = route;
    if (this.initialized) this.layoutLabels();
  }
  setGameplayFleet(fleet: GameplayVesselMarker[]) {
    this.gameplayFleet = fleet;
    this.manualShip = true;
    this.layoutLabels();
  }
  private renderGameplayFleet() {
    this.fleetRoutes.clear();
    this.fleetShips.removeChildren().forEach((child) => child.destroy());
    this.gameplayFleet.forEach((vessel, index) => {
      if (vessel.route?.points.length) this.drawRoute(this.fleetRoutes, vessel.route, vessel.color, 1.5 / this.zoom);
      const position = vessel.route && vessel.progress !== undefined
        ? this.pointAlongRoute(vessel.route, vessel.progress)
        : vessel.point;
      const point = project(position);
      const samePort = this.gameplayFleet.filter((other) => other.point.lat === vessel.point.lat && other.point.lon === vessel.point.lon);
      if (samePort.length > 1) {
        const groupIndex = samePort.indexOf(vessel);
        const angle = (Math.PI * 2 * groupIndex) / samePort.length;
        point.x += Math.cos(angle) * 8 / this.zoom;
        point.y += Math.sin(angle) * 8 / this.zoom;
      }
      const marker = new Graphics().circle(0, 0, 5 / this.zoom).fill(vessel.color).stroke({ color: 0xffffff, width: 1.2 / this.zoom });
      marker.position.set(point.x, point.y);
      this.fleetShips.addChild(marker);
    });
  }
  private drawRoute(graphics: Graphics, route: WaterRoute, color: number, width: number) {
    let previous = project(route.points[0]);
    graphics.moveTo(previous.x, previous.y);
    for (const point of route.points.slice(1)) {
      const next = project(point);
      if (Math.abs(next.x - previous.x) > WORLD_W / 2) {
        const unwrapped = next.x + (next.x < previous.x ? WORLD_W : -WORLD_W);
        const boundary = unwrapped > previous.x ? WORLD_W : 0;
        const y = previous.y + (next.y - previous.y) * (boundary - previous.x) / (unwrapped - previous.x);
        graphics.lineTo(boundary, y).moveTo(boundary === 0 ? WORLD_W : 0, y);
      }
      graphics.lineTo(next.x, next.y);
      previous = next;
    }
    graphics.stroke({ color, width, alpha: 0.85 });
  }
  private pointAlongRoute(route: WaterRoute, fraction: number): GeoPoint {
    let remaining = route.distanceKm * Math.max(0, Math.min(1, fraction));
    for (let i = 1; i < route.points.length; i++) {
      const a = route.points[i - 1], b = route.points[i], length = distanceKm(a, b);
      if (remaining <= length || i === route.points.length - 1) {
        const t = length ? Math.min(1, remaining / length) : 0;
        let lonDiff = b.lon - a.lon;
        if (lonDiff > 180) lonDiff -= 360;
        if (lonDiff < -180) lonDiff += 360;
        const lon = ((a.lon + lonDiff * t + 540) % 360) - 180;
        return { lat: a.lat + (b.lat - a.lat) * t, lon };
      }
      remaining -= length;
    }
    return route.points[route.points.length - 1];
  }
  private positionShip(fraction: number) {
    if (!this.route) return; let remaining = this.route.distanceKm * fraction;
    for (let i = 1; i < this.route.points.length; i++) {
      const a = this.route.points[i - 1], b = this.route.points[i], length = distanceKm(a, b);
      if (remaining <= length || i === this.route.points.length - 1) {
        const t = length ? Math.min(1, remaining / length) : 0;
        let lonDiff = b.lon - a.lon; if (lonDiff > 180) lonDiff -= 360; if (lonDiff < -180) lonDiff += 360;
        const lon = ((a.lon + lonDiff * t + 540) % 360) - 180;
        const p = project({ lat: a.lat + (b.lat - a.lat) * t, lon }); this.ship.position.set(p.x, p.y); return;
      }
      remaining -= length;
    }
  }
  private tick = () => { if (!this.route || this.manualShip) return; this.elapsed += this.app.ticker.deltaMS; this.positionShip((this.elapsed % 15000) / 15000); };
  destroy() { this.disposed = true; this.observer?.disconnect(); if (!this.initialized) return; const canvas = this.app.canvas; canvas.removeEventListener('pointerdown', this.onDown); canvas.removeEventListener('pointermove', this.onMove); canvas.removeEventListener('pointerup', this.onUp); canvas.removeEventListener('pointercancel', this.onUp); canvas.removeEventListener('wheel', this.onWheel); this.app.destroy(true, { children: true, texture: true, textureSource: true }); }
}
