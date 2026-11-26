export type RoomStatus = 'OCCUPIED' | 'VACANT' | 'MAINTENANCE' | 'RESERVED';

export interface BoardingHouse {
  readonly id: string;
  readonly name: string;
  readonly address: string;
  readonly totalFloors: number;
  readonly totalRooms: number;
  readonly occupiedRooms: number;
}

export interface RoomItem {
  readonly id: string;
  readonly houseId: string;
  readonly houseName: string;
  readonly code: string;
  readonly floor: number;
  readonly areaSqm: number;
  readonly baseRentVnd: number;
  readonly depositVnd: number;
  readonly status: RoomStatus;
  readonly maxOccupants: number;
  readonly currentOccupants: number;
  readonly primaryTenantName: string | null;
  readonly primaryTenantPhone: string | null;
  readonly amenities: readonly string[];
  readonly lastElectricReading: number;
  readonly lastWaterReading: number;
}

export interface ServiceTariff {
  readonly id: string;
  readonly code: 'ELECTRIC' | 'WATER' | 'INTERNET' | 'TRASH' | 'PARKING';
  readonly name: string;
  readonly unitPriceVnd: number;
  readonly unitLabel: string;
  readonly billingType: 'METERED' | 'PER_ROOM' | 'PER_PERSON' | 'PER_VEHICLE';
  readonly note: string;
}

export interface RoomsOverviewData {
  readonly houses: readonly BoardingHouse[];
  readonly rooms: readonly RoomItem[];
  readonly tariffs: readonly ServiceTariff[];
}
