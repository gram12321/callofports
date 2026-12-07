import { MAYDAY_RECOVERY_COST_PER_KM, MAYDAY_RECOVERY_SPEED_KMH, PORTS, VESSEL_TYPES } from '../gameConstants';
import { calculateVoyageDurationHours } from '../voyage/voyageCalculations';
import type { GameState } from '../gameTypes';

function geoDistanceKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const radians = Math.PI / 180;
  const latDelta = (b.lat - a.lat) * radians;
  const lonDelta = (b.lon - a.lon) * radians;
  const haversine = Math.sin(latDelta / 2) ** 2 + Math.cos(a.lat * radians) * Math.cos(b.lat * radians) * Math.sin(lonDelta / 2) ** 2;
  return 12742.0176 * Math.asin(Math.sqrt(Math.min(1, haversine)));
}

function positionAlongRoute(points: { lat: number; lon: number }[], distanceIntoRouteKm: number, routeDistanceKm: number) {
  const segmentLengths = points.slice(1).map((point, index) => geoDistanceKm(points[index], point));
  const shapeDistance = segmentLengths.reduce((sum, distance) => sum + distance, 0);
  let distanceLeft = shapeDistance * Math.max(0, Math.min(1, distanceIntoRouteKm / routeDistanceKm));
  for (let index = 0; index < segmentLengths.length; index++) {
    const segmentLength = segmentLengths[index];
    if (distanceLeft <= segmentLength || index === segmentLengths.length - 1) {
      const ratio = segmentLength > 0 ? Math.min(1, distanceLeft / segmentLength) : 0;
      const start = points[index];
      const end = points[index + 1];
      const longitudeDelta = ((end.lon - start.lon + 540) % 360) - 180;
      const longitude = ((start.lon + longitudeDelta * ratio + 540) % 360) - 180;
      return { lat: start.lat + (end.lat - start.lat) * ratio, lon: longitude };
    }
    distanceLeft -= segmentLength;
  }
  return points[0] ?? { lat: 0, lon: 0 };
}

function nearestPort(position: { lat: number; lon: number }) {
  return PORTS.map((port) => ({ port, distanceKm: geoDistanceKm(position, port) }))
    .reduce((nearest, candidate) => candidate.distanceKm < nearest.distanceKm ? candidate : nearest);
}

export function acknowledgeMayday(state: GameState, eventId: string): GameState {
  return { ...state, pendingMaydayEvents: state.pendingMaydayEvents.filter((event) => event.id !== eventId) };
}

export function initiateMaydayRecoveries(state: GameState) {
  let updatedState = state;
  const elapsedGameHours = state.elapsedGameHours;
  const maydayShips = updatedState.vessels.filter((vessel) => !vessel.maydayDiversion && vessel.destination && vessel.voyageDistanceRemainingKm !== null && vessel.voyageDistanceRemainingKm > 0.000001 && vessel.fuelLiters <= 0.000001);
  if (maydayShips.length) {
    const events = [...updatedState.pendingMaydayEvents];
    let cash = updatedState.cash;
    const transactions = [...updatedState.financeTransactions];
    const vessels = updatedState.vessels.map((vessel) => {
      if (!maydayShips.some((candidate) => candidate.id === vessel.id) || !vessel.destination) return vessel;
      const route = updatedState.routes[`${vessel.portId}:${vessel.destination}`];
      const distanceTravelledKm = route.distanceKm - vessel.voyageDistanceRemainingKm!;
      const position = positionAlongRoute(route.points, distanceTravelledKm, route.distanceKm);
      const nearest = nearestPort(position);
      const cost = Math.round(nearest.distanceKm * MAYDAY_RECOVERY_COST_PER_KM);
      const eventId = `mayday-${transactions.length + 1}`;
      const type = VESSEL_TYPES.find((candidate) => candidate.id === vessel.typeId)!;
      events.push({ id: eventId, vesselId: vessel.id, vesselName: type.name, portId: nearest.port.id, distanceKm: nearest.distanceKm, cost, elapsedGameHours });
      cash -= cost;
      transactions.push({ id: `finance-${transactions.length + 1}`, elapsedGameHours, description: `Mayday recovery to ${nearest.port.city}`, amount: -cost, category: 'expense', cashAfter: cash });
      return {
        ...vessel,
        maydayDiversion: { portId: nearest.port.id, startPoint: position, distanceKm: nearest.distanceKm },
        voyageDistanceRemainingKm: nearest.distanceKm,
        voyageHoursRemaining: calculateVoyageDurationHours(nearest.distanceKm, MAYDAY_RECOVERY_SPEED_KMH),
      };
    });
    updatedState = { ...updatedState, cash, financeTransactions: transactions, pendingMaydayEvents: events, vessels };
  }

  return { state: updatedState, count: maydayShips.length };
}
