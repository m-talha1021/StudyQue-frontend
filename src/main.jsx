import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import ErrorBoundary from './ErrorBoundary.jsx'
import { ToastHost } from './toast.jsx'
import { setupPwaInstall } from './pwaInstall.js'
import { firebaseConfigError, missingFirebaseConfig } from './firebase.js'

// Google Analytics 4: loaded ONLY when VITE_GA_MEASUREMENT_ID is set.
// No measurement ID is hardcoded; without the env var this is a no-op.
function initAnalytics() {
  const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID;
  if (!measurementId || typeof document === 'undefined') return;
  try {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.appendChild(script);
    window.dataLayer = window.dataLayer || [];
    const gtag = (...args) => window.dataLayer.push(args);
    window.gtag = gtag;
    gtag('js', new Date());
    gtag('config', measurementId);
  } catch {
    // Analytics must never break the app.
  }
}

// Defer analytics until the browser is idle so it never competes
// with first paint.
if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
  window.requestIdleCallback(() => initAnalytics(), { timeout: 4000 })
} else if (typeof window !== 'undefined') {
  window.addEventListener('load', () => setTimeout(initAnalytics, 1500), { once: true })
}

// Service worker + mobile-only install: setupPwaInstall registers the worker on mobile
// only (so the app is installable there) and removes it on desktop (so Chrome stops.
setupPwaInstall()

// Shown instead of the app when Firebase env vars are missing, so a
// misconfigured deploy shows what to fix instead of a blank page.
function FirebaseSetupNeeded() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#1e1b4b',
        color: '#ffffff',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        padding: '24px',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ maxWidth: '520px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '28px', margin: '0 0 12px' }}>Setup needed</h1>
        <p style={{ fontSize: '16px', lineHeight: 1.6, opacity: 0.9 }}>
          StudyQue is not configured yet. The following environment
          variables are missing — set them in Vercel (Project Settings →
          Environment Variables) and redeploy:
        </p>
        <ul
          style={{
            listStyle: 'none',
            padding: 0,
            margin: '16px 0',
            textAlign: 'left',
            display: 'inline-block',
          }}
        >
          {missingFirebaseConfig.map((name) => (
            <li
              key={name}
              style={{
                fontFamily: 'monospace',
                fontSize: '15px',
                background: 'rgba(255,255,255,0.12)',
                borderRadius: '6px',
                padding: '8px 12px',
                marginBottom: '8px',
              }}
            >
              {name}
            </li>
          ))}
        </ul>
        <p style={{ fontSize: '14px', opacity: 0.7 }}>
          {firebaseConfigError}
        </p>
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <svg width="0" height="0" aria-hidden="true" style={{position:"absolute"}}>
      <defs><filter id="sq-cutout" colorInterpolationFilters="sRGB">
        <feComponentTransfer><feFuncA type="table" tableValues="0 0 0 0.05 0.6 1 1 1 1 1 1"/></feComponentTransfer>
      </filter></defs>
    </svg>
    <ErrorBoundary>
      {firebaseConfigError ? <FirebaseSetupNeeded /> : <App />}
      <ToastHost />
    </ErrorBoundary>
  </StrictMode>,
)

// The boot overlay is removed by App once auth resolves (single
// splash, no flip). Only clear it here for the setup-error screen;
// the inline 8s failsafe in index.html covers any other hang.
if (firebaseConfigError) {
  document.getElementById('boot-overlay')?.remove()
}
