import { CARGO_TYPES, PORTS } from './gameConstants';

export type PortId = (typeof PORTS)[number]['id'];
export type CargoTypeId = (typeof CARGO_TYPES)[number]['id'];

export type CargoOffer = {
  id: string;
  origin: PortId;
  destination: PortId;
  cargoType: CargoTypeId;
  distanceNm: number;
  payout: number;
};

export type GameState = {
  cash: number;
  hasShip: boolean;
  shipPort: PortId;
  offers: CargoOffer[];
  activeCargo: CargoOffer | null;
  randomSeed: number;
  notice: string;
};
