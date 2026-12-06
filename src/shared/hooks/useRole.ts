import { createContext, useContext } from 'react';
import type { Account, LoginResponse } from '@/shared/api/auth';

export interface RoleContextValue {
  readonly account: Account | null;
  readonly isChecking: boolean;
  readonly sessionError: Error | null;
  readonly canManageOperations: boolean;
  readonly startSession: (response: LoginResponse) => void;
  readonly endSession: () => void;
  readonly retrySession: () => void;
}

export const RoleContext = createContext<RoleContextValue | null>(null);

export function useRole(): RoleContextValue {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error('useRole phải được sử dụng bên trong RoleProvider.');
  }
  return context;
}
