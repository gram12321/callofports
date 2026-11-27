import { create } from 'zustand';
import { acceptCargo, advanceTime, buyShip, createNewGame, startVoyage } from '../core/gameRules';
import type { GameState } from '../core/gameTypes';

type GameStore = GameState & {
  purchaseShip: () => void;
  takeCargo: (offerId: string) => void;
  depart: () => void;
  advanceTime: (hours: number) => void;
};

export const useGameStore = create<GameStore>((set) => ({
  ...createNewGame(),
  purchaseShip: () => set((state) => buyShip(state)),
  takeCargo: (offerId) => set((state) => acceptCargo(state, offerId)),
  depart: () => set((state) => startVoyage(state)),
  advanceTime: (hours) => set((state) => advanceTime(state, hours)),
}));
