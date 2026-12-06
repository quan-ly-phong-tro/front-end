import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getCurrentAccount, type LoginResponse } from '@/shared/api/auth';
import { readSession, SESSION_EXPIRED_EVENT, storeSession, type AccessSession } from '@/shared/api/session';
import { RoleContext } from '@/shared/hooks/useRole';

function accountKey(session: AccessSession | null) {
  return ['auth', 'account', session?.expiresAt] as const;
}

export function RoleProvider({ children }: { readonly children: ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<AccessSession | null>(readSession);
  const currentAccount = useQuery({
    queryKey: accountKey(session),
    queryFn: ({ signal }) => getCurrentAccount(signal),
    enabled: session !== null,
    retry: false,
    staleTime: Infinity,
  });

  const endSession = useCallback(() => {
    storeSession(null);
    setSession(null);
    queryClient.clear();
  }, [queryClient]);

  const startSession = useCallback((response: LoginResponse) => {
    const next = { accessToken: response.accessToken, expiresAt: Date.now() + response.expiresIn * 1000 };
    storeSession(next);
    queryClient.clear();
    queryClient.setQueryData(accountKey(next), response.account);
    setSession(next);
  }, [queryClient]);

  useEffect(() => {
    window.addEventListener(SESSION_EXPIRED_EVENT, endSession);
    const timer = session ? window.setTimeout(endSession, Math.max(0, session.expiresAt - Date.now())) : null;
    return () => {
      window.removeEventListener(SESSION_EXPIRED_EVENT, endSession);
      if (timer !== null) {
        window.clearTimeout(timer);
      }
    };
  }, [endSession, session]);

  const account = session ? currentAccount.data ?? null : null;
  return (
    <RoleContext.Provider value={{
      account,
      isChecking: session !== null && currentAccount.isPending,
      sessionError: session ? currentAccount.error : null,
      canManageOperations: account?.role === 'LANDLORD',
      startSession,
      endSession,
      retrySession: () => { void currentAccount.refetch(); },
    }}>
      {children}
    </RoleContext.Provider>
  );
}
