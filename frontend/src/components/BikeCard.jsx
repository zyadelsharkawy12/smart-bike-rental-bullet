// frontend/src/components/BikeCard.jsx
// One bike in the Bikes page (US-006, Adel). Shows the bike's ID, model, brand,
// status, station and, when asked, its QR code information.

import { useState } from 'react';
import { Link } from 'react-router-dom';

// Team design colors (from the M4 task list)
const COLORS = {
  gold: '#B8812A',
  red: '#C8282B',
  surface: '#F7F5F0',
  ink: '#111111',
};

// How each status from the database (bikes.bike_status) is shown
const STATUS_STYLES = {
  available: { label: 'Available', background: COLORS.gold, color: '#FFFFFF' },
  rented: { label: 'On a ride', background: COLORS.ink, color: '#FFFFFF' },
  maintenance: { label: 'Maintenance', background: COLORS.red, color: '#FFFFFF' },
};

const styles = {
  card: {
    background: '#FFFFFF',
    border: '1px solid #E4DFD3',
    borderRadius: 12,
    padding: 16,
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    color: COLORS.ink,
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  bikeId: { fontSize: 13, color: '#6B6B6B', margin: 0 },
  model: { fontSize: 18, fontWeight: 700, margin: 0 },
  brand: { fontSize: 14, color: '#6B6B6B', margin: 0 },
  badge: {
    fontSize: 12,
    fontWeight: 700,
    padding: '4px 10px',
    borderRadius: 999,
    whiteSpace: 'nowrap',
  },
  row: { display: 'flex', justifyContent: 'space-between', fontSize: 14, gap: 8 },
  rowLabel: { color: '#6B6B6B' },
  unlockButton: {
    display: 'block',
    textAlign: 'center',
    background: COLORS.gold,
    color: '#FFFFFF',
    borderRadius: 8,
    padding: '10px 12px',
    fontSize: 14,
    fontWeight: 700,
    textDecoration: 'none',
  },
  qrButton: {
    alignSelf: 'flex-start',
    background: 'transparent',
    border: `1px solid ${COLORS.gold}`,
    color: COLORS.gold,
    borderRadius: 8,
    padding: '6px 12px',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
  },
  qrBox: {
    background: COLORS.surface,
    borderRadius: 8,
    padding: 10,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  qrCode: {
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: 12,
    wordBreak: 'break-all',
  },
  copyButton: {
    background: COLORS.ink,
    color: '#FFFFFF',
    border: 'none',
    borderRadius: 6,
    padding: '4px 10px',
    fontSize: 12,
    cursor: 'pointer',
    flexShrink: 0,
  },
};

function formatTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString();
}

export default function BikeCard({ bike }) {
  const [showQr, setShowQr] = useState(false);
  const [copied, setCopied] = useState(false);

  const status = STATUS_STYLES[bike.bike_status] || {
    label: bike.bike_status || 'Unknown',
    background: '#9A9A9A',
    color: '#FFFFFF',
  };

  // A rented bike has no station (station_id is NULL while it is being ridden)
  const location = bike.station_name
    || (bike.bike_status === 'rented' ? 'On a ride' : 'Not at a station');

  async function copyQr() {
    try {
      await navigator.clipboard.writeText(bike.qr_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <article style={styles.card} aria-label={`Bike ${bike.bike_id}`}>
      <div style={styles.header}>
        <p style={styles.bikeId}>Bike #{bike.bike_id}</p>
        <span style={{ ...styles.badge, background: status.background, color: status.color }}>
          {status.label}
        </span>
      </div>

      <div>
        <h3 style={styles.model}>{bike.model}</h3>
        {bike.brand && <p style={styles.brand}>{bike.brand}</p>}
      </div>

      <div style={styles.row}>
        <span style={styles.rowLabel}>Station</span>
        <span>{location}</span>
      </div>
      <div style={styles.row}>
        <span style={styles.rowLabel}>Last updated</span>
        <span>{formatTime(bike.updated_at)}</span>
      </div>

      {/* Opens Kenzy's unlock page (US-008), only for bikes that can be rented */}
      {bike.bike_status === 'available' && (
        <Link
          to={`/unlock/${bike.bike_id}`}
          style={styles.unlockButton}
          aria-label={`Unlock bike ${bike.bike_id}`}
        >
          Unlock
        </Link>
      )}

      {bike.qr_code && (
        <>
          <button
            type="button"
            style={styles.qrButton}
            onClick={() => setShowQr((open) => !open)}
            aria-expanded={showQr}
          >
            {showQr ? 'Hide QR info' : 'Show QR info'}
          </button>

          {showQr && (
            <div style={styles.qrBox}>
              <span style={styles.qrCode}>{bike.qr_code}</span>
              <button type="button" style={styles.copyButton} onClick={copyQr}>
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          )}
        </>
      )}
    </article>
  );
}
