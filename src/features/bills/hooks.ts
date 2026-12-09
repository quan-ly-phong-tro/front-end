import { useQuery } from '@tanstack/react-query';
import { fetchIssuedBills, fetchMonthlyBills } from '@/features/bills/api';

export const billsKeys = {
  all: ['bills'] as const,
  issued: (accountId?: string) => [...billsKeys.all, 'issued', accountId] as const,
  period: (month: number, year: number) =>
    [...billsKeys.all, 'period', year, month] as const,
};

export function useMonthlyBills(month: number, year: number) {
  return useQuery({
    queryKey: billsKeys.period(month, year),
    queryFn: () => fetchMonthlyBills(month, year),
  });
}

export function useIssuedBills(accountId?: string) {
  return useQuery({
    queryKey: billsKeys.issued(accountId),
    queryFn: ({ signal }) => fetchIssuedBills(signal),
    enabled: Boolean(accountId),
  });
}
