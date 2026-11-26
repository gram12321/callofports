import { create } from 'zustand';
import { acceptCargo, buyShip, createNewGame, sailAndDeliver } from '../core/gameRules';
import type { GameState } from '../core/gameTypes';

type GameStore = GameState & {
  purchaseShip: () => void;
  takeCargo: (offerId: string) => void;
  sail: () => void;
};

export const useGameStore = create<GameStore>((set) => ({
  ...createNewGame(),
  purchaseShip: () => set((state) => buyShip(state)),
  takeCargo: (offerId) => set((state) => acceptCargo(state, offerId)),
  sail: () => set((state) => sailAndDeliver(state)),
}));
