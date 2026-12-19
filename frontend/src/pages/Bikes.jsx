// frontend/src/pages/Bikes.jsx
// Bikes page (US-006, Adel): lists the bikes from GET /api/bikes with their
// status, lets the rider filter and search, and refreshes availability.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import api from '../api/client';
import BikeCard from '../components/BikeCard';

// Team design colors (from the M4 task list)
const COLORS = {
  gold: '#B8812A',
  red: '#C8282B',
  surface: '#F7F5F0',
  ink: '#111111',
};

// Bike statuses allowed by the backend (bikes.bike_status)
const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'available', label: 'Available' },
  { value: 'rented', label: 'On a ride' },
  { value: 'maintenance', label: 'Maintenance' },
];

// How often the list refreshes by itself while the page is open
const AUTO_REFRESH_MS = 30000;

const styles = {
  page: {
    background: COLORS.surface,
    minHeight: '100%',
    padding: '24px 16px',
    color: COLORS.ink,
  },
  container: { maxWidth: 1100, margin: '0 auto' },
  header: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  title: { fontSize: 28, fontWeight: 800, margin: 0 },
  subtitle: { fontSize: 14, color: '#6B6B6B', margin: '4px 0 0' },
  refreshButton: {
    background: COLORS.gold,
    color: '#FFFFFF',
    border: 'none',
    borderRadius: 8,
    padding: '10px 18px',
    fontSize: 14,
    fontWeight: 700,
    cursor: 'pointer',
  },
  summary: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  summaryItem: {
    background: '#FFFFFF',
    border: '1px solid #E4DFD3',
    borderRadius: 10,
    padding: '10px 16px',
    minWidth: 120,
  },
  summaryNumber: { fontSize: 22, fontWeight: 800, margin: 0 },
  summaryLabel: { fontSize: 13, color: '#6B6B6B', margin: 0 },
  controls: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  filterButton: {
    border: `1px solid ${COLORS.ink}`,
    borderRadius: 999,
    padding: '6px 14px',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
  },
  search: {
    flex: '1 1 220px',
    minWidth: 180,
    padding: '8px 12px',
    borderRadius: 8,
    border: '1px solid #CFC8B8',
    fontSize: 14,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
    gap: 16,
  },
  message: {
    background: '#FFFFFF',
    border: '1px solid #E4DFD3',
    borderRadius: 12,
    padding: 24,
    textAlign: 'center',
  },
  error: {
    background: '#FBEAEA',
    border: `1px solid ${COLORS.red}`,
    color: COLORS.red,
    borderRadius: 10,
    padding: '12px 16px',
    marginBottom: 16,
  },
};

// Works whether api/client.js returns an axios-style response ({ data })
// or the parsed JSON directly.
function toBikeList(response) {
  const body = response && Object.prototype.hasOwnProperty.call(response, 'data')
    ? response.data
    : response;
  return Array.isArray(body) ? body : [];
}

// Turns a failed request into a message for the rider
function errorMessage(err) {
  const status = err?.response?.status ?? err?.status;
  if (status === 401) return 'Your session has ended. Please log in again.';
  if (status === 403) return 'You do not have permission to view bikes.';
  if (status === 400) {
    return err?.response?.data?.message || 'The bike filter is not valid.';
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return 'You are offline. Showing the last loaded bikes.';
  }
  return 'Could not load the bikes. Please try again.';
}

