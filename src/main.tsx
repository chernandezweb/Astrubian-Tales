const CURRENT_VERSION = 'astrubian_tales_v3';
try {
  if (localStorage.getItem('app_version') !== CURRENT_VERSION) {
    if ('caches' in window) {
      caches.keys().then((names) => {
        Promise.all(names.map(name => caches.delete(name))).catch(() => {}).finally(() => {
          if ('serviceWorker' in navigator) {
            navigator.serviceWorker.getRegistrations().then((registrations) => {
              Promise.all(registrations.map(r => r.unregister())).catch(() => {}).finally(() => {
                localStorage.setItem('app_version', CURRENT_VERSION);
                (window as any).location.reload();
              });
            });
          } else {
            localStorage.setItem('app_version', CURRENT_VERSION);
            (window as any).location.reload();
          }
        });
      });
    } else {
      localStorage.setItem('app_version', CURRENT_VERSION);
      (window as any).location.reload();
    }
  }
} catch (e) {
  console.error("Cache purge failed:", e);
}

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import './index.css'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary scope="App">
      <App />
      <Analytics />
    </ErrorBoundary>
  </StrictMode>,
)
