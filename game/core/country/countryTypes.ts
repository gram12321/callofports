import type { CargoTypeId } from '../cargo/cargoTypes';

export type CountryDefinition = { netExporter: boolean; wealth: number; goodsRatios: Record<CargoTypeId, number> };
export type CountryEconomy = { wealth: number; netExporter: boolean; goodsRatios: Record<CargoTypeId, number> };
