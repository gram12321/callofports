import { useEffect, useRef } from 'react';
import { PORTS, VESSEL_TYPES } from '../game/core/gameConstants';
import type { CargoOffer } from '../game/core/gameTypes';
import { useGameStore } from '../game/state/useGameStore';
import { formatDurationHours } from '../shared/durationFormat';
import { WorldMapScene, type GameplayVesselMarker } from './WorldMapScene.web';

export function GameplayMap({ offers, selectedOffer }: { offers: CargoOffer[]; selectedOffer: CargoOffer | null }) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<WorldMapScene | null>(null);
  const vessels = useGameStore((state) => state.vessels);
  const routes = useGameStore((state) => state.routes);
  const idleVessels = vessels.filter((vessel) => !vessel.activeCargo && vessel.voyageHoursRemaining === null);
  const fleet: GameplayVesselMarker[] = vessels.map((vessel, index) => {
    const type = VESSEL_TYPES.find((item) => item.id === vessel.typeId)!;
    const cargo = vessel.activeCargo;
    const route = cargo && vessel.voyageHoursRemaining !== null ? routes[`${cargo.origin}:${cargo.destination}`] ?? null : null;
    const totalHours = cargo ? cargo.distanceKm / type.speedKmh : null;
    const progress = vessel.voyageHoursRemaining !== null && totalHours
      ? Math.max(0, Math.min(1, 1 - vessel.voyageHoursRemaining / totalHours))
      : undefined;
    const number = vessels.slice(0, index + 1).filter((candidate) => candidate.typeId === vessel.typeId).length;
    return {
      point: PORTS.find((port) => port.id === vessel.portId)!,
      route,
      progress,
      color: type.color,
      label: `${type.name} #${number}`,
    };
  });

  useEffect(() => {
    if (!host.current) return;
    const view = new WorldMapScene(host.current, false); scene.current = view;
    void view.initialize().catch((error: unknown) => console.error('Map initialization failed', error));
    return () => { view.destroy(); if (scene.current === view) scene.current = null; };
  }, []);
  useEffect(() => { scene.current?.setGameplayFleet(fleet); }, [vessels, routes]);
  useEffect(() => {
    scene.current?.setOfferPreview(offers.map((offer) => offer.destination), selectedOffer ? routes[`${selectedOffer.origin}:${selectedOffer.destination}`] ?? null : null, selectedOffer ? [selectedOffer.origin, selectedOffer.destination] : []);
  }, [offers, selectedOffer, routes]);

  return <div style={{ marginBottom: 24 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
      <strong style={{ color: '#142b35', fontSize: 19 }}>World map</strong>
      <button type="button" onClick={() => scene.current?.resetView()} style={{ border: 0, background: 'transparent', color: '#0b7776', cursor: 'pointer' }}>Reset view</button>
    </div>
    <div ref={host} aria-label={`Map showing ${vessels.length} vessels and their voyages`} style={{ height: 350, width: '100%', borderRadius: 14, overflow: 'hidden', background: '#143e50', touchAction: 'none', cursor: 'grab' }} />
    {vessels.length === 0
      ? <div style={{ color: '#63777c', fontSize: 11, marginTop: 5 }}>Choose a home port and buy a vessel to show it on the map.</div>
      : <div aria-label="Fleet map legend" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
        {vessels.map((vessel, index) => {
          const type = VESSEL_TYPES.find((item) => item.id === vessel.typeId)!;
          const number = vessels.slice(0, index + 1).filter((candidate) => candidate.typeId === vessel.typeId).length;
          const destination = vessel.activeCargo ? PORTS.find((port) => port.id === vessel.activeCargo?.destination)?.city : undefined;
          const location = vessel.voyageHoursRemaining !== null ? `underway to ${destination}` : `in ${PORTS.find((port) => port.id === vessel.portId)?.city}`;
          const arrival = vessel.voyageHoursRemaining !== null ? ` · ${formatDurationHours(vessel.voyageHoursRemaining)} left` : '';
          return <span key={vessel.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, borderRadius: 12, background: '#fff', color: '#35575a', padding: '5px 8px', fontSize: 10 }}>
            <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: '50%', background: `#${type.color.toString(16).padStart(6, '0')}` }} />{type.name} #{number} · {location}{arrival}
          </span>;
        })}
      </div>}
    <div style={{ color: '#63777c', fontSize: 11, marginTop: 5 }}>Gold labels: destinations on the cargo board{selectedOffer ? ` - Preview: ${PORTS.find((port) => port.id === selectedOffer.origin)?.city} to ${PORTS.find((port) => port.id === selectedOffer.destination)?.city}` : ''}</div>
    <div style={{ color: '#63777c', fontSize: 11, marginTop: 5 }}>Drag to pan · scroll to zoom · advance time to move vessels</div>
  </div>;
}
