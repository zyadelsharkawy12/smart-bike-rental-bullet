
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/client";
import "./Admin.css";

function AdminHome() {
  const { user } = useAuth();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get("/admin/stats");
        setStats(response.data.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load dashboard statistics."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const cards = [
    { label: "Total Bikes", value: stats?.total_bikes, icon: "🚲" },
    { label: "Available Bikes", value: stats?.available_bikes, icon: "✓" },
    { label: "Active Rentals", value: stats?.active_rentals, icon: "🔑" },
    { label: "Total Stations", value: stats?.total_stations, icon: "📍" },
  ];

  return (
    <div className="admin-page">
      <div className="admin-welcome">
        <div>
          <p className="admin-eyebrow">ADMINISTRATION</p>
          <h1>Welcome back, {user?.full_name || "Admin"}!</h1>
          <p>Here's what's happening with your bike rental system.</p>
        </div>
        <span className="admin-role-badge">Administrator</span>
      </div>

      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <h2>System Overview</h2>
            <p>Your system's key statistics</p>
          </div>
        </div>

        {loading ? (
          <p className="admin-message">Loading statistics...</p>
        ) : error ? (
          <p className="admin-error">{error}</p>
        ) : (
          <div className="admin-stats-grid">
            {cards.map((card) => (
              <div className="admin-stat-card" key={card.label}>
                <span className="admin-stat-icon">{card.icon}</span>
                <p>{card.label}</p>
                <h3>{card.value ?? 0}</h3>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <h2>Quick Management</h2>
            <p>Manage your stations and bikes</p>
          </div>
        </div>

        <div className="admin-quick-grid">
          <Link to="/admin/stations" className="admin-quick-card">
            <span>📍</span>
            <h3>Station Management</h3>
            <p>View and create stations</p>
          </Link>

          <Link to="/admin/bikes" className="admin-quick-card">
            <span>🚲</span>
            <h3>Bike Management</h3>
            <p>Add bikes and update their status</p>
          </Link>

          <Link to="/admin/stats" className="admin-quick-card">
            <span>📊</span>
            <h3>Full Statistics</h3>
            <p>View detailed system statistics</p>
          </Link>
        </div>
      </section>
    </div>
  );
}

export default AdminHome;
