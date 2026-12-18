// src/components/OfflineBanner.jsx
// Shows "You are offline. Showing saved data." only while the user is offline.
// Usage (Milestone 4 brief, Prompt 4): put <OfflineBanner /> in App.jsx above the routes.

import { useEffect, useState } from 'react';

export default function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(() => !navigator.onLine);

  useEffect(() => {
    const goOffline = () => setIsOffline(true);
    const goOnline = () => setIsOffline(false);

    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="offline-banner"
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 9999,
        padding: '10px 16px',
        textAlign: 'center',
        fontWeight: 600,
        fontSize: '0.95rem',
        color: '#FFFFFF',
        background: '#C8282B', // team Red
      }}
    >
      You are offline. Showing saved data.
    </div>
  );
}
