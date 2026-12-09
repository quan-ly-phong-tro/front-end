import '@ant-design/v5-patch-for-react-19';
import { useMemo, type ReactNode } from 'react';
import { StyleProvider } from '@ant-design/cssinjs';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { App as AntdApp, ConfigProvider } from 'antd';
import viVN from 'antd/locale/vi_VN';
import dayjs from 'dayjs';
import 'dayjs/locale/vi';
import { createTroVietTheme } from '@/app/theme';
import { RoleProvider } from '@/shared/hooks/RoleProvider';
import { ThemeProvider } from '@/shared/hooks/ThemeProvider';
import { useTheme } from '@/shared/hooks/useTheme';

dayjs.locale('vi');

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});

function ThemedAppShell({ children }: { readonly children: ReactNode }) {
  const { theme } = useTheme();
  const antdTheme = useMemo(() => createTroVietTheme(theme), [theme]);

  return (
    <ConfigProvider locale={viVN} theme={antdTheme}>
      <AntdApp>
        <QueryClientProvider client={queryClient}>
          <RoleProvider>{children}</RoleProvider>
        </QueryClientProvider>
      </AntdApp>
    </ConfigProvider>
  );
}

export function AppProviders({ children }: { readonly children: ReactNode }) {
  return (
    <StyleProvider layer>
      <ThemeProvider>
        <ThemedAppShell>{children}</ThemedAppShell>
      </ThemeProvider>
    </StyleProvider>
  );
}
