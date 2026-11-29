import { GAME_DAYS_PER_MONTH, GAME_DAYS_PER_YEAR, GAME_HOURS_PER_DAY, VESSEL_TYPES } from '../gameConstants';
import { calculateVesselValue } from '../vessel/vesselOperations';
import type { FinancePeriod, FinanceTransaction, Vessel } from '../gameTypes';

export function getFinancePeriodStart(hours: number, period: FinancePeriod): number {
  if (period === 'all') return 0;
  const days = period === 'week' ? 7 : period === 'month' ? GAME_DAYS_PER_MONTH : GAME_DAYS_PER_YEAR;
  return Math.floor(hours / (days * GAME_HOURS_PER_DAY)) * days * GAME_HOURS_PER_DAY;
}

export function calculateFinanceSummary(vessels: Vessel[], transactions: FinanceTransaction[], hours: number, period: FinancePeriod) {
  const start = getFinancePeriodStart(hours, period);
  const vesselValues = vessels.map((vessel) => ({ vessel, type: VESSEL_TYPES.find((item) => item.id === vessel.typeId)!, value: calculateVesselValue(vessel, hours) }));
  const { income, expenses } = transactions.reduce((totals, item) => {
    if (item.elapsedGameHours < start || item.elapsedGameHours > hours) return totals;
    if (item.category === 'income') totals.income += item.amount;
    if (item.category === 'expense') totals.expenses -= item.amount;
    return totals;
  }, { income: 0, expenses: 0 });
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
