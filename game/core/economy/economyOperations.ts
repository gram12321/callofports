import { PORTS } from '../port/portConstants';
import { rescheduleOffers } from '../cargo/cargoEconomy';
import type { CountryEconomy, GameState, PortEconomy, PortId } from '../gameTypes';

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
