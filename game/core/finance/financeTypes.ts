export type FinanceTransaction = {
  id: string;
  elapsedGameHours: number;
  description: string;
  amount: number;
  category: 'income' | 'capital' | 'expense';
  cashAfter: number;
};
