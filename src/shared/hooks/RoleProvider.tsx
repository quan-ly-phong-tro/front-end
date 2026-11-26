import { useCallback, useMemo, useState, type ReactNode } from 'react';
import type { UserRole } from '@/shared/api/types';
import { getStoredRole, setStoredRole } from '@/shared/api/httpClient';
import { ROLE_PROFILES, RoleContext, type RoleContextValue } from '@/shared/hooks/useRole';

export function RoleProvider({ children }: { readonly children: ReactNode }) {
  const [role, setRoleState] = useState<UserRole>(() => getStoredRole());

  const setRole = useCallback((nextRole: UserRole) => {
    setStoredRole(nextRole);
    setRoleState(nextRole);
  }, []);

  const value = useMemo<RoleContextValue>(
    () => ({
      role,
      profile: ROLE_PROFILES[role],
      setRole,
      canManageOperations: role === 'LANDLORD' || role === 'MANAGER',
      canConfigurePricing: role === 'LANDLORD',
    }),
    [role, setRole],
  );

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}
