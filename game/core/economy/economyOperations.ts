import { PORTS } from '../port/portConstants';
import { COUNTRY_DEFINITIONS } from '../country/countryConstants';
import { rescheduleOffers } from '../cargo/cargoEconomy';
import type { CountryEconomy, GameState, PortEconomy, PortId } from '../gameTypes';

export function initialPortEconomy(): Record<PortId, PortEconomy> {
  return Object.fromEntries(PORTS.map((port) => [port.id, {
    size: port.size,
    incomingRatio: port.incomingRatio,
    goodsRatios: { ...port.initialGoodsRatios },
  }])) as Record<PortId, PortEconomy>;
}

export function initialCountryEconomy(): Record<string, CountryEconomy> {
  return Object.fromEntries([...new Set(PORTS.map((port) => port.country))].map((country) => [country, {
    ...COUNTRY_DEFINITIONS[country],
    goodsRatios: { ...COUNTRY_DEFINITIONS[country].goodsRatios },
  }]));
}

export function setPortEconomy(state: GameState, portId: PortId, economy: PortEconomy): GameState {
  const previous = state.portEconomy[portId];
  const updated = { ...state, portEconomy: { ...state.portEconomy, [portId]: economy } };
  return previous.size !== economy.size || previous.incomingRatio !== economy.incomingRatio ? rescheduleOffers(updated, [portId]) : updated;
}

export function setCountryEconomy(state: GameState, country: string, economy: CountryEconomy): GameState {
  if (!(country in state.countryEconomy)) return state;
  const updated = { ...state, countryEconomy: { ...state.countryEconomy, [country]: economy } };
  return state.countryEconomy[country].wealth !== economy.wealth ? rescheduleOffers(updated, PORTS.filter((port) => port.country === country).map((port) => port.id)) : updated;
}
