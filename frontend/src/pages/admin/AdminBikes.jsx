
import { useEffect, useState } from "react";
import api from "../../api/client";
import "./Admin.css";

function AdminBikes() {
  const [bikes, setBikes] = useState([]);
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [createdBike, setCreatedBike] = useState(null);

  const [form, setForm] = useState({
    model: "",
    brand: "",
    stationId: "",
  });

  const fetchData = async () => {
    try {
      setError("");

      const [bikesResponse, stationsResponse] = await Promise.all([
        api.get("/bikes"),
        api.get("/stations"),
      ]);

      setBikes(bikesResponse.data);
      setStations(stationsResponse.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load bikes and stations."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  Promise.resolve().then(() => fetchData());
}, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setCreatedBike(null);

    if (!form.stationId) {
      setError("Please select a station.");
      return;
    }

    setSaving(true);

    try {
      const response = await api.post("/bikes", {
        model: form.model.trim(),
        brand: form.brand.trim() || null,
        stationId: Number(form.stationId),
      });

      setCreatedBike(response.data);
      setMessage("Bike created successfully!");

      setForm({
        model: "",
        brand: "",
        stationId: "",
      });

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to create bike."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (bikeId, status) => {
    setError("");
    setMessage("");

    try {
      await api.patch(`/bikes/${bikeId}/status`, { status });

      setMessage("Bike status updated successfully.");
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update bike status."
      );
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <p className="admin-eyebrow">ADMINISTRATION</p>
          <h1>Bike Management</h1>
          <p>Add bikes, view QR codes, and manage bike status.</p>
        </div>
      </div>

      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <h2>Add New Bike</h2>
            <p>Register a bike at an active station.</p>
          </div>
        </div>

        <form className="admin-form" onSubmit={handleCreate}>
          <div className="admin-form-grid">
            <label className="admin-field">
              Bike Model
              <input
                name="model"
                value={form.model}
                onChange={handleChange}
                placeholder="Enter bike model"
                required
              />
            </label>

            <label className="admin-field">
              Brand (Optional)
              <input
                name="brand"
                value={form.brand}
                onChange={handleChange}
                placeholder="Enter bike brand"
              />
            </label>

            <label className="admin-field">
              Station
              <select
                name="stationId"
                value={form.stationId}
                onChange={handleChange}
                required
              >
                <option value="">Select a station</option>
                {stations.map((station) => (
                  <option
                    key={station.station_id}
                    value={station.station_id}
                  >
                    {station.station_name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {error && <p className="admin-error">{error}</p>}
          {message && <p className="admin-success">{message}</p>}

          <button
            type="submit"
            className="admin-button"
            disabled={saving}
          >
            {saving ? "Creating..." : "Add Bike"}
          </button>
        </form>

        {createdBike && (
          <div className="admin-qr-card">
            <div>
              <h3>Bike Created Successfully!</h3>
              <p>
                Bike ID: <strong>{createdBike.bike_id}</strong>
              </p>
              <p>
                QR Code: <strong>{createdBike.qr_code}</strong>
              </p>
              <p>
                Model: <strong>{createdBike.model}</strong>
              </p>
            </div>

            {createdBike.qr_data_url && (
              <img
                src={createdBike.qr_data_url}
                alt={`QR code for bike ${createdBike.bike_id}`}
                className="admin-qr-image"
              />
            )}
          </div>
        )}
      </section>

      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <h2>All Bikes</h2>
            <p>{bikes.length} bikes in the system</p>
          </div>

          <button
            type="button"
            className="admin-button admin-button-secondary"
            onClick={fetchData}
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="admin-message">Loading bikes...</p>
        ) : error && bikes.length === 0 ? (
          <p className="admin-error">{error}</p>
        ) : bikes.length === 0 ? (
          <p className="admin-message">No bikes found.</p>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Model</th>
                  <th>Brand</th>
                  <th>Station</th>
                  <th>QR Code</th>
                  <th>Status</th>
                  <th>Update Status</th>
                </tr>
              </thead>

              <tbody>
                {bikes.map((bike) => (
                  <tr key={bike.bike_id}>
                    <td>{bike.bike_id}</td>
                    <td>{bike.model}</td>
                    <td>{bike.brand || "—"}</td>
                    <td>{bike.station_name || bike.station_id}</td>
                    <td className="admin-qr-text">{bike.qr_code}</td>
                    <td>
                      <span className={`admin-status ${bike.bike_status}`}>
                        {bike.bike_status}
                      </span>
                    </td>
                    <td>
                      {bike.bike_status === "rented" ? (
                        <span>Currently rented</span>
                      ) : (
                        <select
                          className="admin-status-select"
                          value={bike.bike_status}
                          onChange={(e) =>
                            handleStatusChange(
                              bike.bike_id,
                              e.target.value
                            )
                          }
                        >
                          <option value="available">Available</option>
                          <option value="maintenance">Maintenance</option>
                        </select>
                      )}
                    </td>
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

export default AdminBikes;
