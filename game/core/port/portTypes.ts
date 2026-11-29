import type { PORTS } from './portConstants';
import type { CargoTypeId } from '../cargo/cargoTypes';

export type PortDefinition = { id: string; city: string; terminal: string; country: string; size: number; incomingRatio: number; lat: number; lon: number; initialGoodsRatios: Record<CargoTypeId, number> };
export type PortId = (typeof PORTS)[number]['id'];
export type PortEconomy = { size: number; incomingRatio: number; goodsRatios: Record<CargoTypeId, number> };
