import type { UserRole } from '@/shared/api/types';

export const roleHome: Readonly<Record<UserRole, string>> = {
  ADMIN: '/admin',
  LANDLORD: '/landlord',
  TENANT: '/tenant/contracts',
};
