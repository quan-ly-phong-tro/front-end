export type AlertSeverity = 'HIGH' | 'MEDIUM';

export interface MonthlyRevenuePoint {
  readonly monthLabel: string;
  readonly expectedVnd: number;
  readonly collectedVnd: number;
}

export interface PropertyOccupancyItem {
  readonly houseId: string;
  readonly houseName: string;
  readonly district: string;
  readonly occupiedRooms: number;
  readonly totalRooms: number;
  readonly monthlyRevenueVnd: number;
}

export interface TemporaryResidenceAlert {
  readonly id: string;
  readonly tenantName: string;
  readonly roomCode: string;
  readonly houseName: string;
  readonly issueType: 'UNREGISTERED' | 'EXPIRING_SOON' | 'MISSING_CCCD';
  readonly issueLabel: string;
  readonly deadlineDate: string;
  readonly severity: AlertSeverity;
}

export interface DashboardSummary {
  readonly billingMonth: number;
  readonly billingYear: number;
  readonly totalRooms: number;
  readonly occupiedRooms: number;
  readonly vacantRooms: number;
  readonly maintenanceRooms: number;
  readonly occupancyRate: number;
  readonly expectedRevenueVnd: number;
  readonly collectedRevenueVnd: number;
  readonly unpaidAmountVnd: number;
  readonly unpaidBillCount: number;
  readonly pendingResidenceCount: number;
  readonly revenueTrend: readonly MonthlyRevenuePoint[];
  readonly propertyBreakdown: readonly PropertyOccupancyItem[];
  readonly residenceAlerts: readonly TemporaryResidenceAlert[];
}
