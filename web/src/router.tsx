import type { RouteObject } from 'react-router';
import Layout from './components/Layout.tsx';
import ItemsPage from './pages/ItemsPage.tsx';
import NotFoundPage from './pages/NotFoundPage.tsx';

export const routes: RouteObject[] = [
  {
    path: '/',
    Component: Layout,
    HydrateFallback: () => <p role="status">Chargement...</p>,
    children: [
      { index: true, Component: ItemsPage },
      { path: 'items/:itemId', lazy: () => import('./pages/ItemDetailPage.tsx').then((m) => ({ Component: m.default })) },
      { path: 'loans', lazy: () => import('./pages/LoansPage.tsx').then((m) => ({ Component: m.default })) },
      { path: 'login', lazy: () => import('./pages/LoginPage.tsx').then((m) => ({ Component: m.default })) },
      { path: '*', Component: NotFoundPage },
    ],
  },
];
