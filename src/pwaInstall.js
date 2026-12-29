// PWA install: StudyQue installs on MOBILE only. Muhammad wants the hero "Install.

let deferredPrompt = null;

export function isMobileDevice() {
  if (typeof navigator === 'undefined') return false;
  // Chromium's own mobile flag is the cleanest signal when present.
  if (
    navigator.userAgentData &&
    typeof navigator.userAgentData.mobile === 'boolean'
  ) {
    return navigator.userAgentData.mobile;
  }
  const ua = navigator.userAgent || '';
  // iPadOS 13+ reports a desktop Mac UA, so touch points identify it.
  if (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) {
    return true;
  }
  return /Android|iPhone|iPad|iPod/i.test(ua);
}

export function isIosDevice() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  if (/iPhone|iPad|iPod/i.test(ua)) return true;
  return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
}

export function isStandalone() {
  if (typeof window === 'undefined') return false;
  if (
    window.matchMedia &&
    window.matchMedia('(display-mode: standalone)').matches
  ) {
    return true;
  }
  // iOS "Add to Home Screen" web clips.
  return window.navigator.standalone === true;
}

export function getDeferredInstallPrompt() {
  return deferredPrompt;
}

export function clearDeferredInstallPrompt() {
  deferredPrompt = null;
}

export function setupPwaInstall() {
  if (typeof window === 'undefined') return;
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    // Only ever hold the prompt on mobile; desktop never installs.
    if (isMobileDevice()) deferredPrompt = event;
  });
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
  });

  // Service worker: the worker itself is deliberately conservative — hashed /assets/ files
  // cache-first, page loads network-first, API calls never cached.
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  if (isMobileDevice()) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Offline support is a bonus; never break the app for it.
      });
    });
  } else if (navigator.serviceWorker.getRegistrations) {
    // Desktop: drop any worker registered by an earlier visit, so
    // the site stops being installable here (the omnibox install
    // icon goes away once the worker is gone, after a reload).
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => {
        regs.forEach((reg) => reg.unregister().catch(() => {}));
      })
      .catch(() => {});
  }
}
