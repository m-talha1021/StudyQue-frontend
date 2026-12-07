// PWA install (Round 167, 2026-12-07): StudyQue installs on MOBILE
// only. Muhammad wants the hero "Install .apk" button to install the
// app on a phone, never on desktop — and Chrome's own install button
// (the omnibox install icon) gone on desktop too.
//
// How that is enforced: a site is only installable when it has a
// manifest AND a registered service worker. So the service worker is
// registered on mobile only; on desktop any old registration is
// removed, which makes the site not installable there — no
// beforeinstallprompt event and no omnibox install icon, and the
// hero install button is not rendered at all.
//
// The deferred beforeinstallprompt event is captured here (it fires
// at page load, before React renders) and held until the user taps
// the install button, which is the user gesture prompt() needs.
// preventDefault() stops Chrome's automatic mini-infobar — the
// button drives the install. The user can still install from
// Chrome's menu; that path is the browser's, not the site's.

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

  // Service worker (Round 109): the worker itself is deliberately
  // conservative — hashed /assets/ files cache-first, page loads
  // network-first, API calls never cached — so a deploy is never
  // masked by a stale shell. Registered on mobile only (PROD only),
  // so the app is installable there and not on desktop.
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
