import '@fontsource-variable/space-grotesk';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastProvider } from './components/Toast';
import { markSlowGraphics } from './platform/graphics';
import { holdsStill } from './platform/motion';
import { isNative } from './platform/native';
import { installPressFeedback } from './platform/pressFeedback';
import { startServiceWorker } from './platform/updates';
import { losesData, parseData } from './state/model';
import { backupRaw, loadRaw } from './state/storage';
import { StoreProvider } from './state/store';
import './styles/app.css';

const lang = navigator.language?.toLowerCase().startsWith('hi') ? 'hi' : 'en';
const stored = await loadRaw().catch(() => null);
const data = parseData(stored, lang);
// Keep a copy of anything that cannot be read before the app saves over it.
if (losesData(stored, data)) await backupRaw(stored!).catch(() => {});

// Before the first render, so a still page never starts moving.
document.documentElement.dataset.motion = holdsStill(data.settings.motion) ? 'reduced' : 'full';
if (isNative) document.documentElement.dataset.native = 'true';
markSlowGraphics();
installPressFeedback();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <StoreProvider initial={data}>
        <ToastProvider>
          <App />
        </ToastProvider>
      </StoreProvider>
    </ErrorBoundary>
  </StrictMode>,
);

// The service worker gives the web build offline support; the Android app already ships its files.
if (!isNative) startServiceWorker();
