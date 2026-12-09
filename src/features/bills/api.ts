import type { ApiResponse, QueryResultWithSource } from '@/shared/api/types';
import {
  fetchWithMockFallback,
  httpClient,
  unwrapApiResponse,
} from '@/shared/api/httpClient';
import type { IssuedBill, MonthlyBillRecord } from '@/features/bills/types';

function buildMockBills(month: number, year: number): readonly MonthlyBillRecord[] {
  const periodPrefix = `HDN-${year}${String(month).padStart(2, '0')}`;
  const isPreviousMonth = month < 11;

  return [
    {
      id: `bill-${month}-101`,
      billCode: `${periodPrefix}-101`,
      billingMonth: month,
      billingYear: year,
      roomCode: 'P.101',
      houseName: 'Khu trọ An Phú Residence',
      tenantName: 'Nguyễn Thanh Tùng',
      roomRentVnd: 4_200_000,
      electricOld: 1310,
      electricNew: 1420,
      electricUnitPriceVnd: 3_800,
      waterOld: 78,
      waterNew: 86,
      waterUnitPriceVnd: 18_000,
      fixedServiceFeeVnd: 280_000,
      paidAmountVnd: 5_042_000,
      dueDate: `${year}-${String(month).padStart(2, '0')}-30`,
      status: 'PAID',
    },
    {
      id: `bill-${month}-103`,
      billCode: `${periodPrefix}-103`,
      billingMonth: month,
      billingYear: year,
      roomCode: 'P.103',
      houseName: 'Khu trọ An Phú Residence',
      tenantName: 'Trần Ngọc Mai',
      roomRentVnd: 4_500_000,
      electricOld: 1972,
      electricNew: 2105,
      electricUnitPriceVnd: 3_800,
      waterOld: 103,
      waterNew: 112,
      waterUnitPriceVnd: 18_000,
      fixedServiceFeeVnd: 280_000,
      paidAmountVnd: isPreviousMonth ? 5_447_400 : 0,
      dueDate: `${year}-${String(month).padStart(2, '0')}-30`,
      status: isPreviousMonth ? 'PAID' : 'SENT',
    },
    {
      id: `bill-${month}-104`,
      billCode: `${periodPrefix}-104`,
      billingMonth: month,
      billingYear: year,
      roomCode: 'P.104',
      houseName: 'Khu trọ An Phú Residence',
      tenantName: 'Phạm Hữu Tín',
      roomRentVnd: 4_200_000,
      electricOld: 580,
      electricNew: 642,
      electricUnitPriceVnd: 3_800,
      waterOld: 34,
      waterNew: 39,
      waterUnitPriceVnd: 18_000,
      fixedServiceFeeVnd: 250_000,
      paidAmountVnd: isPreviousMonth ? 4_775_600 : 0,
      dueDate: `${year}-${String(month).padStart(2, '0')}-30`,
      status: isPreviousMonth ? 'PAID' : 'DRAFT',
    },
    {
      id: `bill-${month}-204`,
      billCode: `${periodPrefix}-204`,
      billingMonth: month,
      billingYear: year,
      roomCode: 'P.204',
      houseName: 'Khu trọ An Phú Residence',
      tenantName: 'Lê Quốc Bảo',
      roomRentVnd: 5_000_000,
      electricOld: 2335,
      electricNew: 2490,
      electricUnitPriceVnd: 3_800,
      waterOld: 119,
      waterNew: 128,
      waterUnitPriceVnd: 18_000,
      fixedServiceFeeVnd: 340_000,
      paidAmountVnd: 6_091_000,
      dueDate: `${year}-${String(month).padStart(2, '0')}-30`,
      status: 'PAID',
    },
    {
      id: `bill-${month}-208`,
      billCode: `${periodPrefix}-208`,
      billingMonth: month,
      billingYear: year,
      roomCode: 'P.208',
      houseName: 'Nhà trọ Xanh Bình Thạnh',
      tenantName: 'Ngô Thị Khánh Linh',
      roomRentVnd: 4_300_000,
      electricOld: 1205,
      electricNew: 1320,
      electricUnitPriceVnd: 3_800,
      waterOld: 65,
      waterNew: 72,
      waterUnitPriceVnd: 18_000,
      fixedServiceFeeVnd: 280_000,
      paidAmountVnd: isPreviousMonth ? 5_143_000 : 0,
      dueDate: `${year}-${String(month).padStart(2, '0')}-22`,
      status: isPreviousMonth ? 'PAID' : 'OVERDUE',
    },
    {
      id: `bill-${month}-302`,
      billCode: `${periodPrefix}-302`,
      billingMonth: month,
      billingYear: year,
      roomCode: 'P.302',
      houseName: 'Khu căn hộ mini Gò Vấp',
      tenantName: 'Đặng Văn Cường',
      roomRentVnd: 3_900_000,
      electricOld: 1590,
      electricNew: 1680,
      electricUnitPriceVnd: 3_800,
      waterOld: 84,
      waterNew: 91,
      waterUnitPriceVnd: 18_000,
      fixedServiceFeeVnd: 280_000,
      paidAmountVnd: isPreviousMonth ? 4_648_000 : 0,
      dueDate: `${year}-${String(month).padStart(2, '0')}-30`,
      status: isPreviousMonth ? 'PAID' : 'DRAFT',
    },
  ];
}

export function fetchIssuedBills(signal: AbortSignal): Promise<readonly IssuedBill[]> {
  return unwrapApiResponse(httpClient.get<ApiResponse<readonly IssuedBill[]>>('/v1/bills', { signal }));
}

export async function fetchMonthlyBills(
  month: number,
  year: number,
): Promise<QueryResultWithSource<readonly MonthlyBillRecord[]>> {
  return fetchWithMockFallback(
    () =>
      unwrapApiResponse(
        httpClient.get<ApiResponse<readonly MonthlyBillRecord[]>>('/v1/bills', {
          params: { month, year },
        }),
      ),
    () => buildMockBills(month, year),
  );
}
