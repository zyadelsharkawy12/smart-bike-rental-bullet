import { useLocation, useNavigate } from "react-router-dom";

export default function RideSummary() {
  const location = useLocation();
  const navigate = useNavigate();

  const response = location.state?.summary;
  const summary = response?.data ?? response;
  const rental = summary?.rental ?? summary;

  function formatNumber(value, decimals = 2) {
    if (value == null || value === "") return "N/A";

    const number = Number(value);

    return Number.isFinite(number)
      ? number.toFixed(decimals)
      : "N/A";
  }

  if (!rental?.rental_id) {
    return (
      <div style={styles.page}>
        <section style={styles.card}>
          <h1>No ride summary available</h1>
          <p>Visit your ride history to view completed rides.</p>

          <button
            style={styles.button}
            onClick={() => navigate("/history")}
          >
            View Ride History
          </button>
        </section>
      </div>
    );
  }

  const statistics = [
    {
      label: "Distance",
      value: formatNumber(rental.distance_km),
      unit: "km",
    },
    {
      label: "CO2 Saved",
      value: formatNumber(rental.co2_saved_g, 0),
      unit: "g",
    },
    {
      label: "Calories Burned",
      value: formatNumber(rental.calories_burned, 0),
      unit: "kcal",
    },
    {
      label: "Ride Duration",
      value: formatNumber(rental.duration_minutes, 1),
      unit: "min",
    },
    {
      label: "Total Cost",
      value: formatNumber(rental.total_cost),
      unit: "EGP",
    },
  ];

  return (
    <div style={styles.page}>
      <section style={styles.card}>
        <div style={styles.success}>✓</div>

        <h1 style={styles.heading}>Ride Completed!</h1>

        <p style={styles.description}>
          Your bike has been returned successfully.
        </p>

        <p>Rental #{rental.rental_id}</p>
      </section>

      <section style={styles.card}>
        <h2>Ride Summary</h2>

        <div style={styles.grid}>
          {statistics.map((stat) => (
            <div key={stat.label} style={styles.stat}>
              <p>{stat.label}</p>

              <strong style={styles.value}>
                {stat.value}
              </strong>

              <p>{stat.unit}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={styles.card}>
        <h2>Return Information</h2>

        <p>Bike ID: {rental.bike_id ?? "N/A"}</p>

        <p>
          Return Station:{" "}
          {rental.end_station_id ?? "N/A"}
        </p>

        <p>
          End Time:{" "}
          {rental.end_time
            ? new Date(rental.end_time).toLocaleString()
            : "N/A"}
        </p>
      </section>

      <button
        style={styles.button}
        onClick={() => navigate("/history")}
      >
        View Ride History
      </button>

      <button
        style={styles.secondaryButton}
        onClick={() => navigate("/bikes")}
      >
        Find Another Bike
      </button>
    </div>
  );
}

const styles = {
  page: {
    maxWidth: "750px",
    margin: "0 auto",
    padding: "20px",
    background: "#F7F5F0",
    color: "#111111",
  },

  card: {
    background: "#FFFFFF",
    padding: "20px",
    borderRadius: "12px",
    marginBottom: "20px",
    border: "1px solid #E5E0D6",
  },

  success: {
    width: "65px",
    height: "65px",
    borderRadius: "50%",
    background: "#B8812A",
    color: "#FFFFFF",
    fontSize: "36px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto",
  },

  heading: {
    textAlign: "center",
    color: "#B8812A",
  },

  description: {
    textAlign: "center",
  },

  grid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(130px, 1fr))",
    gap: "12px",
  },

  stat: {
    padding: "15px",
    background: "#F7F5F0",
    borderRadius: "10px",
    textAlign: "center",
  },

  value: {
    fontSize: "28px",
    color: "#B8812A",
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
    marginBottom: "12px",
  },

  secondaryButton: {
    width: "100%",
    padding: "14px",
    background: "#FFFFFF",
    color: "#B8812A",
    border: "1px solid #B8812A",
    borderRadius: "8px",
    fontSize: "16px",
    fontWeight: "bold",
    cursor: "pointer",
  },
};
