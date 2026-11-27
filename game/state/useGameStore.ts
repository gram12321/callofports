import { create } from 'zustand';
import { acceptCargo, advanceTime, buyShip, createNewGame, startVoyage } from '../core/gameRules';
import type { GameState } from '../core/gameTypes';
import { preparePortRoutes } from '../navigation/portRoutes';

type GameStore = GameState & {
  routeStatus: 'idle' | 'loading' | 'ready' | 'error';
  routeMessage: string;
  initializeRoutes: () => Promise<void>;
  purchaseShip: () => void;
  takeCargo: (offerId: string) => void;
  depart: () => void;
  advanceTime: (hours: number) => void;
};

export const useGameStore = create<GameStore>((set, get) => ({
  ...createNewGame({}),
  routeStatus: 'idle',
  routeMessage: '',
  initializeRoutes: async () => {
    if (get().routeStatus === 'loading' || get().routeStatus === 'ready') return;
    set({ routeStatus: 'loading', routeMessage: '' });
    try {
      const { routes, unavailable } = await preparePortRoutes();
      if (!Object.keys(routes).length) throw new Error('No port routes could be prepared.');
      set({ ...createNewGame(routes), routeStatus: 'ready', routeMessage: unavailable.length ? `Routes unavailable: ${unavailable.join(', ')}.` : '' });
    } catch (error) {
      set({ routeStatus: 'error', routeMessage: error instanceof Error ? error.message : 'Could not prepare port routes.' });
    }
  },
  purchaseShip: () => set((state) => buyShip(state)),
  takeCargo: (offerId) => set((state) => acceptCargo(state, offerId)),
  depart: () => set((state) => startVoyage(state)),
  advanceTime: (hours) => set((state) => advanceTime(state, hours)),
}));