export default function Bikes() {
  const [bikes, setBikes] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);

  // Only the newest request may update the page (avoids old answers
  // overwriting newer ones when the rider changes filters quickly)
  const requestId = useRef(0);

  // State only changes after the request finishes, so this is safe to call
  // from useEffect. Loading/refreshing flags are set by the click handlers.
  const loadBikes = useCallback(async () => {
    const id = ++requestId.current;

    try {
      const params = statusFilter ? { status: statusFilter } : {};
      const response = await api.get('/bikes', { params });
      if (id !== requestId.current) return;
      setBikes(toBikeList(response));
      setError('');
      setLastUpdated(new Date());
    } catch (err) {
      if (id !== requestId.current) return;
      setError(errorMessage(err));
    } finally {
      if (id === requestId.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [statusFilter]);

  // Load when the page opens and whenever the status filter changes
  // CHANGED: the call runs a moment later, so no state is set directly in the effect
  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) loadBikes();
    });
    return () => {
      cancelled = true;
    };
  }, [loadBikes]);

  // Refresh availability every 30 seconds, but only while the tab is visible
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') loadBikes();
    }, AUTO_REFRESH_MS);
    return () => clearInterval(timer);
  }, [loadBikes]);

  // Search by bike ID, model, brand, station or QR code (in the browser)
  const visibleBikes = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return bikes;
    return bikes.filter((bike) => [
      bike.bike_id,
      bike.model,
      bike.brand,
      bike.station_name,
      bike.qr_code,
    ].some((value) => value != null && String(value).toLowerCase().includes(term)));
  }, [bikes, search]);

  const counts = useMemo(() => ({
    available: bikes.filter((b) => b.bike_status === 'available').length,
    rented: bikes.filter((b) => b.bike_status === 'rented').length,
    maintenance: bikes.filter((b) => b.bike_status === 'maintenance').length,
  }), [bikes]);

  return (
    <main style={styles.page}>
      <div style={styles.container}>
        <header style={styles.header}>
          <div>
            <h1 style={styles.title}>Bikes</h1>
            <p style={styles.subtitle} aria-live="polite">
              {lastUpdated
                ? `Last updated ${lastUpdated.toLocaleTimeString()} · refreshes every 30 seconds`
                : 'Loading bikes…'}
            </p>
          </div>
          <button
            type="button"
            style={{ ...styles.refreshButton, opacity: refreshing || loading ? 0.7 : 1 }}
            onClick={() => {
              setRefreshing(true);
              loadBikes();
            }}
            disabled={refreshing || loading}
          >
            {refreshing ? 'Refreshing…' : 'Refresh'}
          </button>
        </header>

        {!statusFilter && (
          <section style={styles.summary} aria-label="Bike availability">
            <div style={styles.summaryItem}>
              <p style={{ ...styles.summaryNumber, color: COLORS.gold }}>{counts.available}</p>
              <p style={styles.summaryLabel}>Available</p>
            </div>
            <div style={styles.summaryItem}>
              <p style={styles.summaryNumber}>{counts.rented}</p>
              <p style={styles.summaryLabel}>On a ride</p>
            </div>
            <div style={styles.summaryItem}>
              <p style={{ ...styles.summaryNumber, color: COLORS.red }}>{counts.maintenance}</p>
              <p style={styles.summaryLabel}>Maintenance</p>
            </div>
          </section>
        )}

        <div style={styles.controls}>
          {STATUS_FILTERS.map((filter) => {
            const active = statusFilter === filter.value;
            return (
              <button
                key={filter.label}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  if (filter.value === statusFilter) return;
                  setLoading(true);
                  setStatusFilter(filter.value);
                }}
                style={{
                  ...styles.filterButton,
                  background: active ? COLORS.ink : '#FFFFFF',
                  color: active ? '#FFFFFF' : COLORS.ink,
                }}
              >
                {filter.label}
              </button>
            );
          })}
          <input
            type="search"
            placeholder="Search by ID, model, brand, station or QR"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={styles.search}
            aria-label="Search bikes"
          />
        </div>

        {error && <div style={styles.error} role="alert">{error}</div>}

        {loading && bikes.length === 0 ? (
          <div style={styles.message}>Loading bikes…</div>
        ) : visibleBikes.length === 0 ? (
          <div style={styles.message}>
            {search ? 'No bikes match your search.' : 'No bikes to show.'}
          </div>
        ) : (
          <section style={styles.grid} aria-label="Bike list">
            {visibleBikes.map((bike) => (
              <BikeCard key={bike.bike_id} bike={bike} />
            ))}
          </section>
        )}
      </div>
    </main>
  );
}
