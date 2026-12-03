import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Global safeguard for sandboxed iframe environments (pointer-lock & cross-origin safety)
window.addEventListener('unhandledrejection', (event) => {
  try {
    const reasonStr = String(event?.reason || '');
    if (
      event?.reason?.name === 'SecurityError' ||
      event?.reason?.name === 'NotAllowedError' ||
      reasonStr.includes('SecurityError') ||
      reasonStr.includes('cross-origin') ||
      reasonStr.includes('pointer-lock')
    ) {
      event.preventDefault();
    }
  } catch {
    // Prevent cross-origin property access throws
  }
});

window.addEventListener('error', (event) => {
  try {
    const msg = String(event?.message || '');
    if (msg.includes('cross-origin') || msg.includes('$$typeof') || msg.includes('SecurityError')) {
      event.preventDefault();
    }
  } catch {
    // Ignore
  }
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
