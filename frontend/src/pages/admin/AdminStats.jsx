
import { useEffect, useState } from "react";
import api from "../../api/client";
import "./Admin.css";

function AdminStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStats = async () => {
    try {
      setError("");
      const response = await api.get("/admin/stats");
      setStats(response.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load statistics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  Promise.resolve().then(() => fetchStats());
}, []);

  const statCards = [
    { label: "Total Bikes", key: "total_bikes", icon: "🚲" },
    { label: "Available Bikes", key: "available_bikes", icon: "✓" },
    { label: "Rented Bikes", key: "rented_bikes", icon: "🔑" },
    { label: "Maintenance Bikes", key: "maintenance_bikes", icon: "🔧" },
    { label: "Total Stations", key: "total_stations", icon: "📍" },
    { label: "Active Rentals", key: "active_rentals", icon: "🚴" },
    { label: "Pending Reports", key: "pending_reports", icon: "⚠️" },
  ];

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <p className="admin-eyebrow">ADMINISTRATION</p>
          <h1>System Statistics</h1>
          <p>Monitor the overall performance of your bike rental system.</p>
        </div>

        <button
          type="button"
          className="admin-button admin-button-secondary"
          onClick={fetchStats}
        >
          Refresh Statistics
        </button>
      </div>

      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <h2>Fleet Overview</h2>
            <p>Live statistics retrieved from the system database.</p>
          </div>
        </div>

        {loading ? (
          <p className="admin-message">Loading statistics...</p>
        ) : error ? (
          <p className="admin-error">{error}</p>
        ) : (
          <div className="admin-stats-grid admin-stats-grid-full">
            {statCards.map((card) => (
              <div className="admin-stat-card" key={card.key}>
                <span className="admin-stat-icon">{card.icon}</span>
                <p>{card.label}</p>
                <h3>{stats?.[card.key] ?? 0}</h3>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminStats;
