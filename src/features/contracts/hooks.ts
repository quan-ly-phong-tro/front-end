import { useQuery } from '@tanstack/react-query';
import { fetchContracts } from '@/features/contracts/api';

export const contractsKeys = {
  all: ['contracts'] as const,
  list: () => [...contractsKeys.all, 'list'] as const,
};

export function useContracts() {
  return useQuery({
    queryKey: contractsKeys.list(),
    queryFn: fetchContracts,
  });
}
