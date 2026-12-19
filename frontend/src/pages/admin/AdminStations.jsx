
import { useEffect, useState } from "react";
import api from "../../api/client";
import "./Admin.css";

function AdminStations() {
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    station_name: "",
    location_description: "",
    latitude: "",
    longitude: "",
    capacity: "",
  });

  const fetchStations = async () => {
    try {
      setError("");
      const response = await api.get("/stations");
      setStations(response.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load stations."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  Promise.resolve().then(() => fetchStations());
}, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const capacity = Number(form.capacity);
    const latitude = Number(form.latitude);
    const longitude = Number(form.longitude);

    if (
      !Number.isInteger(capacity) ||
      capacity <= 0 ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      setError("Enter a valid capacity and valid latitude/longitude.");
      return;
    }

    setSaving(true);

    try {
      await api.post("/stations", {
        station_name: form.station_name.trim(),
        location_description: form.location_description.trim(),
        latitude,
        longitude,
        capacity,
      });

      setMessage("Station created successfully!");
      setForm({
        station_name: "",
        location_description: "",
        latitude: "",
        longitude: "",
        capacity: "",
      });

      await fetchStations();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to create station."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <p className="admin-eyebrow">ADMINISTRATION</p>
          <h1>Station Management</h1>
          <p>View and manage your bike rental stations.</p>
        </div>
      </div>

      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <h2>Add New Station</h2>
            <p>Enter the station information below.</p>
          </div>
        </div>

        <form className="admin-form" onSubmit={handleSubmit}>
          <div className="admin-form-grid">
            <label className="admin-field">
              Station Name
              <input
                name="station_name"
                value={form.station_name}
                onChange={handleChange}
                placeholder="Enter station name"
                required
              />
            </label>

            <label className="admin-field">
              Location Description
              <input
                name="location_description"
                value={form.location_description}
                onChange={handleChange}
                placeholder="Describe the station location"
                required
              />
            </label>

            <label className="admin-field">
              Latitude
              <input
                type="number"
                name="latitude"
                value={form.latitude}
                onChange={handleChange}
                placeholder="e.g. 30.0444"
                step="any"
                min="-90"
                max="90"
                required
              />
            </label>

            <label className="admin-field">
              Longitude
              <input
                type="number"
                name="longitude"
                value={form.longitude}
                onChange={handleChange}
                placeholder="e.g. 31.2357"
                step="any"
                min="-180"
                max="180"
                required
              />
            </label>

            <label className="admin-field">
              Capacity
              <input
                type="number"
                name="capacity"
                value={form.capacity}
                onChange={handleChange}
                placeholder="Maximum bikes"
                min="1"
                step="1"
                required
              />
            </label>
          </div>

          {error && <p className="admin-error">{error}</p>}
          {message && <p className="admin-success">{message}</p>}

          <button
            type="submit"
            className="admin-button"
            disabled={saving}
          >
            {saving ? "Creating..." : "Create Station"}
          </button>
        </form>
      </section>

      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <h2>All Stations</h2>
            <p>{stations.length} active stations</p>
          </div>

          <button
            type="button"
            className="admin-button admin-button-secondary"
            onClick={fetchStations}
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="admin-message">Loading stations...</p>
        ) : error && stations.length === 0 ? (
          <p className="admin-error">{error}</p>
        ) : stations.length === 0 ? (
          <p className="admin-message">No active stations found.</p>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Station</th>
                  <th>Location</th>
                  <th>Capacity</th>
                  <th>Available Bikes</th>
                </tr>
              </thead>
              <tbody>
                {stations.map((station) => (
                  <tr key={station.station_id}>
                    <td>{station.station_id}</td>
                    <td>{station.station_name}</td>
                    <td>{station.location_description}</td>
                    <td>{station.capacity}</td>
                    <td>{station.free_bikes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminStations;
