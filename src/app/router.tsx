import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter } from 'react-router';
import { AppLayout } from '@/shared/components/AppLayout';
import { NotFoundPage, RouteFallback } from '@/shared/components/RouteStatus';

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
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: withSuspense(<DashboardPage />) },
      { path: 'rooms', element: withSuspense(<RoomsPage />) },
      { path: 'contracts', element: withSuspense(<ContractsPage />) },
      { path: 'bills', element: withSuspense(<BillsPage />) },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
