import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter } from 'react-router';
import { LandlordOnly, RequireSession } from '@/app/authRoutes';
import { NotFoundPage, RouteFallback } from '@/shared/components/RouteStatus';

const LoginPage = lazy(() =>
  import('@/features/auth/LoginPage').then((m) => ({ default: m.LoginPage })),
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

function withSuspense(node: ReactNode) {
  return <Suspense fallback={<RouteFallback />}>{node}</Suspense>;
}

export const router = createBrowserRouter([
  { path: '/login', element: withSuspense(<LoginPage />) },
  {
    path: '/',
    element: <RequireSession />,
    children: [
      { index: true, element: withSuspense(<LandlordOnly><DashboardPage /></LandlordOnly>) },
      { path: 'rooms', element: withSuspense(<LandlordOnly><RoomsPage /></LandlordOnly>) },
      { path: 'contracts', element: withSuspense(<ContractsPage />) },
      { path: 'bills', element: withSuspense(<BillsPage />) },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
