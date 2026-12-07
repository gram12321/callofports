import {
  FUEL_BASE_PRICE_PER_LITER,
  FUEL_PORT_PRICE_VARIATION,
  FUEL_PRICE_WEALTH_OFFSET,
  NET_EXPORTER_DISCOUNT_VARIATION,
  NET_EXPORTER_FUEL_DISCOUNT,
} from '../gameConstants';
import type { PortId } from '../gameTypes';

type FuelMarket = { wealth: number; netExporter: boolean };

function portFactor(portId: PortId, salt: number): number {
  let hash = 2166136261 ^ salt;
  for (const character of portId) hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);
  return (hash >>> 0) / 0xffff_ffff;
}

export function calculateFuelPricePerLiter(portId: PortId, nation: FuelMarket): number {
  const localFactor = 1 - FUEL_PORT_PRICE_VARIATION + portFactor(portId, 0) * FUEL_PORT_PRICE_VARIATION * 2;
  const wealthFactor = FUEL_PRICE_WEALTH_OFFSET + nation.wealth;
  const netExportDiscountFactor = nation.netExporter
    ? 1 - NET_EXPORTER_FUEL_DISCOUNT * (1 - NET_EXPORTER_DISCOUNT_VARIATION + portFactor(portId, 1) * NET_EXPORTER_DISCOUNT_VARIATION * 2)
    : 1;
  return FUEL_BASE_PRICE_PER_LITER * localFactor * wealthFactor * netExportDiscountFactor;
}

export function calculateRefuelCost(portId: PortId, nation: FuelMarket, litres: number): number {
  return Math.round(Math.max(0, litres) * calculateFuelPricePerLiter(portId, nation));
}
