import { create } from 'zustand';
import { completeWelcome, updateCompanyName } from '../core/company/companyOperations';
import { acceptCargo, acknowledgeMayday, addCash, advanceTime, buyVessel, createNewGame, deliverExpiredCargo, dumpExpiredCargo, refuelVessel, setVesselDestination, setCountryEconomy, setHomePort, setPortEconomy, setVesselSpeed, setVesselMaintenanceTarget, startVoyage } from '../core';
import type { CountryEconomy, GameState, PortEconomy, PortId, VesselTypeId } from '../core/gameTypes';
import { bundledPortRoutes } from '../navigation/bundledPortRoutes';
import { clearGameSave, loadGameSave, saveGame } from '../persistence/gameSave';
import { presentGameState } from './noticeFormatting';

type GameStore = Omit<GameState, 'notice'> & {
  notice: string;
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
  setVesselMaintenanceTarget: (vesselId: string, targetRatio: number) => void;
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
  ...presentGameState(createNewGame({})),
  routeStatus: 'idle',
  routeMessage: '',
  initializeRoutes: async () => {
    if (get().routeStatus === 'loading' || get().routeStatus === 'ready') return;
    set({ routeStatus: 'loading', routeMessage: '', routes: bundledPortRoutes });
    try {
      const savedGame = await loadGameSave(bundledPortRoutes);
      set({ ...(savedGame ? presentGameState({ ...savedGame, routes: bundledPortRoutes }) : presentGameState(createNewGame(bundledPortRoutes))), routeStatus: 'ready', routeMessage: '' });
    } catch (error) {
      set({ routeStatus: 'error', routeMessage: error instanceof Error ? error.message : 'Could not load the saved game.' });
    }
  },
  purchaseVessel: (typeId) => set((state) => presentGameState(buyVessel(state, typeId))),
  chooseHomePort: (portId) => set((state) => presentGameState(setHomePort(state, portId))),
  updateCompanyName: (companyName) => set((state) => presentGameState(updateCompanyName(state, companyName))),
  completeWelcome: (companyName, homePort) => set((state) => presentGameState(completeWelcome(state, companyName, homePort))),
  takeCargo: (offerId, vesselId, amountTons) => set((state) => presentGameState(acceptCargo(state, offerId, vesselId, amountTons))),
  setDestination: (vesselId, destination) => set((state) => presentGameState(setVesselDestination(state, vesselId, destination))),
  refuel: (vesselId, targetRatio) => set((state) => presentGameState(refuelVessel(state, vesselId, targetRatio))),
  setVesselMaintenanceTarget: (vesselId, targetRatio) => set((state) => presentGameState(setVesselMaintenanceTarget(state, vesselId, targetRatio))),
  deliverExpiredCargo: (vesselId, cargoId) => set((state) => presentGameState(deliverExpiredCargo(state, vesselId, cargoId))),
  dumpExpiredCargo: (vesselId, cargoId) => set((state) => presentGameState(dumpExpiredCargo(state, vesselId, cargoId))),
  setVesselSpeed: (vesselId, speedRatio) => set((state) => presentGameState(setVesselSpeed(state, vesselId, speedRatio))),
  acknowledgeMayday: (eventId) => set((state) => presentGameState(acknowledgeMayday(state, eventId))),
  depart: (vesselId) => set((state) => presentGameState(startVoyage(state, vesselId))),
  advanceTime: (hours) => set((state) => presentGameState(advanceTime(state, hours))),
  addCash: (amount) => set((state) => presentGameState(addCash(state, amount))),
  resetGame: async () => {
    const { routes, routeStatus, companyName, homePort, hasCompletedWelcome } = get();
    if (routeStatus === 'loading' || !Object.keys(routes).length) return;
    await clearGameSave();
    set({ ...presentGameState(createNewGame(routes)), companyName, homePort, hasCompletedWelcome, routeStatus: 'ready', routeMessage: '' });
  },
  setPortEconomy: (portId, economy) => set((state) => presentGameState(setPortEconomy(state, portId, economy))),
  setCountryEconomy: (country, economy) => set((state) => presentGameState(setCountryEconomy(state, country, economy))),
}));

useGameStore.subscribe((state) => {
  if (state.routeStatus === 'ready') {
    const { companyName, hasCompletedWelcome, cash, financeTransactions, homePort, vessels, pendingMaydayEvents, elapsedGameHours, nextOfferAtHoursByPort, offers, portEconomy, countryEconomy, randomSeed, notice } = state;
    void saveGame({ companyName, hasCompletedWelcome, cash, financeTransactions, homePort, vessels, pendingMaydayEvents, elapsedGameHours, nextOfferAtHoursByPort, offers, portEconomy, countryEconomy, randomSeed, notice }).catch((error: unknown) => {
      console.error('Could not save the game locally.', error);
    });
  }
});
