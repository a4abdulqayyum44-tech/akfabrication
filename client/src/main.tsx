import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, Link, RouterProvider } from 'react-router';
import './index.css';
import Site from './site/Site';

const NotFound = () => (
  <main className="grid min-h-dvh place-content-center gap-3 p-6 text-center">
    <h1 className="text-3xl font-semibold">Page not found</h1>
    <Link className="underline" to="/">Go to the home page</Link>
  </main>
);

const router = createBrowserRouter([
  // One shared layout, so moving between pages does not reload the content.
  { element: <Site />, children: [{ path: '/' }, { path: '/about' }, { path: '/services' }] },
  // Loaded separately so visitors never download the admin code.
  { path: '/admin/*', lazy: async () => ({ Component: (await import('./admin/Admin')).default }), HydrateFallback: () => null },
  { path: '*', element: <NotFound /> },
]);

createRoot(document.getElementById('root')!).render(<StrictMode><RouterProvider router={router} /></StrictMode>);
