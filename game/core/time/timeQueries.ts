import { GAME_DAYS_PER_MONTH, GAME_DAYS_PER_YEAR, GAME_HOURS_PER_DAY } from './timeConstants';
import type { FinancePeriod } from '../finance/financeCalculations';

export function getGameDayNumber(hours: number): number {
  return Math.floor(hours / GAME_HOURS_PER_DAY) + 1;
}

export function getGameClockParts(hours: number): { day: number; hour: number; minute: number } {
  return { day: getGameDayNumber(hours), hour: Math.floor(hours % GAME_HOURS_PER_DAY), minute: Math.floor((hours % 1) * 60) };
}

export function getFinancePeriodNumber(hours: number, period: Exclude<FinancePeriod, 'all'>): number {
  const days = period === 'week' ? 7 : period === 'month' ? GAME_DAYS_PER_MONTH : GAME_DAYS_PER_YEAR;
  return Math.floor(hours / (days * GAME_HOURS_PER_DAY)) + 1;
}

export function getGameCalendarDate(hours: number): { year: number; month: number; day: number } {
  const day = getGameDayNumber(hours);
  const dayOfYear = (day - 1) % GAME_DAYS_PER_YEAR;
  return {
    year: Math.floor((day - 1) / GAME_DAYS_PER_YEAR) + 1,
    month: Math.floor(dayOfYear / GAME_DAYS_PER_MONTH) + 1,
    day: dayOfYear % GAME_DAYS_PER_MONTH + 1,
  };
}
