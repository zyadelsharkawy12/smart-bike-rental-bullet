import StationsMap from "../components/StationsMap";
import { useEffect, useState } from "react";
import api from "../api/client";
import StationCard from "../components/StationCard";
import "./Stations.css";

function Stations() {
  const [stations, setStations] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStations = async () => {
      try {
        const response = await api.get("/stations");
        setStations(response.data.data || []);
      } catch (err) {
        setError("Failed to load stations. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchStations();
  }, []);

  const filteredStations = stations.filter((station) =>
    station.station_name
      ?.toLowerCase()
      .includes(search.toLowerCase())
  );

  if (loading) return <p>Loading stations...</p>;

  if (error) return <p>{error}</p>;

  return (
    <div className="stations-page">
      <h1>Available Stations</h1>

      <input
        type="text"
        placeholder="Search stations..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <StationsMap stations={filteredStations} />
      {filteredStations.length === 0 ? (
        <p>No stations found.</p>
      ) : (
        <div className="stations-list">
          {filteredStations.map((station) => (
            <StationCard
              key={station.station_id}
              station={station}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default Stations;

