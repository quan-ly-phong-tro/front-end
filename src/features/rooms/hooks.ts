import { useQuery } from '@tanstack/react-query';
import { fetchRoomsOverview } from '@/features/rooms/api';

export const roomsKeys = {
  all: ['rooms'] as const,
  overview: () => [...roomsKeys.all, 'overview'] as const,
};

export function useRoomsOverview() {
  return useQuery({
    queryKey: roomsKeys.overview(),
    queryFn: fetchRoomsOverview,
  });
}
