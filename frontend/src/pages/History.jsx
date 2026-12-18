
import { useCallback, useEffect, useState } from "react";
import api from "../api/client";

const colors = {
  gold: "#B8812A",
  red: "#C8282B",
  surface: "#F7F5F0",
  ink: "#111111",
  muted: "#777777",
  border: "#E5E0D6",
  white: "#FFFFFF",
};

function formatDate(date) {
  if (!date) return "—";

  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime())
    ? "—"
    : parsed.toLocaleString();
}

function formatNumber(value, digits = 1) {
  const number = Number(value);

  return value === null || value === undefined || value === ""
    || !Number.isFinite(number)
    ? "—"
    : number.toLocaleString(undefined, {
        maximumFractionDigits: digits,
      });
}

function Stat({ label, value }) {
  return (
    <div style={{
      background: colors.surface,
      border: `1px solid ${colors.border}`,
      borderRadius: 10,
      padding: 14,
    }}>
      <strong style={{ fontSize: 18, display: "block" }}>
        {value}
      </strong>
      <span style={{ color: colors.muted, fontSize: 12 }}>
        {label}
      </span>
    </div>
  );
}

export default function History() {
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const loadHistory = useCallback(async (refresh = false) => {
    if (refresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const response = await api.get("/rentals/history");

      if (!Array.isArray(response.data)) {
        throw new Error("Unexpected ride history response.");
      }

      setRides(response.data);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not load your ride history. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

useEffect(() => {
  let cancelled = false;

  api.get("/rentals/history")
    .then((response) => {
      if (cancelled) return;

      if (!Array.isArray(response.data)) {
        throw new Error("Unexpected ride history response.");
      }

      setRides(response.data);
      setError("");
    })
    .catch((err) => {
      if (cancelled) return;

      setError(
        err.response?.data?.message ||
        "Could not load your ride history. Please try again."
      );
    })
    .finally(() => {
      if (!cancelled) setLoading(false);
    });

  return () => {
    cancelled = true;
  };
}, []);
  const styles = {
    page: {
      minHeight: "100vh",
      background: colors.surface,
      color: colors.ink,
      padding: "28px 18px 50px",
      fontFamily: "Arial, sans-serif",
    },
    container: {
      maxWidth: 1100,
      margin: "0 auto",
    },
    card: {
      background: colors.white,
      border: `1px solid ${colors.border}`,
      borderRadius: 14,
      padding: 20,
      marginBottom: 16,
    },
    button: {
      background: colors.gold,
      color: colors.white,
      border: "none",
      borderRadius: 8,
      padding: "11px 18px",
      fontWeight: 700,
      cursor: "pointer",
    },
  };

  return (
    <main style={styles.page}>
      <div style={styles.container}>

        <header style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 15,
          marginBottom: 25,
        }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 30 }}>
              Ride History
            </h1>
            <p style={{ color: colors.muted, marginTop: 7 }}>
              View your previous bike rentals.
            </p>
          </div>

          <button
            style={styles.button}
            onClick={() => loadHistory(true)}
            disabled={loading || refreshing}
          >
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </header>

        {error && (
          <div
            role="alert"
            style={{
              background: "#FBEAEA",
              color: colors.red,
              padding: 15,
              borderRadius: 10,
              marginBottom: 16,
            }}
          >
            {error}
            <button
              onClick={() => loadHistory()}
              style={{
                marginLeft: 12,
                border: 0,
                background: "transparent",
                color: colors.red,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div style={styles.card}>
            Loading your rides...
          </div>
        ) : rides.length === 0 ? (
          <div style={{
            ...styles.card,
            textAlign: "center",
            padding: 40,
          }}>
            <h2>No completed rides yet</h2>
            <p style={{ color: colors.muted }}>
              Your previous rentals will appear here.
            </p>
          </div>
        ) : (
          <>
            <p style={{ color: colors.muted }}>
              {rides.length} completed {rides.length === 1 ? "ride" : "rides"}
            </p>

            {rides.map((ride) => (
              <article
                key={ride.rental_id}
                style={styles.card}
              >
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 12,
                  marginBottom: 18,
                }}>
                  <div>
                    <h2 style={{ margin: 0, fontSize: 19 }}>
                      Ride #{ride.rental_id}
                    </h2>

                    <p style={{
                      color: colors.muted,
                      fontSize: 13,
                      marginTop: 6,
                    }}>
                      {formatDate(ride.end_time)}
                    </p>
                  </div>

                  <span style={{
                    background: "#F3E8D5",
                    color: "#765018",
                    padding: "6px 12px",
                    borderRadius: 30,
                    fontSize: 12,
                    fontWeight: 700,
                    height: "fit-content",
                  }}>
                    Completed
                  </span>
                </div>

                <div style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: 16,
                  marginBottom: 20,
                }}>
                  <div>
                    <small style={{ color: colors.muted }}>
                      Bike ID
                    </small>
                    <p><strong>{ride.bike_id ?? "—"}</strong></p>
                  </div>

                  <div>
                    <small style={{ color: colors.muted }}>
                      Starting station
                    </small>
                    <p>
                      <strong>{ride.start_station_name || "—"}</strong>
                    </p>
                  </div>

                  <div>
                    <small style={{ color: colors.muted }}>
                      Ending station
                    </small>
                    <p>
                      <strong>{ride.end_station_name || "—"}</strong>
                    </p>
                  </div>

                  <div>
                    <small style={{ color: colors.muted }}>
                      Start time
                    </small>
                    <p>
                      <strong>{formatDate(ride.start_time)}</strong>
                    </p>
                  </div>
                </div>

                <div style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
                  gap: 10,
                }}>
                  <Stat
                    label="Distance"
                    value={`${formatNumber(ride.distance_km, 2)} km`}
                  />

                  <Stat
                    label="Duration"
                    value={ride.duration_minutes == null
                      ? "—"
                      : `${ride.duration_minutes} min`}
                  />

                  <Stat
                    label="Cost"
                    value={ride.total_cost == null
                      ? "—"
                      : `EGP ${formatNumber(ride.total_cost, 2)}`}
                  />

                  <Stat
                    label="CO₂ saved"
                    value={`${formatNumber(ride.co2_saved_g, 1)} g`}
                  />

                  <Stat
                    label="Calories burned"
                    value={`${formatNumber(ride.calories_burned, 1)} kcal`}
                  />
                </div>
              </article>
            ))}
          </>
        )}
      </div>
    </main>
  );
}

