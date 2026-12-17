import { useLocation, useNavigate } from "react-router-dom";

export default function RideSummary() {
  const location = useLocation();
  const navigate = useNavigate();
  const summary = location.state?.summary;
  const rental = summary?.rental || summary;

  if (!rental) {
    return (
      <div style={styles.page}>
        <section style={styles.card}>
          <h1>No ride summary</h1>
          <p>Complete a ride to see your summary here.</p>
          <button style={styles.button} onClick={() => navigate("/stations")}>
            Back to Stations
          </button>
        </section>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <h1>Ride Summary</h1>
      <section style={styles.card}>
        <div style={styles.row}>
          <span>Duration</span>
          <strong>{rental.duration_minutes ?? 0} min</strong>
        </div>
        <div style={styles.row}>
          <span>Distance</span>
          <strong>{rental.distance_km ?? 0} km</strong>
        </div>
        <div style={styles.row}>
          <span>CO2 Saved</span>
          <strong>{rental.co2_saved_g ?? 0} g</strong>
        </div>
        <div style={styles.row}>
          <span>Calories Burned</span>
          <strong>{rental.calories_burned ?? 0} kcal</strong>
        </div>
        <div style={styles.row}>
          <span>Total Cost</span>
          <strong>{rental.total_cost ?? 0} EGP</strong>
        </div>

        <button style={styles.button} onClick={() => navigate("/history")}>
          View Ride History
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
    border: "1px solid #E5E0D6",
  },
  row: {
    display: "flex",
    justifyContent: "space-between",
    padding: "12px 0",
    borderBottom: "1px solid #EEEAE2",
    fontSize: "16px",
  },
  button: {
    width: "100%",
    marginTop: "20px",
    padding: "14px",
    background: "#B8812A",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "8px",
    fontSize: "16px",
    fontWeight: "bold",
    cursor: "pointer",
  },
};
