import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

function Recenter({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng]);
  }, [lat, lng, map]);
  return null;
}

export default function RideMap({ lat, lng }) {
  const hasCoords =
    typeof lat === "number" &&
    typeof lng === "number" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng);

  // Default to GIU area if GPS hasn't arrived yet
  const center = hasCoords ? [lat, lng] : [30.0262, 31.7195];

  return (
    <div style={{ height: "300px", width: "100%", borderRadius: "8px", overflow: "hidden" }}>
      <MapContainer center={center} zoom={15} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />
        <Recenter lat={center[0]} lng={center[1]} />
        <Marker position={center}>
          <Popup>{hasCoords ? "Live bike location" : "Waiting for GPS signal..."}</Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
