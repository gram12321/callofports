import type { CARGO_TYPES } from './cargoConstants';
import type { PortId } from '../port/portTypes';

export type CargoTypeDefinition = { id: string; name: string; valueModifier: number; decayDays: number };
export type CargoTypeId = (typeof CARGO_TYPES)[number]['id'];

export type CargoOffer = {
  id: string;
  origin: PortId;
  destination: PortId;
  cargoType: CargoTypeId;
  amountTons: number;
  distanceKm: number;
  createdAtHours: number;
  deadlineAtHours: number;
  decayPeriodHours: number;
  basePayout: number;
  payout: number;
};
