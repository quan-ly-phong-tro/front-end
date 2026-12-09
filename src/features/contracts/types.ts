export interface CreateContractRequest {
  readonly roomId: string;
  readonly tenantAccountId: string;
  readonly tenantName: string;
  readonly startsOn: string;
  readonly deposit: number;
}

export interface RentalContract extends CreateContractRequest {
  readonly id: string;
  readonly monthlyRent: number | null;
}

export interface ContractRoom {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly monthlyRent: number;
}

export interface CreateContractRoomRequest {
  readonly code: string;
  readonly name: string;
  readonly monthlyRent: number;
  readonly electricityUnitPrice: number;
  readonly waterUnitPrice: number;
}

export interface TemporaryResidence {
  readonly address: string;
  readonly startsOn: string;
  readonly endsOn: string | null;
}

export interface TenantProfile {
  readonly id: string;
  readonly tenantAccountId: string;
  readonly fullName: string;
  readonly phone: string | null;
  readonly cccd: string | null;
  readonly temporaryResidence: TemporaryResidence | null;
}

export interface SaveTenantProfileRequest {
  readonly fullName: string;
  readonly phone: string;
  readonly cccd: string | null;
  readonly temporaryResidence: TemporaryResidence | null;
}

export interface TenantAccountCredentials {
  readonly email: string;
  readonly phone: string;
  readonly password: string;
}

export type SaveTenantProfileInput =
  | { readonly account: TenantAccountCredentials; readonly profile: SaveTenantProfileRequest }
  | { readonly tenantAccountId: string; readonly profile: SaveTenantProfileRequest };
