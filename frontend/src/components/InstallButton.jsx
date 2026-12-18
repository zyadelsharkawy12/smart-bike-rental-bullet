// src/components/InstallButton.jsx
// "Install app" button for the PWA.
// - Android / Chrome / Edge: uses the browser's install prompt (beforeinstallprompt).
// - iPhone / iPad (Safari has no install prompt): shows how to use "Add to Home Screen".
// - Hidden when the app is already installed.
// Usage: put <InstallButton /> in the navbar or home page.

import { useEffect, useState } from 'react';

const COLORS = { gold: '#B8812A', surface: '#F7F5F0', ink: '#111111', white: '#FFFFFF' };

const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

const isIOS = () =>
  /iphone|ipad|ipod/i.test(window.navigator.userAgent) ||
  (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1); // iPadOS

export default function InstallButton() {
  const [installEvent, setInstallEvent] = useState(null);
  const [installed, setInstalled] = useState(isStandalone);
  const [showIOSHelp, setShowIOSHelp] = useState(false);

  useEffect(() => {
    const handleBeforeInstall = (event) => {
      event.preventDefault();        // stop the browser's mini-bar; we show our own button
      setInstallEvent(event);
    };
    const handleInstalled = () => {
      setInstalled(true);
      setInstallEvent(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  if (installed) return null;

  const ios = isIOS();
  if (!installEvent && !ios) return null; // browser can't install right now

  const handleClick = async () => {
    if (installEvent) {
      installEvent.prompt();
      const { outcome } = await installEvent.userChoice; // 'accepted' or 'dismissed'
      if (outcome === 'accepted') setInstalled(true);
      setInstallEvent(null); // the prompt can only be used once
    } else {
      setShowIOSHelp((open) => !open);
    }
  };

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <button
        type="button"
        onClick={handleClick}
        data-testid="install-button"
        style={{
          background: COLORS.gold,
          color: COLORS.white,
          border: 'none',
          borderRadius: 10,
          padding: '10px 18px',
          fontSize: '0.95rem',
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        Install app
      </button>

      {showIOSHelp && (
        <div
          role="dialog"
          style={{
            position: 'absolute',
            top: '110%',
            right: 0,
            width: 240,
            padding: 12,
            borderRadius: 10,
            background: COLORS.surface,
            color: COLORS.ink,
            border: `1px solid ${COLORS.gold}`,
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            fontSize: '0.9rem',
            lineHeight: 1.4,
            zIndex: 1000,
          }}
        >
          To install on iPhone: tap the <strong>Share</strong> button in Safari, then choose{' '}
          <strong>Add to Home Screen</strong>.
        </div>
      )}
    </div>
  );
}
