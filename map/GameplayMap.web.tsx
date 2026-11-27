import { useEffect, useRef } from 'react';
import { PORTS, VESSEL_SPEED_KMH } from '../game/core/gameConstants';
import { useGameStore } from '../game/state/useGameStore';
import { WorldMapScene } from './WorldMapScene.web';

export function GameplayMap() {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<WorldMapScene | null>(null);
  const hasShip = useGameStore((state) => state.hasShip);
  const shipPort = useGameStore((state) => state.shipPort);
  const cargo = useGameStore((state) => state.activeCargo);
  const remaining = useGameStore((state) => state.voyageHoursRemaining);
  const routes = useGameStore((state) => state.routes);
  const route = cargo ? routes[`${cargo.origin}:${cargo.destination}`] ?? null : null;
  const port = PORTS.find((item) => item.id === shipPort)!;

  useEffect(() => {
    if (!host.current) return;
    const view = new WorldMapScene(host.current, false); scene.current = view;
    void view.initialize().catch((error: unknown) => console.error('Map initialization failed', error));
    return () => { view.destroy(); if (scene.current === view) scene.current = null; };
  }, []);
  useEffect(() => {
    const view = scene.current; if (!view) return;
    view.setRoute(route);
    if (!hasShip) view.setGameplayShip(null);
    else if (remaining !== null && cargo && route) view.setGameplayShip(null, 1 - remaining / (cargo.distanceKm / VESSEL_SPEED_KMH));
    else view.setGameplayShip(port);
  }, [hasShip, port, cargo, remaining, route]);

  return <div style={{ marginBottom: 24 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
      <strong style={{ color: '#142b35', fontSize: 19 }}>World map</strong>
      <button type="button" onClick={() => scene.current?.resetView()} style={{ border: 0, background: 'transparent', color: '#0b7776', cursor: 'pointer' }}>Reset view</button>
    </div>
    <div ref={host} aria-label="Map showing the ship and its current voyage" style={{ height: 350, width: '100%', borderRadius: 14, overflow: 'hidden', background: '#143e50', touchAction: 'none', cursor: 'grab' }} />
    <div style={{ color: '#63777c', fontSize: 11, marginTop: 5 }}>Drag to pan · scroll to zoom · advance time to move the ship</div>
  </div>;
}
