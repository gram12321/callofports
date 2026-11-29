import type { GameNotice } from '../core/noticeTypes';
import type { GameState } from '../core/gameTypes';
import { formatEuro, formatNumber } from '../../shared/numberFormat';
import { formatDurationHours } from '../../shared/durationFormat';

export function formatGameNotice(notice: GameNotice): string {
  if (typeof notice === 'string') return notice;
  switch (notice.kind) {
    case 'that-vessel-is-no-longer-available': return 'That vessel is no longer available.';
    case 'choose-a-vessel-that-is-in-port': return 'Choose a vessel that is in port.';
    case 'that-cargo-is-no-longer-available-at-this-vessel-s-port': return 'That cargo is no longer available at this vessel’s port.';
    case 'choose-an-amount-that-fits-in-the-vessel-and-the-available-offer': return 'Choose an amount that fits in the vessel and the available offer.';
    case 'this-cargo-can-only-be-delivered-at-its-destination-port': return 'This cargo can only be delivered at its destination port.';
    case 'this-cargo-has-not-expired-yet': return 'This cargo has not expired yet.';
    case 'expired-cargo-delivered-for-eur-0': return 'Expired cargo delivered for EUR 0.';
    case 'cargo-can-only-be-dumped-while-the-vessel-is-in-port': return 'Cargo can only be dumped while the vessel is in port.';
    case 'cargo-can-only-be-dumped-after-its-delivery-value-reaches-zero': return 'Cargo can only be dumped after its delivery value reaches zero.';
    case 'your-company-is-ready-to-set-sail': return 'Your company is ready to set sail.';
    case 'choose-your-home-port-then-buy-your-first-vessel': return 'Choose your home port, then buy your first vessel.';
    case 'choose-a-home-port-before-buying-a-vessel': return 'Choose a home port before buying a vessel.';
    case 'refuelling-is-only-available-in-port': return 'Refuelling is only available in port.';
    case 'choose-a-destination-while-in-port': return 'Choose a destination while in port.';
    case 'choose-a-different-port-with-an-available-route': return 'Choose a different port with an available route.';
    case 'choose-a-destination-before-departure': return 'Choose a destination before departure.';
    case 'this-vessel-is-already-underway': return 'This vessel is already underway.';
    case 'no-route-is-available-to-this-destination': return 'No route is available to this destination.';
    case 'cargo-delivered': return `Delivered ${notice.deliveredCount} cargo order(s). Earned ${formatEuro(notice.earnedTotal)}.${notice.expiredCount ? ' Expired cargo remains aboard.' : ''}`;
    case 'expired-cargo-arrived': return 'Expired cargo arrived with zero delivery value. Deliver it for EUR 0 or dump it in port for a 10% penalty.';
    case 'vessel-arrived': return 'A vessel arrived in port.';
    case 'cargo-loaded': return `${notice.vesselName} loaded with ${notice.amountTons} t. Sail to ${notice.city}.`;
    case 'cargo-dumped': return `Expired cargo dumped in ${notice.city}. Disposal penalty: ${formatEuro(notice.penalty)}.`;
    case 'cash-added': return `${formatEuro(notice.amount)} added to your balance.`;
    case 'home-port-set': return `Home port set to ${notice.city}. Future vessels will be stationed there.`;
    case 'mayday-sent': return `${notice.count > 1 ? 'Vessels sent mayday' : 'A vessel sent mayday'}. Recovery is underway.`;
    case 'underway': return `Underway. ${formatDurationHours(notice.hours)} until the next arrival.`;
    case 'time-advanced': return `Time advanced by ${formatDurationHours(notice.hours)}.`;
    case 'vessel-too-expensive': return `Not enough cash to buy the ${notice.vesselName}.`;
    case 'vessel-purchased': return `${notice.vesselName} purchased and stationed in ${notice.city}.`;
    case 'fuel-already-present': return `${notice.vesselName} already has at least that much fuel.`;
    case 'refuel-too-expensive': return `Not enough cash to refuel. This purchase costs ${formatEuro(notice.cost)}.`;
    case 'refuelled': return `${notice.vesselName} refuelled with ${formatNumber(notice.litresAdded)} L for ${formatEuro(notice.cost)}.`;
    case 'destination-set': return `Destination set to ${notice.city}.`;
    case 'fuel-range-exceeded': return 'This route exceeds the vessel fuel range.';
    case 'insufficient-voyage-fuel': return 'Not enough fuel for this voyage. Refuel in port.';
    case 'voyage-started': return `${notice.vesselName} departed. Estimated travel time: ${formatDurationHours(notice.hours)}.`;
  }
}

export function presentGameState(state: GameState): GameState & { notice: string } {
  return typeof state.notice === 'string' ? state as GameState & { notice: string } : { ...state, notice: formatGameNotice(state.notice) };
}
