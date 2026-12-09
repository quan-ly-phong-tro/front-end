import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, Navigate } from 'react-router';
import { LegacyWorkspaceRoute, RequireRole } from '@/app/authRoutes';
import { AppLayout } from '@/shared/components/AppLayout';
import { NotFoundPage, RouteFallback } from '@/shared/components/RouteStatus';
import { TenantLayout } from '@/shared/components/TenantLayout';

const HomePage = lazy(() =>
  import('@/features/home/HomePage').then((m) => ({ default: m.HomePage })),
);
const LoginPage = lazy(() =>
  import('@/features/auth/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const AdminPage = lazy(() =>
  import('@/features/admin/AdminPage').then((m) => ({ default: m.AdminPage })),
);
const DashboardPage = lazy(() =>
  import('@/features/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const RoomsPage = lazy(() =>
  import('@/features/rooms/RoomsPage').then((m) => ({ default: m.RoomsPage })),
);
const ContractsPage = lazy(() =>
  import('@/features/contracts/ContractsPage').then((m) => ({ default: m.ContractsPage })),
);
const BillsPage = lazy(() =>
  import('@/features/bills/BillsPage').then((m) => ({ default: m.BillsPage })),
);

const TenantBillsPage = lazy(() =>
  import('@/features/bills/TenantBillsPage').then((m) => ({ default: m.TenantBillsPage })),
);

function withSuspense(node: ReactNode) {
  return <Suspense fallback={<RouteFallback />}>{node}</Suspense>;
}

export const router = createBrowserRouter([
  { path: '/', element: withSuspense(<HomePage />) },
  { path: '/login', element: withSuspense(<LoginPage />) },
  {
    path: '/admin',
    element: <RequireRole role="ADMIN"><AppLayout role="ADMIN" /></RequireRole>,
    children: [{ index: true, element: withSuspense(<AdminPage />) }],
  },
  {
    path: '/landlord',
    element: <RequireRole role="LANDLORD"><AppLayout role="LANDLORD" /></RequireRole>,
    children: [
      { index: true, element: withSuspense(<DashboardPage />) },
      { path: 'rooms', element: withSuspense(<RoomsPage />) },
      { path: 'contracts', element: withSuspense(<ContractsPage />) },
      { path: 'bills', element: withSuspense(<BillsPage />) },
    ],
  },
  {
    path: '/tenant',
    element: <RequireRole role="TENANT"><TenantLayout /></RequireRole>,
    children: [
      { index: true, element: <Navigate to="contracts" replace /> },
      { path: 'contracts', element: withSuspense(<ContractsPage />) },
      { path: 'bills', element: withSuspense(<TenantBillsPage />) },
    ],
  },
  { path: '/rooms', element: <LegacyWorkspaceRoute page="rooms" /> },
  { path: '/contracts', element: <LegacyWorkspaceRoute page="contracts" /> },
  { path: '/bills', element: <LegacyWorkspaceRoute page="bills" /> },
  { path: '*', element: <NotFoundPage /> },
]);
