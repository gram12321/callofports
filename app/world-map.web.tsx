import { useEffect, useRef, useState } from 'react';
import { Link } from 'expo-router';
import { MAP_PLACES } from '../map/mapConstants';
import { findWaterRoute, type WaterRoute } from '../game/navigation/navigation';
import { WorldMapScene } from '../map/WorldMapScene.web';
import { formatNumber } from '../shared/numberFormat';

export default function WorldMapScreen() {
  const host = useRef<HTMLDivElement>(null), scene = useRef<WorldMapScene | null>(null);
  const [origin, setOrigin] = useState('north-sea'), [destination, setDestination] = useState('new-york');
  const [route, setRoute] = useState<WaterRoute | null>(null), [status, setStatus] = useState('Preparing map…');
  useEffect(() => {
    if (!host.current) return;
    const view = new WorldMapScene(host.current); scene.current = view;
    view.initialize().catch(() => setStatus('The map could not be initialized in this browser.'));
    return () => { view.destroy(); if (scene.current === view) scene.current = null; };
  }, []);
  useEffect(() => {
    const controller = new AbortController(); setRoute(null); scene.current?.setRoute(null); setStatus('Calculating water route…');
    const start = MAP_PLACES.find((p) => p.id === origin)!, end = MAP_PLACES.find((p) => p.id === destination)!;
    findWaterRoute(start, end, controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      setRoute(result); scene.current?.setRoute(result); setStatus(result ? 'Route ready · visual voyage repeats every 15 seconds.' : 'No water route found for these fixpoints.');
    }).catch((error: unknown) => { if (!controller.signal.aborted) setStatus(error instanceof Error ? error.message : 'Could not calculate this route.'); });
    return () => controller.abort();
  }, [origin, destination]);
  // A route can finish before Pixi initializes; synchronize it after the scene is ready as well.
  useEffect(() => { scene.current?.setRoute(route); }, [route]);
  return <main style={{ minHeight: '100vh', background: '#eef3ef', color: '#18323a', fontFamily: 'system-ui, sans-serif', padding: '24px', boxSizing: 'border-box' }}>
    <div style={{ maxWidth: 1500, margin: '0 auto' }}>
      <header style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div><div style={{ color: '#42736f', fontSize: 11, fontWeight: 800, letterSpacing: 2 }}>CALL OF PORTS · MAP PROTOTYPE</div><h1 style={{ fontSize: 30, margin: '5px 0' }}>The world is open water.</h1><div style={{ color: '#5c7478' }}>Explore automatically calculated sea routes.</div></div>
        <Link href="/" style={{ color: '#116c6b', fontWeight: 700 }}>← Back to game</Link>
      </header>
      <section style={{ background: '#fff', padding: 16, borderRadius: 16, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'end', marginBottom: 14 }}>
        {[{ label: 'FROM', value: origin, change: setOrigin }, { label: 'TO', value: destination, change: setDestination }].map((field) => <label key={field.label} style={{ flex: '1 1 220px', color: '#668085', fontWeight: 800, fontSize: 11, letterSpacing: 1 }}>
          {field.label}<select aria-label={field.label === 'FROM' ? 'Origin' : 'Destination'} value={field.value} onChange={(event) => field.change(event.target.value)} style={{ display: 'block', width: '100%', marginTop: 6, padding: 12, border: '1px solid #cbdad6', borderRadius: 8, background: '#f8faf8', color: '#18323a', fontSize: 15 }}>{MAP_PLACES.map((place) => <option key={place.id} value={place.id}>{place.name}</option>)}</select>
        </label>)}
        <button type="button" onClick={() => { setOrigin(destination); setDestination(origin); }} style={{ padding: '12px 18px', border: '1px solid #cbdad6', background: '#fff', color: '#116c6b', borderRadius: 8, cursor: 'pointer', fontWeight: 700 }}>Swap</button>
        <button type="button" onClick={() => scene.current?.resetView()} style={{ padding: '12px 18px', border: '1px solid #cbdad6', background: '#fff', color: '#116c6b', borderRadius: 8, cursor: 'pointer', fontWeight: 700 }}>Reset view</button>
      </section>
      <div ref={host} aria-label="World map showing the selected water route" style={{ width: '100%', height: 'min(65vh, 720px)', minHeight: 360, background: '#143e50', overflow: 'hidden', borderRadius: 16, touchAction: 'none', cursor: 'grab' }} />
      <section aria-live="polite" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10, padding: '15px 4px', color: '#49686c', fontSize: 14 }}><span>{status} Drag to pan · scroll to zoom.</span><strong>{route ? `${formatNumber(Math.round(route.distanceKm), { fractionDigits: 0 })} km${route.passages.length ? ` · ${route.passages.join(', ')}` : ''}` : ''}</strong></section>
      <p style={{ color: '#6a8081', fontSize: 12, lineHeight: 1.5 }}>White markers show the existing cities; gold markers are offshore fixpoints, not terminal positions. Land and water use a simplified Natural Earth grid; canal passages are manually represented. Routes are for gameplay, not navigation. Voyage animation is visual only and does not affect the delivery game.</p>
    </div>
  </main>;
}
