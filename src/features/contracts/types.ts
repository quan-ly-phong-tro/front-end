export type ContractStatus = 'ACTIVE' | 'EXPIRING_SOON' | 'TERMINATED';
export type TemporaryResidenceStatus = 'REGISTERED' | 'PENDING' | 'EXPIRING';

export interface RentalContract {
  readonly id: string;
  readonly contractCode: string;
  readonly roomCode: string;
  readonly houseName: string;
  readonly tenantFullName: string;
  readonly tenantPhone: string;
  readonly tenantCccd: string;
  readonly occupantCount: number;
  readonly startDate: string;
  readonly endDate: string;
  readonly monthlyRentVnd: number;
  readonly depositVnd: number;
  readonly status: ContractStatus;
  readonly residenceStatus: TemporaryResidenceStatus;
  readonly residenceCode: string | null;
}
