import { setHomePort } from '../gameSetupOperations';
import type { GameState, PortId } from '../gameTypes';

export function updateCompanyName(state: GameState, companyName: string): GameState {
  return { ...state, companyName: companyName.trim().slice(0, 40) };
}

export function completeWelcome(state: GameState, companyName: string, homePort: PortId): GameState {
  return { ...updateCompanyName(setHomePort(state, homePort), companyName), hasCompletedWelcome: true, notice: { kind: 'your-company-is-ready-to-set-sail' } };
}
