import type { GameState } from '../gameTypes';

export function isValidCashAddition(cash: number, amount: number): boolean {
  return Number.isSafeInteger(amount) && amount > 0 && Number.isSafeInteger(cash + amount);
}

export function addCash(state: GameState, amount: number): GameState {
  if (!isValidCashAddition(state.cash, amount)) return state;
  const cash = state.cash + amount;
  return { ...state, cash, financeTransactions: [...state.financeTransactions, { id: `finance-${state.financeTransactions.length + 1}`, elapsedGameHours: state.elapsedGameHours, description: 'Admin cash added', amount, category: 'capital', cashAfter: cash }], notice: { kind: 'cash-added', amount } };
}
