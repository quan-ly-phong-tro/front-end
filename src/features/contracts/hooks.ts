import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createContract,
  createContractRoom,
  fetchContractRooms,
  fetchContracts,
  fetchTenantProfiles,
  saveTenantProfile,
} from '@/features/contracts/api';
import type { ContractRoom, SaveTenantProfileRequest, TenantProfile } from '@/features/contracts/types';

export const contractsKeys = {
  all: ['contracts'] as const,
  list: () => [...contractsKeys.all, 'list'] as const,
  rooms: () => [...contractsKeys.all, 'rooms'] as const,
  tenantProfiles: () => [...contractsKeys.all, 'tenant-profiles'] as const,
};

export function useContracts() {
  return useQuery({
    queryKey: contractsKeys.list(),
    queryFn: ({ signal }) => fetchContracts(signal),
  });
}

export function useContractRooms(enabled: boolean) {
  return useQuery({
    queryKey: contractsKeys.rooms(),
    queryFn: ({ signal }) => fetchContractRooms(signal),
    enabled,
  });
}

export function useCreateContractRoom() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createContractRoom,
    onSuccess: (room) => {
      queryClient.setQueryData<readonly ContractRoom[]>(contractsKeys.rooms(), (current) => [
        ...(current ?? []).filter((item) => item.id !== room.id),
        room,
      ]);
      void queryClient.invalidateQueries({ queryKey: contractsKeys.rooms() });
      void queryClient.invalidateQueries({ queryKey: ['rooms'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useTenantProfiles(enabled: boolean) {
  return useQuery({
    queryKey: contractsKeys.tenantProfiles(),
    queryFn: ({ signal }) => fetchTenantProfiles(signal),
    enabled,
  });
}

export function useSaveTenantProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ tenantAccountId, request }: {
      readonly tenantAccountId: string;
      readonly request: SaveTenantProfileRequest;
    }) => saveTenantProfile(tenantAccountId, request),
    onSuccess: (profile) => {
      queryClient.setQueryData<readonly TenantProfile[]>(contractsKeys.tenantProfiles(), (current) =>
        [
          ...(current ?? []).filter((item) => item.tenantAccountId !== profile.tenantAccountId),
          profile,
        ].sort((first, second) => first.fullName.localeCompare(second.fullName, 'vi')),
      );
      void queryClient.invalidateQueries({ queryKey: contractsKeys.tenantProfiles() });
    },
  });
}

export function useCreateContract() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createContract,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: contractsKeys.list() });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
