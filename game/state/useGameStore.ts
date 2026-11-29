import { create } from 'zustand';
import { acceptCargo, acknowledgeMayday, addCash, advanceTime, buyVessel, createNewGame, deliverExpiredCargo, dumpExpiredCargo, refuelVessel, setVesselDestination, setCountryEconomy, setHomePort, setPortEconomy, setVesselSpeed, startVoyage } from '../core/gameRules';
import type { CountryEconomy, GameState, PortEconomy, PortId, VesselTypeId } from '../core/gameTypes';
import { bundledPortRoutes } from '../navigation/bundledPortRoutes';
import { clearGameSave, loadGameSave, saveGame } from '../persistence/gameSave';

type GameStore = GameState & {
  routeStatus: 'idle' | 'loading' | 'ready' | 'error';
  routeMessage: string;
  initializeRoutes: () => Promise<void>;
  purchaseVessel: (typeId: VesselTypeId) => void;
  chooseHomePort: (portId: PortId) => void;
  updateCompanyName: (companyName: string) => void;
  completeWelcome: (companyName: string, homePort: PortId) => void;
  takeCargo: (offerId: string, vesselId: string, amountTons: number) => void;
  setDestination: (vesselId: string, destination: PortId) => void;
  depart: (vesselId: string) => void;
  refuel: (vesselId: string, targetRatio: number) => void;
  deliverExpiredCargo: (vesselId: string, cargoId: string) => void;
  dumpExpiredCargo: (vesselId: string, cargoId: string) => void;
  setVesselSpeed: (vesselId: string, speedRatio: number) => void;
  acknowledgeMayday: (eventId: string) => void;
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
  initializeRoutes: async () => {
    if (get().routeStatus === 'loading' || get().routeStatus === 'ready') return;
    set({ routeStatus: 'loading', routeMessage: '', routes: bundledPortRoutes });
    try {
      const savedGame = await loadGameSave();
      if (savedGame) {
        const cargos = [...savedGame.offers, ...savedGame.vessels.flatMap((vessel) => vessel.activeCargo)];
        if (cargos.some((cargo) => {
          const route = bundledPortRoutes[`${cargo.origin}:${cargo.destination}`];
          return !route || Math.abs(route.distanceKm - cargo.distanceKm) > 0.001;
        })) throw new Error('Saved game routes are incompatible with the current game. Reset the save to start fresh.');
      }
      set({ ...(savedGame ? { ...savedGame, routes: bundledPortRoutes } : createNewGame(bundledPortRoutes)), routeStatus: 'ready', routeMessage: '' });
    } catch (error) {
      set({ routeStatus: 'error', routeMessage: error instanceof Error ? error.message : 'Could not load the saved game.' });
    }
  },
  purchaseVessel: (typeId) => set((state) => buyVessel(state, typeId)),
  chooseHomePort: (portId) => set((state) => setHomePort(state, portId)),
  updateCompanyName: (companyName) => set({ companyName: companyName.trim().slice(0, 40) }),
  completeWelcome: (companyName, homePort) => set((state) => ({ ...setHomePort(state, homePort), companyName: companyName.trim().slice(0, 40), hasCompletedWelcome: true, notice: 'Your company is ready to set sail.' })),
  takeCargo: (offerId, vesselId, amountTons) => set((state) => acceptCargo(state, offerId, vesselId, amountTons)),
  setDestination: (vesselId, destination) => set((state) => setVesselDestination(state, vesselId, destination)),
  refuel: (vesselId, targetRatio) => set((state) => refuelVessel(state, vesselId, targetRatio)),
  deliverExpiredCargo: (vesselId, cargoId) => set((state) => deliverExpiredCargo(state, vesselId, cargoId)),
  dumpExpiredCargo: (vesselId, cargoId) => set((state) => dumpExpiredCargo(state, vesselId, cargoId)),
  setVesselSpeed: (vesselId, speedRatio) => set((state) => setVesselSpeed(state, vesselId, speedRatio)),
  acknowledgeMayday: (eventId) => set((state) => acknowledgeMayday(state, eventId)),
  depart: (vesselId) => set((state) => startVoyage(state, vesselId)),
  advanceTime: (hours) => set((state) => advanceTime(state, hours)),
  addCash: (amount) => set((state) => addCash(state, amount)),
  resetGame: async () => {
    const { routes, routeStatus, companyName, homePort, hasCompletedWelcome } = get();
    if (routeStatus === 'loading' || !Object.keys(routes).length) return;
    await clearGameSave();
    set({ ...createNewGame(routes), companyName, homePort, hasCompletedWelcome, routeStatus: 'ready', routeMessage: '' });
  },
  setPortEconomy: (portId, economy) => set((state) => setPortEconomy(state, portId, economy)),
  setCountryEconomy: (country, economy) => set((state) => setCountryEconomy(state, country, economy)),
}));

useGameStore.subscribe((state) => {
  if (state.routeStatus === 'ready') {
    const { companyName, hasCompletedWelcome, cash, financeTransactions, homePort, vessels, pendingMaydayEvents, elapsedGameHours, nextOfferAtHoursByPort, offers, portEconomy, countryEconomy, randomSeed, notice } = state;
    void saveGame({ companyName, hasCompletedWelcome, cash, financeTransactions, homePort, vessels, pendingMaydayEvents, elapsedGameHours, nextOfferAtHoursByPort, offers, portEconomy, countryEconomy, randomSeed, notice }).catch((error: unknown) => {
      console.error('Could not save the game locally.', error);
    });
  }
});
