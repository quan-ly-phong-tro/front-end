import { useQuery } from '@tanstack/react-query';
import { fetchMonthlyBills } from '@/features/bills/api';

export const billsKeys = {
  all: ['bills'] as const,
  period: (month: number, year: number) =>
    [...billsKeys.all, 'period', year, month] as const,
};

export function useMonthlyBills(month: number, year: number) {
  return useQuery({
    queryKey: billsKeys.period(month, year),
    queryFn: () => fetchMonthlyBills(month, year),
  });
}
