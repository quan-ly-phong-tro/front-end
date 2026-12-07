import type { ApiResponse } from '@/shared/api/types';
import { httpClient, unwrapApiResponse } from '@/shared/api/httpClient';
import type {
  ContractRoom,
  CreateContractRequest,
  CreateContractRoomRequest,
  RentalContract,
  SaveTenantProfileInput,
  TenantProfile,
} from '@/features/contracts/types';

export function fetchContracts(signal: AbortSignal) {
  return unwrapApiResponse(
    httpClient.get<ApiResponse<readonly RentalContract[]>>('/v1/contracts', { signal }),
  );
}

export function fetchContractRooms(signal: AbortSignal) {
  return unwrapApiResponse(
    httpClient.get<ApiResponse<readonly ContractRoom[]>>('/v1/rooms', { signal }),
  );
}

export function createContractRoom(request: CreateContractRoomRequest) {
  return unwrapApiResponse(httpClient.post<ApiResponse<ContractRoom>>('/v1/rooms', request));
}

export function fetchTenantProfiles(signal: AbortSignal) {
  return unwrapApiResponse(
    httpClient.get<ApiResponse<readonly TenantProfile[]>>('/v1/tenant-profiles', { signal }),
  );
}

export function saveTenantProfile(input: SaveTenantProfileInput) {
  if ('account' in input) {
    return unwrapApiResponse(httpClient.post<ApiResponse<TenantProfile>>('/v1/tenant-profiles', input));
  }
  return unwrapApiResponse(
    httpClient.put<ApiResponse<TenantProfile>>(`/v1/tenant-profiles/${input.tenantAccountId}`, input.profile),
  );
}

export function createContract(request: CreateContractRequest) {
  return unwrapApiResponse(httpClient.post<ApiResponse<RentalContract>>('/v1/contracts', request));
}
