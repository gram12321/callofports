import { GAME_DAYS_PER_MONTH, GAME_DAYS_PER_YEAR, GAME_HOURS_PER_DAY, VESSEL_TYPES } from '../gameConstants';
import { calculateVesselValue } from '../vessel/vesselOperations';
import type { FinanceTransaction, Vessel } from '../gameTypes';

export type FinancePeriod = 'week' | 'month' | 'year' | 'all';

export function getFinancePeriodStart(hours: number, period: FinancePeriod): number {
  if (period === 'all') return 0;
  const days = period === 'week' ? 7 : period === 'month' ? GAME_DAYS_PER_MONTH : GAME_DAYS_PER_YEAR;
  return Math.floor(hours / (days * GAME_HOURS_PER_DAY)) * days * GAME_HOURS_PER_DAY;
}

export function calculateFinanceSummary(vessels: Vessel[], transactions: FinanceTransaction[], hours: number, period: FinancePeriod) {
  const start = getFinancePeriodStart(hours, period);
  const vesselValues = vessels.map((vessel) => ({ vessel, type: VESSEL_TYPES.find((item) => item.id === vessel.typeId)!, value: calculateVesselValue(vessel, hours) }));
  const income = transactions.filter((item) => item.category === 'income' && item.elapsedGameHours >= start && item.elapsedGameHours <= hours).reduce((sum, item) => sum + item.amount, 0);
  const expenses = transactions.filter((item) => item.category === 'expense' && item.elapsedGameHours >= start && item.elapsedGameHours <= hours).reduce((sum, item) => sum - item.amount, 0);
  const periodDepreciation = vesselValues.reduce((sum, item) => {
    const previous = calculateVesselValue(item.vessel, Math.max(start, item.vessel.purchasedAtHours));
    return sum + previous - item.value;
  }, 0);
  return {
    vesselValues,
    fleetValue: vesselValues.reduce((sum, item) => sum + item.value, 0),
    depreciation: vesselValues.reduce((sum, item) => sum + item.type.price - item.value, 0),
    income,
    expenses,
    periodDepreciation,
    netIncome: income - expenses - periodDepreciation,
  };
}
