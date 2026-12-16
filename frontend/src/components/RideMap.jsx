import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

function UpdateMap({ position }) {
  const map = useMap();

  useEffect(() => {
    map.setView(position, map.getZoom());
  }, [map, position]);

  return null;
}

export default function RideMap({ lat, lng }) {
  const latitude = Number(lat);
  const longitude = Number(lng);

  const validLocation =
    lat != null &&
    lng != null &&
    lat !== "" &&
    lng !== "" &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    Math.abs(latitude) <= 90 &&
    Math.abs(longitude) <= 180;

  if (!validLocation) {
    return (
      <div
        style={{
          padding: "30px",
          background: "#F7F5F0",
          borderRadius: "12px",
          textAlign: "center",
          color: "#111111",
        }}
      >
        Waiting for bike GPS location...
      </div>
    );
  }

  const position = [latitude, longitude];

  return (
    <MapContainer
      center={position}
      zoom={16}
      scrollWheelZoom={false}
      style={{
        height: "350px",
        width: "100%",
        borderRadius: "12px",
        zIndex: 0,
      }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <UpdateMap position={position} />

      <CircleMarker
        center={position}
        radius={10}
        pathOptions={{
          color: "#B8812A",
          fillColor: "#B8812A",
          fillOpacity: 0.9,
        }}
      >
        <Popup>Current bike location</Popup>
      </CircleMarker>
    </MapContainer>
  );
}
