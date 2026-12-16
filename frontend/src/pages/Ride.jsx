import { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/client";
import RideMap from "../components/RideMap";

function getRental(state, userId) {
  try {
    const rental =
      state?.rental ||
      JSON.parse(localStorage.getItem("activeRental"));

    if (
      !rental?.rental_id ||
      !rental?.bike_id ||
      userId == null ||
      String(rental.user_id) !== String(userId)
    ) {
      return null;
    }

    return rental;
  } catch {
    return null;
  }
}

export default function Ride() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const rental = getRental(
    location.state,
    user?.user_id ?? user?.id
  );

  const rentalId = rental?.rental_id;
  const bikeId = rental?.bike_id;
  const startTime = rental?.start_time;

  const [seconds, setSeconds] = useState(0);
  const [gps, setGps] = useState(null);
  const [stations, setStations] = useState([]);
  const [endStation, setEndStation] = useState("");
  const [ending, setEnding] = useState(false);
  const [error, setError] = useState("");
  const [gpsError, setGpsError] = useState("");
  const [stationError, setStationError] = useState("");
  const [online, setOnline] = useState(navigator.onLine);

  const submitting = useRef(false);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);

    window.addEventListener("online", update);
    window.addEventListener("offline", update);

    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  useEffect(() => {
    if (!startTime) return;

    const start = new Date(startTime).getTime();

    if (!Number.isFinite(start)) return;

    const updateTimer = () => {
      setSeconds(
        Math.max(0, Math.floor((Date.now() - start) / 1000))
      );
    };

    updateTimer();

    const timer = setInterval(updateTimer, 1000);

    return () => clearInterval(timer);
  }, [startTime]);

  useEffect(() => {
    if (!bikeId || !online) return;

    let cancelled = false;
    let timer;

    async function fetchLocation() {
      try {
        const { data } = await api.get(
          `/bikes/${bikeId}/location`
        );

        if (!cancelled) {
          setGps(data);
          setGpsError("");
        }
      } catch {
        if (!cancelled) {
          setGpsError("GPS location is temporarily unavailable.");
        }
      } finally {
        if (!cancelled) {
          timer = setTimeout(fetchLocation, 5000);
        }
      }
    }

    fetchLocation();

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [bikeId, online]);

  useEffect(() => {
    if (!rentalId || !online) return;

    let cancelled = false;

    async function fetchStations() {
      try {
        const { data } = await api.get("/stations");

        const available = data.data.filter(
          (station) => station.station_status === "active"
        );

        if (!cancelled) {
          setStations(available);
          setStationError("");
        }
      } catch {
        if (!cancelled) {
          setStationError("Unable to load return stations.");
        }
      }
    }

    fetchStations();

    return () => {
      cancelled = true;
    };
  }, [rentalId, online]);

  async function endRide() {
    if (submitting.current) return;

    if (!navigator.onLine) {
      setError("You need an internet connection to end your ride.");
      return;
    }

    if (!endStation) {
      setError("Please select a return station.");
      return;
    }

    submitting.current = true;
    setEnding(true);
    setError("");

    try {
      const { data } = await api.post(
        `/rentals/${rentalId}/end`,
        {
          end_station_id: endStation,
        }
      );

      localStorage.removeItem("activeRental");

      navigate("/ride-summary", {
        replace: true,
        state: { summary: data },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to end the ride. Please check your connection."
      );
    } finally {
      submitting.current = false;
      setEnding(false);
    }
  }

  function formatTime(value) {
    const hours = Math.floor(value / 3600);
    const minutes = Math.floor((value % 3600) / 60);
    const secs = value % 60;

    return [hours, minutes, secs]
      .map((part) => String(part).padStart(2, "0"))
      .join(":");
  }

  if (!rental) {
    return (
      <div style={styles.page}>
        <section style={styles.card}>
          <h1>No active ride</h1>
          <p>Unlock a bike to start your ride.</p>

          <button
            style={styles.button}
            onClick={() => navigate("/bikes")}
          >
            Find a Bike
          </button>
        </section>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <h1>Active Ride</h1>

      {!online && (
        <p role="alert" style={styles.error}>
          You are offline. GPS updates and ride completion
          require an internet connection.
        </p>
      )}

      <section style={styles.card}>
        <p>Bike #{bikeId}</p>
        <p>Ride #{rentalId}</p>

        <h2>Ride Duration</h2>

        <div style={styles.timer}>
          {formatTime(seconds)}
        </div>
      </section>

      <section style={styles.card}>
        <h2>Live Bike Location</h2>

        <RideMap lat={gps?.lat} lng={gps?.lng} />

        {gpsError && <p>{gpsError}</p>}

        {gps?.location_updated_at && (
          <small>
            Last GPS update:{" "}
            {new Date(
              gps.location_updated_at
            ).toLocaleTimeString()}
          </small>
        )}
      </section>

      <section style={styles.card}>
        <h2>End Your Ride</h2>

        <label htmlFor="return-station">
          Select return station
        </label>

        <select
          id="return-station"
          value={endStation}
          onChange={(event) =>
            setEndStation(event.target.value)
          }
          disabled={ending || !online}
          style={styles.select}
        >
          <option value="">Choose a station</option>

          {stations.map((station) => (
            <option
              key={station.station_id}
              value={station.station_id}
            >
              {station.station_name ||
                `Station #${station.station_id}`}
            </option>
          ))}
        </select>

        {stationError && (
          <p role="alert" style={styles.error}>
            {stationError}
          </p>
        )}

        {error && (
          <p role="alert" style={styles.error}>
            {error}
          </p>
        )}

        <button
          onClick={endRide}
          disabled={ending || !endStation || !online}
          style={{
            ...styles.button,
            background: "#C8282B",
            opacity:
              ending || !endStation || !online ? 0.5 : 1,
          }}
        >
          {ending ? "Ending Ride..." : "End Ride"}
        </button>
      </section>
    </div>
  );
}

const styles = {
  page: {
    maxWidth: "750px",
    margin: "0 auto",
    padding: "20px",
    color: "#111111",
    background: "#F7F5F0",
  },

  card: {
    background: "#FFFFFF",
    padding: "20px",
    borderRadius: "12px",
    marginBottom: "20px",
    border: "1px solid #E5E0D6",
  },

  timer: {
    fontSize: "42px",
    fontWeight: "bold",
    color: "#B8812A",
    textAlign: "center",
    fontVariantNumeric: "tabular-nums",
  },

  select: {
    width: "100%",
    padding: "12px",
    marginTop: "10px",
    marginBottom: "15px",
    borderRadius: "8px",
    border: "1px solid #CCCCCC",
    fontSize: "16px",
  },

  button: {
    width: "100%",
    padding: "14px",
    background: "#B8812A",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "8px",
    fontSize: "16px",
    fontWeight: "bold",
    cursor: "pointer",
  },

  error: {
    color: "#C8282B",
    padding: "10px",
    background: "#FBEAEA",
    borderRadius: "8px",
  },
};
