// Existing saves contain a formatted string; operations produce transient notice data.
export type GameNotice = string
  | { kind: 'that-vessel-is-no-longer-available' }
  | { kind: 'choose-a-vessel-that-is-in-port' }
  | { kind: 'that-cargo-is-no-longer-available-at-this-vessel-s-port' }
  | { kind: 'choose-an-amount-that-fits-in-the-vessel-and-the-available-offer' }
  | { kind: 'this-cargo-can-only-be-delivered-at-its-destination-port' }
  | { kind: 'this-cargo-has-not-expired-yet' }
  | { kind: 'expired-cargo-delivered-for-eur-0' }
  | { kind: 'cargo-can-only-be-dumped-while-the-vessel-is-in-port' }
  | { kind: 'cargo-can-only-be-dumped-after-its-delivery-value-reaches-zero' }
  | { kind: 'your-company-is-ready-to-set-sail' }
  | { kind: 'choose-your-home-port-then-buy-your-first-vessel' }
  | { kind: 'choose-a-home-port-before-buying-a-vessel' }
  | { kind: 'refuelling-is-only-available-in-port' }
  | { kind: 'maintenance-is-only-available-in-port' }
  | { kind: 'vessel-already-maintained'; vesselName: string }
  | { kind: 'maintenance-unaffordable'; cost: number }
  | { kind: 'maintenance-partial'; vesselName: string; condition: number; target: number; cost: number }
  | { kind: 'maintenance-complete'; vesselName: string; condition: number; cost: number }
  | { kind: 'vessel-condition-warning'; vesselName: string; condition: number; level: 'warning' | 'critical' }
  | { kind: 'simulation-events'; warnings: { vesselName: string; condition: number; level: 'warning' | 'critical' }[]; notice: GameNotice }
  | { kind: 'choose-a-destination-while-in-port' }
  | { kind: 'choose-a-different-port-with-an-available-route' }
  | { kind: 'choose-a-destination-before-departure' }
  | { kind: 'this-vessel-is-already-underway' }
  | { kind: 'no-route-is-available-to-this-destination' }
  | { kind: 'cargo-delivered'; deliveredCount: number; earnedTotal: number; expiredCount: number }
  | { kind: 'expired-cargo-arrived' }
  | { kind: 'vessel-arrived' }
  | { kind: 'cargo-loaded'; vesselName: string; amountTons: number; city: string | undefined }
  | { kind: 'cargo-dumped'; city: string | undefined; penalty: number }
  | { kind: 'cash-added'; amount: number }
  | { kind: 'home-port-set'; city: string | undefined }
  | { kind: 'mayday-sent'; count: number }
  | { kind: 'underway'; hours: number }
  | { kind: 'time-advanced'; hours: number }
  | { kind: 'vessel-too-expensive'; vesselName: string }
  | { kind: 'vessel-purchased'; vesselName: string; city: string | undefined }
  | { kind: 'fuel-already-present'; vesselName: string }
  | { kind: 'refuel-too-expensive'; cost: number }
  | { kind: 'refuelled'; vesselName: string; litresAdded: number; cost: number }
  | { kind: 'destination-set'; city: string | undefined }
  | { kind: 'fuel-range-exceeded' }
  | { kind: 'insufficient-voyage-fuel' }
  | { kind: 'voyage-started'; vesselName: string; hours: number };
