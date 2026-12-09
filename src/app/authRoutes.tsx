import type { ReactNode } from 'react';
import { Navigate } from 'react-router';
import { roleHome } from '@/app/rolePaths';
import type { UserRole } from '@/shared/api/types';
import { RouteFallback } from '@/shared/components/RouteStatus';
import { useRole } from '@/shared/hooks/useRole';

interface RequireRoleProps {
  readonly role: UserRole;
  readonly children: ReactNode;
}

export function RequireRole({ role, children }: RequireRoleProps) {
  const { account, isChecking } = useRole();
  if (isChecking) return <RouteFallback />;
  if (!account) return <Navigate to="/login" replace />;

  return account.role === role ? children : <Navigate to={roleHome[account.role]} replace />;
}

export function LegacyWorkspaceRoute({ page }: { readonly page: 'rooms' | 'contracts' | 'bills' }) {
  const { account, isChecking } = useRole();
  if (isChecking) return <RouteFallback />;
  if (!account) return <Navigate to="/login" replace />;

  if (account.role === 'LANDLORD') return <Navigate to={`/landlord/${page}`} replace />;
  if (account.role === 'TENANT' && page !== 'rooms') return <Navigate to={`/tenant/${page}`} replace />;
  return <Navigate to={roleHome[account.role]} replace />;
}
