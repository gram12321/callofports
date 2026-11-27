import { create } from 'zustand';
import { acceptCargo, addCash, advanceTime, buyVessel, createNewGame, setCountryEconomy, setHomePort, setPortEconomy, startVoyage } from '../core/gameRules';
import type { CountryEconomy, GameState, PortEconomy, PortId, VesselTypeId } from '../core/gameTypes';
import { isCompletePortRouteCatalog, preparePortRoutes, type RoutePreparationProgress } from '../navigation/portRoutes';
import { clearGameSave, loadGameSave, saveGame } from '../persistence/gameSave';

type GameStore = GameState & {
  routeStatus: 'idle' | 'loading' | 'ready' | 'error';
  routeMessage: string;
  routeProgress: (Omit<RoutePreparationProgress, 'stage'> & { stage: 'save' | RoutePreparationProgress['stage'] }) | null;
  initializeRoutes: () => Promise<void>;
  purchaseVessel: (typeId: VesselTypeId) => void;
  chooseHomePort: (portId: PortId) => void;
  updateCompanyName: (companyName: string) => void;
  completeWelcome: (companyName: string, homePort: PortId) => void;
  takeCargo: (offerId: string, vesselId: string) => void;
  depart: (vesselId: string) => void;
  advanceTime: (hours: number) => void;
  addCash: (amount: number) => void;
  resetGame: () => Promise<void>;
  setPortEconomy: (portId: PortId, economy: PortEconomy) => void;
  setCountryEconomy: (country: string, economy: CountryEconomy) => void;
};

export const useGameStore = create<GameStore>((set, get) => ({
  ...createNewGame({}),
  routeStatus: 'idle',
  routeMessage: '',
  routeProgress: null,
  initializeRoutes: async () => {
    if (get().routeStatus === 'loading' || get().routeStatus === 'ready') return;
    set({ routeStatus: 'loading', routeMessage: '', routeProgress: { stage: 'save', percentage: 0, completed: 0, total: 1 } });
    let savedGame: GameState | null = null;
    let saveError: unknown;
    try {
      try {
        savedGame = await loadGameSave();
      } catch (error) {
        saveError = error;
      }

      if (savedGame && isCompletePortRouteCatalog(savedGame.routes)) {
        set({ ...savedGame, routeStatus: 'ready', routeMessage: '', routeProgress: null });
        return;
      }

      set({ routeProgress: { stage: 'ocean', percentage: 0, completed: 0, total: 1 } });
      let lastProgressUpdateAt = 0, lastCompleted = -1, lastStage = '';
      const { routes, unavailable } = await preparePortRoutes((progress) => {
        const now = Date.now();
        if (progress.stage !== lastStage || progress.completed !== lastCompleted || now - lastProgressUpdateAt >= 100) {
          lastProgressUpdateAt = now;
          lastCompleted = progress.completed;
          lastStage = progress.stage;
          set({ routeProgress: progress });
        }
      });
      if (!Object.keys(routes).length) throw new Error('No port routes could be prepared.');
      set({ routes });
      if (saveError) {
        set({ routeStatus: 'error', routeMessage: saveError instanceof Error ? saveError.message : 'Could not load the saved game.', routeProgress: null });
        return;
      }
      set({ ...(savedGame ? { ...savedGame, routes } : createNewGame(routes)), routeStatus: 'ready', routeMessage: unavailable.length ? `Routes unavailable: ${unavailable.join(', ')}.` : '', routeProgress: null });
    } catch (error) {
      set({ routeStatus: 'error', routeMessage: error instanceof Error ? error.message : 'Could not prepare port routes.', routeProgress: null });
    }
  },
  purchaseVessel: (typeId) => set((state) => buyVessel(state, typeId)),
  chooseHomePort: (portId) => set((state) => setHomePort(state, portId)),
  updateCompanyName: (companyName) => set({ companyName: companyName.trim().slice(0, 40) }),
  completeWelcome: (companyName, homePort) => set((state) => ({ ...setHomePort(state, homePort), companyName: companyName.trim().slice(0, 40), hasCompletedWelcome: true, notice: 'Your company is ready to set sail.' })),
  takeCargo: (offerId, vesselId) => set((state) => acceptCargo(state, offerId, vesselId)),
  depart: (vesselId) => set((state) => startVoyage(state, vesselId)),
  advanceTime: (hours) => set((state) => advanceTime(state, hours)),
  addCash: (amount) => set((state) => addCash(state, amount)),
  resetGame: async () => {
    const { routes, routeStatus, companyName, homePort, hasCompletedWelcome } = get();
    if (routeStatus === 'loading' || !Object.keys(routes).length) return;
    await clearGameSave();
    set({ ...createNewGame(routes), companyName, homePort, hasCompletedWelcome, routeStatus: 'ready', routeMessage: '', routeProgress: null });
  },
  setPortEconomy: (portId, economy) => set((state) => setPortEconomy(state, portId, economy)),
  setCountryEconomy: (country, economy) => set((state) => setCountryEconomy(state, country, economy)),
}));

useGameStore.subscribe((state) => {
  if (state.routeStatus === 'ready') {
    const { routes, companyName, hasCompletedWelcome, cash, homePort, vessels, elapsedGameHours, nextOfferRefreshAtHours, offers, portEconomy, countryEconomy, randomSeed, notice } = state;
    void saveGame({ routes, companyName, hasCompletedWelcome, cash, homePort, vessels, elapsedGameHours, nextOfferRefreshAtHours, offers, portEconomy, countryEconomy, randomSeed, notice }).catch((error: unknown) => {
      console.error('Could not save the game locally.', error);
    });
  }
});
