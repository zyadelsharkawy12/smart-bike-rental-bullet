jsx
// src/pages/Unlock.jsx
// Milestone 4 – QR Code & Bike Unlock (Kenzy Ahmed)
// Route: /unlock/:bikeId   (opened from the Stations / Bikes page)
// API:   POST /api/bikes/:id/unlock   body { qr_payload }   ->   201 { rental, lock }
//
// The rider scans the QR code on the bike (or types the code printed under it).
// The page sends the code to the backend, which checks that it matches the bike,
// unlocks it and starts the rental. On success the Active Ride page (/ride) opens.
//
// If the page is opened without a bike id (/unlock), it finds the bike by its
// QR code first (GET /api/bikes), because the QR code does not contain the id.

import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/client';
import QRScanner from '../components/QRScanner';

const RIDE_PATH = '/ride';

export default function Unlock() {
  const { bikeId } = useParams();
  const navigate = useNavigate();
  const [mode, setMode] = useState('scan'); // 'scan' or 'manual'
  const [code, setCode] = useState(''); // manual entry text
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [online, setOnline] = useState(navigator.onLine);

  // Track the connection so the rider sees straight away that unlocking needs internet
  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener('online', up);
    window.addEventListener('offline', down);
    return () => {
      window.removeEventListener('online', up);
      window.removeEventListener('offline', down);
    };
  }, []);

  const unlock = useCallback(
    async (rawCode) => {
      const qrPayload = (rawCode || '').trim();
      setError('');
      if (!qrPayload) return setError('Enter the bike code first.');
      if (!navigator.onLine) return setError('No internet connection. Unlocking a bike needs internet.');

      setBusy(true);
      try {
        // Which bike? From the URL, or (if the page was opened without one) by its QR code
        let id = bikeId;
        if (!id) {
          const { data } = await api.get('/bikes');
          const bike = (Array.isArray(data) ? data : data?.bikes || data?.data || []).find(
            (b) => b.qr_code === qrPayload,
          );
          if (!bike)
            throw Object.assign(new Error('Invalid QR code'), {
              response: { status: 400, data: { message: 'Invalid QR code' } },
            });
          id = bike.bike_id;
        }

        const { data } = await api.post(`/bikes/${id}/unlock`, { qr_payload: qrPayload });

        // Keep the ride so the Active Ride page still has it after a page reload
        localStorage.setItem('activeRental', JSON.stringify(data.rental));
        navigate(RIDE_PATH, { replace: true, state: { rental: data.rental, bikeId: Number(id) } });
      } catch (err) {
        if (err.response?.status === 401) return; // api/client.js already sends the rider to /login
        setError(messageFor(err));
        setBusy(false);
      }
    },
    [bikeId, navigate],
  );

  return (
    <main className="unlock-page" style={styles.page}>
      <section style={styles.card}>
        <h1 style={styles.title}>Unlock bike{bikeId ? ` #${bikeId}` : ''}</h1>
        <p style={styles.subtitle}>Scan the QR code on the bike, or type the code printed under it.</p>

        {!online && (
          <div role="alert" style={styles.offline}>
            You are offline. Unlocking a bike needs an internet connection.
          </div>
        )}

        <div style={styles.tabs} role="tablist">
          <button
            role="tab"
            aria-selected={mode === 'scan'}
            style={tabStyle(mode === 'scan')}
            onClick={() => {
              setMode('scan');
              setError('');
            }}
            disabled={busy}
          >
            Scan QR code
          </button>
          <button
            role="tab"
            aria-selected={mode === 'manual'}
            style={tabStyle(mode === 'manual')}
            onClick={() => {
              setMode('manual');
              setError('');
            }}
            disabled={busy}
          >
            Enter code
          </button>
        </div>

        <QRScanner
          active={mode === 'scan'}
          paused={busy || !!error}
          onScan={unlock}
          onError={(msg) => {
            setError(msg);
            setMode('manual');
          }}
        />

        {mode === 'manual' && (
          <form
            style={styles.form}
            onSubmit={(e) => {
              e.preventDefault();
              unlock(code);
            }}
          >
            <label htmlFor="bike-code" style={styles.label}>
              Bike code
            </label>
            <input
              id="bike-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. BIKE-001"
              autoComplete="off"
              autoCapitalize="characters"
              style={styles.input}
              disabled={busy}
            />
            <button type="submit" style={primaryStyle(busy || !online)} disabled={busy || !online}>
              {busy ? 'Unlocking…' : 'Unlock bike'}
            </button>
          </form>
        )}

        {busy && mode === 'scan' && <p style={styles.status}>Unlocking…</p>}

        {error && (
          <div role="alert" style={styles.error}>
            <span>{error}</span>
            {mode === 'scan' && (
              <button style={styles.retry} onClick={() => setError('')}>
                Scan again
              </button>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

// The message shown to the rider for each kind of error
function messageFor(err) {
  if (!err.response) {
    // The request never reached the server
    return navigator.onLine
      ? 'Cannot reach the server. Check your connection and try again.'
      : 'No internet connection. Unlocking a bike needs internet.';
  }
  const status = err.response.status;
  const msg = err.response.data?.message || '';
  if (status === 400) return /qr/i.test(msg) ? 'Invalid QR code. This code does not belong to this bike.' : msg;
  if (status === 403) return 'Only rider accounts can unlock bikes.';
  if (status === 404) return 'Bike not found. Check the code and try again.';
  if (status === 409) {
    return /active rental/i.test(msg)
      ? 'You already have an active ride. End it before unlocking another bike.'
      : `This bike can’t be unlocked right now (${msg.replace(/^Bike is /, '')}). Choose another bike.`;
  }
  return 'Something went wrong. Please try again.';
}

// Colours come from styles/tokens.css; the values after the comma are used if a variable is missing
const C = {
  gold: 'var(--gold, #B8812A)',
  red: 'var(--red, #C8282B)',
  surface: 'var(--surface, #F7F5F0)',
  ink: 'var(--ink, #111111)',
};

const tabStyle = (active) => ({
  flex: 1,
  padding: '10px 0',
  border: 'none',
  borderRadius: 8,
  cursor: 'pointer',
  fontWeight: 600,
  fontSize: 15,
  background: active ? C.gold : 'transparent',
  color: active ? '#fff' : C.ink,
});

const primaryStyle = (disabled) => ({
  width: '100%',
  padding: '14px 0',
  border: 'none',
  borderRadius: 10,
  fontSize: 16,
  fontWeight: 700,
  color: '#fff',
  background: C.gold,
  opacity: disabled ? 0.55 : 1,
  cursor: disabled ? 'not-allowed' : 'pointer',
});

const styles = {
  page: {
    minHeight: '100vh',
    background: C.surface,
    display: 'flex',
    justifyContent: 'center',
    padding: '24px 16px',
    boxSizing: 'border-box',
  },
  card: { width: '100%', maxWidth: 440, color: C.ink },
  title: { margin: '0 0 4px', fontSize: 26 },
  subtitle: { margin: '0 0 16px', color: '#555', fontSize: 15 },
  offline: { background: C.ink, color: '#fff', padding: '10px 14px', borderRadius: 10, marginBottom: 14, fontSize: 14 },
  tabs: {
    display: 'flex',
    gap: 6,
    background: '#fff',
    padding: 4,
    borderRadius: 10,
    marginBottom: 16,
    border: '1px solid #e6e1d6',
  },
  form: { display: 'flex', flexDirection: 'column', gap: 10 },
  label: { fontWeight: 600, fontSize: 14 },
  input: {
    padding: '12px 14px',
    fontSize: 16,
    borderRadius: 10,
    border: '1px solid #d8d2c4',
    background: '#fff',
    color: C.ink,
  },
  status: { textAlign: 'center', marginTop: 12, color: C.gold, fontWeight: 600 },
  error: {
    marginTop: 16,
    padding: '12px 14px',
    borderRadius: 10,
    background: '#fbeaea',
    color: C.red,
    border: '1px solid #C8282B',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    fontSize: 14,
  },
  retry: {
    background: C.red,
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    padding: '8px 12px',
    cursor: 'pointer',
    fontWeight: 600,
    whiteSpace: 'nowrap',
  },
};
