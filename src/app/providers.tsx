import '@ant-design/v5-patch-for-react-19';
import type { ReactNode } from 'react';
import { StyleProvider } from '@ant-design/cssinjs';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { App as AntdApp, ConfigProvider } from 'antd';
import viVN from 'antd/locale/vi_VN';
import dayjs from 'dayjs';
import 'dayjs/locale/vi';
import { troVietTheme } from '@/app/theme';
import { RoleProvider } from '@/shared/hooks/RoleProvider';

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

export function AppProviders({ children }: { readonly children: ReactNode }) {
  return (
    <StyleProvider layer>
      <ConfigProvider locale={viVN} theme={troVietTheme}>
        <AntdApp>
          <QueryClientProvider client={queryClient}>
            <RoleProvider>{children}</RoleProvider>
          </QueryClientProvider>
        </AntdApp>
      </ConfigProvider>
    </StyleProvider>
  );
}
