import type { ApiResponse, QueryResultWithSource } from '@/shared/api/types';
import {
  fetchWithMockFallback,
  httpClient,
  unwrapApiResponse,
} from '@/shared/api/httpClient';
import type { DashboardSummary } from '@/features/dashboard/types';

function buildMockDashboardSummary(houseId: string): DashboardSummary {
  const allProperties: DashboardSummary['propertyBreakdown'] = [
    {
      houseId: 'house-an-phu',
      houseName: 'Khu trọ An Phú Residence',
      district: 'TP. Thủ Đức, TP.HCM',
      occupiedRooms: 22,
      totalRooms: 24,
      monthlyRevenueVnd: 92_400_000,
    },
    {
      houseId: 'house-binh-thanh',
      houseName: 'Nhà trọ Xanh Bình Thạnh',
      district: 'Q. Bình Thạnh, TP.HCM',
      occupiedRooms: 16,
      totalRooms: 18,
      monthlyRevenueVnd: 68_800_000,
    },
    {
      houseId: 'house-go-vap',
      houseName: 'Khu căn hộ mini Gò Vấp',
      district: 'Q. Gò Vấp, TP.HCM',
      occupiedRooms: 13,
      totalRooms: 16,
      monthlyRevenueVnd: 49_500_000,
    },
  ];

  const scopedProperties =
    houseId === 'ALL'
      ? allProperties
      : allProperties.filter((item) => item.houseId === houseId);

  const totalRooms = scopedProperties.reduce((sum, item) => sum + item.totalRooms, 0);
  const occupiedRooms = scopedProperties.reduce((sum, item) => sum + item.occupiedRooms, 0);
  const maintenanceRooms = houseId === 'ALL' ? 2 : 1;
  const vacantRooms = Math.max(totalRooms - occupiedRooms - maintenanceRooms, 0);
  const expectedRevenueVnd = scopedProperties.reduce(
    (sum, item) => sum + item.monthlyRevenueVnd,
    0,
  );
  const collectedRevenueVnd = Math.round(expectedRevenueVnd * 0.84);
  const unpaidAmountVnd = expectedRevenueVnd - collectedRevenueVnd;

  const allAlerts: DashboardSummary['residenceAlerts'] = [
    {
      id: 'alt-01',
      tenantName: 'Phạm Hữu Tín',
      roomCode: 'P.104',
      houseName: 'Khu trọ An Phú Residence',
      issueType: 'UNREGISTERED',
      issueLabel: 'Chưa khai báo tạm trú CT01 (quá 7 ngày nhận phòng)',
      deadlineDate: '2026-11-29',
      severity: 'HIGH',
    },
    {
      id: 'alt-02',
      tenantName: 'Ngô Thị Khánh Linh',
      roomCode: 'P.208',
      houseName: 'Nhà trọ Xanh Bình Thạnh',
      issueType: 'EXPIRING_SOON',
      issueLabel: 'Giấy xác nhận tạm trú sắp hết hạn trên VNeID',
      deadlineDate: '2026-12-05',
      severity: 'MEDIUM',
    },
    {
      id: 'alt-03',
      tenantName: 'Đặng Văn Cường',
      roomCode: 'P.302',
      houseName: 'Khu căn hộ mini Gò Vấp',
      issueType: 'MISSING_CCCD',
      issueLabel: 'Thiếu ảnh CCCD gắn chip của người ở ghép',
      deadlineDate: '2026-12-02',
      severity: 'HIGH',
    },
  ];

  const scopedAlerts =
    houseId === 'ALL'
      ? allAlerts
      : allAlerts.filter((item) =>
          scopedProperties.some((prop) => prop.houseName === item.houseName),
        );

  const scale = houseId === 'ALL' ? 1 : expectedRevenueVnd / 210_700_000;

  return {
    billingMonth: 11,
    billingYear: 2026,
    totalRooms,
    occupiedRooms,
    vacantRooms,
    maintenanceRooms,
    occupancyRate: totalRooms > 0 ? (occupiedRooms / totalRooms) * 100 : 0,
    expectedRevenueVnd,
    collectedRevenueVnd,
    unpaidAmountVnd,
    unpaidBillCount: houseId === 'ALL' ? 7 : 3,
    pendingResidenceCount: scopedAlerts.length,
    revenueTrend: [
      {
        monthLabel: 'T06',
        expectedVnd: Math.round(192_000_000 * scale),
        collectedVnd: Math.round(188_500_000 * scale),
      },
      {
        monthLabel: 'T07',
        expectedVnd: Math.round(198_400_000 * scale),
        collectedVnd: Math.round(196_000_000 * scale),
      },
      {
        monthLabel: 'T08',
        expectedVnd: Math.round(202_100_000 * scale),
        collectedVnd: Math.round(199_800_000 * scale),
      },
      {
        monthLabel: 'T09',
        expectedVnd: Math.round(205_600_000 * scale),
        collectedVnd: Math.round(203_900_000 * scale),
      },
      {
        monthLabel: 'T10',
        expectedVnd: Math.round(208_200_000 * scale),
        collectedVnd: Math.round(205_100_000 * scale),
      },
      {
        monthLabel: 'T11',
        expectedVnd: expectedRevenueVnd,
        collectedVnd: collectedRevenueVnd,
      },
    ],
    propertyBreakdown: scopedProperties,
    residenceAlerts: scopedAlerts,
  };
}

export async function fetchDashboardSummary(
  houseId: string,
): Promise<QueryResultWithSource<DashboardSummary>> {
  return fetchWithMockFallback(
    () =>
      unwrapApiResponse(
        httpClient.get<ApiResponse<DashboardSummary>>('/v1/dashboard/summary', {
          params: houseId === 'ALL' ? undefined : { houseId },
        }),
      ),
    () => buildMockDashboardSummary(houseId),
  );
}
