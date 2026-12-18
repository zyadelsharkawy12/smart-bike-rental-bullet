
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./StationsMap.css";

function StationsMap({ stations = [] }) {
  const validStations = stations.filter(
    (station) =>
      Number.isFinite(Number(station.latitude)) &&
      Number.isFinite(Number(station.longitude))
  );

  return (
    <div className="stations-map-container">
      <h2>Station Locations</h2>

      <MapContainer
        center={[30.0444, 31.2357]}
        zoom={11}
        scrollWheelZoom={true}
        className="stations-map"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {validStations.map((station) => (
          <Marker
            key={station.station_id}
            position={[
              Number(station.latitude),
              Number(station.longitude),
            ]}
          >
            <Popup>
              <strong>{station.station_name}</strong>
              <br />
              Available Bikes: {station.free_bikes ?? 0}
              <br />
              Capacity: {station.capacity}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

export default StationsMap;
