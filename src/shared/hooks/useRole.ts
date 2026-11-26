import { createContext, useContext } from 'react';
import type { ActiveUserProfile, UserRole } from '@/shared/api/types';

export const ROLE_PROFILES: Readonly<Record<UserRole, ActiveUserProfile>> = {
  LANDLORD: {
    id: 'usr-landlord-01',
    fullName: 'Nguyễn Minh Hoàng',
    phone: '0908 421 890',
    role: 'LANDLORD',
    roleLabel: 'Chủ trọ',
    propertyScope: 'Toàn hệ thống (3 khu trọ)',
    initials: 'NH',
  },
  MANAGER: {
    id: 'usr-manager-02',
    fullName: 'Trần Thị Thu Hà',
    phone: '0932 615 204',
    role: 'MANAGER',
    roleLabel: 'Quản lý khu',
    propertyScope: 'Khu An Phú • TP. Thủ Đức',
    initials: 'TH',
  },
  TENANT: {
    id: 'usr-tenant-18',
    fullName: 'Lê Quốc Bảo',
    phone: '0971 884 312',
    role: 'TENANT',
    roleLabel: 'Khách thuê',
    propertyScope: 'Phòng P.204 • Khu An Phú',
    initials: 'LB',
  },
};

export interface RoleContextValue {
  readonly role: UserRole;
  readonly profile: ActiveUserProfile;
  readonly setRole: (role: UserRole) => void;
  readonly canManageOperations: boolean;
  readonly canConfigurePricing: boolean;
}

export const RoleContext = createContext<RoleContextValue | null>(null);

export function useRole(): RoleContextValue {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error('useRole phải được sử dụng bên trong RoleProvider.');
  }
  return context;
}
