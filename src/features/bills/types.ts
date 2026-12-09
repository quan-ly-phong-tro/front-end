export interface IssuedBill {
  readonly id: string;
  readonly contractId: string;
  readonly billingMonth: string;
  readonly electricityUnits: number;
  readonly waterUnits: number;
  readonly total: number;
}

export type BillStatus = 'DRAFT' | 'SENT' | 'PAID' | 'OVERDUE';

export interface MonthlyBillRecord {
  readonly id: string;
  readonly billCode: string;
  readonly billingMonth: number;
  readonly billingYear: number;
  readonly roomCode: string;
  readonly houseName: string;
  readonly tenantName: string;
  readonly roomRentVnd: number;
  readonly electricOld: number;
  readonly electricNew: number;
  readonly electricUnitPriceVnd: number;
  readonly waterOld: number;
  readonly waterNew: number;
  readonly waterUnitPriceVnd: number;
  readonly fixedServiceFeeVnd: number;
  readonly paidAmountVnd: number;
  readonly dueDate: string;
  readonly status: BillStatus;
}

export function calculateBillTotals(bill: MonthlyBillRecord): {
  readonly electricUsage: number;
  readonly electricCostVnd: number;
  readonly waterUsage: number;
  readonly waterCostVnd: number;
  readonly grandTotalVnd: number;
  readonly remainingVnd: number;
} {
  const electricUsage = Math.max(bill.electricNew - bill.electricOld, 0);
  const electricCostVnd = electricUsage * bill.electricUnitPriceVnd;
  const waterUsage = Math.max(bill.waterNew - bill.waterOld, 0);
  const waterCostVnd = waterUsage * bill.waterUnitPriceVnd;
  const grandTotalVnd =
    bill.roomRentVnd + electricCostVnd + waterCostVnd + bill.fixedServiceFeeVnd;
  const remainingVnd = Math.max(grandTotalVnd - bill.paidAmountVnd, 0);

  return {
    electricUsage,
    electricCostVnd,
    waterUsage,
    waterCostVnd,
    grandTotalVnd,
    remainingVnd,
  };
}
