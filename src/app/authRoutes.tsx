import type { ReactNode } from 'react';
import { Navigate } from 'react-router';
import { AppLayout } from '@/shared/components/AppLayout';
import { RouteFallback } from '@/shared/components/RouteStatus';
import { useRole } from '@/shared/hooks/useRole';

export function RequireSession() {
  const { account, isChecking } = useRole();
  if (isChecking) {
    return <RouteFallback />;
  }
  return account ? <AppLayout /> : <Navigate to="/login" replace />;
}

export function LandlordOnly({ children }: { readonly children: ReactNode }) {
  const { canManageOperations } = useRole();
  return canManageOperations ? children : <Navigate to="/contracts" replace />;
}
