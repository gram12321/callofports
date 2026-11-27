import { create } from 'zustand';
import { acceptCargo, advanceTime, buyShip, createNewGame, setCountryEconomy, setPortEconomy, startVoyage } from '../core/gameRules';
import type { CountryEconomy, GameState, PortEconomy, PortId } from '../core/gameTypes';
import { preparePortRoutes } from '../navigation/portRoutes';
import { clearGameSave, loadGameSave, saveGame } from '../persistence/gameSave';

type GameStore = GameState & {
  routeStatus: 'idle' | 'loading' | 'ready' | 'error';
  routeMessage: string;
  initializeRoutes: () => Promise<void>;
  purchaseShip: () => void;
  takeCargo: (offerId: string) => void;
  depart: () => void;
  advanceTime: (hours: number) => void;
  resetGame: () => Promise<void>;
  setPortEconomy: (portId: PortId, economy: PortEconomy) => void;
  setCountryEconomy: (country: string, economy: CountryEconomy) => void;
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
      set({ routes });
      const savedGame = await loadGameSave();
      set({ ...(savedGame ? { ...savedGame, routes } : createNewGame(routes)), routeStatus: 'ready', routeMessage: unavailable.length ? `Routes unavailable: ${unavailable.join(', ')}.` : '' });
    } catch (error) {
      set({ routeStatus: 'error', routeMessage: error instanceof Error ? error.message : 'Could not prepare port routes.' });
    }
  },
  purchaseShip: () => set((state) => buyShip(state)),
  takeCargo: (offerId) => set((state) => acceptCargo(state, offerId)),
  depart: () => set((state) => startVoyage(state)),
  advanceTime: (hours) => set((state) => advanceTime(state, hours)),
  resetGame: async () => {
    const { routes, routeStatus } = get();
    if (routeStatus === 'loading' || !Object.keys(routes).length) return;
    await clearGameSave();
    set({ ...createNewGame(routes), routeStatus: 'ready', routeMessage: '' });
  },
  setPortEconomy: (portId, economy) => set((state) => setPortEconomy(state, portId, economy)),
  setCountryEconomy: (country, economy) => set((state) => setCountryEconomy(state, country, economy)),
}));

useGameStore.subscribe((state) => {
  if (state.routeStatus === 'ready') {
    const { routes, cash, hasShip, shipPort, elapsedGameHours, nextOfferRefreshAtHours, offers, activeCargo, portEconomy, countryEconomy, voyageHoursRemaining, randomSeed, notice } = state;
    void saveGame({ routes, cash, hasShip, shipPort, elapsedGameHours, nextOfferRefreshAtHours, offers, activeCargo, portEconomy, countryEconomy, voyageHoursRemaining, randomSeed, notice }).catch((error: unknown) => {
      console.error('Could not save the game locally.', error);
    });
  }
});
