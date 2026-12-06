export interface DashboardBillingPeriod {
  readonly month: number;
  readonly year: number;
  readonly billCount: number;
  readonly totalVnd: string;
}

export interface DashboardSummary {
  readonly totalRooms: number;
  readonly roomsWithStartedContracts: number;
  readonly totalContracts: number;
  readonly currentPeriod: DashboardBillingPeriod;
  readonly billingHistory: readonly DashboardBillingPeriod[];
}
