import "./StationCard.css";
function StationCard({ station }) {
  const availableBikes = station.free_bikes ?? 0;
  const capacity = station.capacity ?? 0;

  return (
    <div className="station-card">
      <div className="station-card-header">
        <h2>{station.station_name}</h2>
        <span className="station-badge">
          {availableBikes} Bikes Available
        </span>
      </div>

      <p className="station-description">
        {station.location_description}
      </p>

      <div className="station-details">
        <div className="station-detail">
          <span>Latitude</span>
          <strong>{station.latitude}</strong>
        </div>

        <div className="station-detail">
          <span>Longitude</span>
          <strong>{station.longitude}</strong>
        </div>

        <div className="station-detail">
          <span>Capacity</span>
          <strong>{capacity} Bikes</strong>
        </div>
      </div>
    </div>
  );
}

export default StationCard;
