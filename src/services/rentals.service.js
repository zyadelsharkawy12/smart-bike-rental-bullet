'use strict';

// Provisional estimates: confirm these factors with the team before merging.
const CO2_PER_KM = 120; // grams of avoided emissions per km
const KCAL_PER_KM = 30; // estimated kilocalories per km

function fail(status, message) {
  return Object.assign(new Error(message), { status, statusCode: status });
}

// PostgreSQL BIGINT IDs may arrive as strings. Do not lose precision.
function validId(value) {
  return (typeof value === 'string' || (typeof value === 'number' && Number.isSafeInteger(value))) &&
    /^[1-9]\d{0,18}$/.test(String(value)) && BigInt(value) <= 9223372036854775807n;
}

function distanceKm(start, end) {
  const raw = [start.latitude, start.longitude, end.latitude, end.longitude];
  if (raw.some(v => v == null || v === '')) throw fail(409, 'Station coordinates are missing');
  const [lat1, lng1, lat2, lng2] = raw.map(Number);
  if (![lat1, lng1, lat2, lng2].every(Number.isFinite) || Math.abs(lat1)>90 || Math.abs(lat2)>90 || Math.abs(lng1)>180 || Math.abs(lng2)>180) throw fail(409, 'Invalid station coordinates');
  const rad = x => x * Math.PI / 180;
  const a = Math.sin(rad(lat2-lat1)/2)**2 + Math.cos(rad(lat1))*Math.cos(rad(lat2))*Math.sin(rad(lng2-lng1)/2)**2;
  return 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, Math.max(0,a))));
}

function createService(pool) {
  async function endRental(rentalId, userId, endStationId) {
    if (!validId(userId)) throw fail(401, 'Invalid authenticated user');
    if (!validId(rentalId) || !validId(endStationId)) throw fail(400, 'Valid rental ID and end_station_id are required');
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      // Lock the rental so two requests cannot finish it simultaneously.
      const { rows: [rental] } = await client.query('SELECT * FROM rentals WHERE rental_id = $1 AND user_id = $2 FOR UPDATE', [rentalId,userId]);
      if (!rental) throw fail(404, 'Rental not found');
      if (rental.rental_status !== 'active' || rental.end_time !== null) throw fail(409, 'Rental is not active');
      const { rows: [bike] } = await client.query('SELECT * FROM bikes WHERE bike_id = $1 FOR UPDATE', [rental.bike_id]);
      if (!bike || bike.bike_status !== 'rented' || bike.lock_state !== 'unlocked') throw fail(409, 'Bike is not in an active rental state');
      // Serializes returns to the same station. Other docking writers must use the same convention.
      const { rows: [station] } = await client.query('SELECT * FROM stations WHERE station_id = $1 FOR UPDATE', [endStationId]);
      if (!station) throw fail(404, 'Station not found');
      if (station.station_status !== 'active') throw fail(409, 'Station is not active');
      const { rows: [occupancy] } = await client.query('SELECT COUNT(*)::int AS occupied FROM bikes WHERE station_id = $1', [endStationId]);
      if (occupancy.occupied >= station.capacity) throw fail(409, 'Station is full');
      const { rows: [start] } = await client.query('SELECT latitude, longitude FROM stations WHERE station_id = $1', [rental.start_station_id]);
      if (!start) throw fail(409, 'Starting station not found');
      const distance = distanceKm(start, station);
      const rounded = Number(distance.toFixed(3));
      // PostgreSQL computes duration and price using the rental's original pricing rule.
      const { rows: [updated] } = await client.query(`
        UPDATE rentals AS r SET end_time = GREATEST(statement_timestamp(), r.start_time),
          end_station_id = $2, rental_status = 'completed',
          duration_minutes = CEIL(GREATEST(0, EXTRACT(EPOCH FROM (statement_timestamp() - r.start_time))) / 60)::int,
          total_cost = ROUND(CEIL(GREATEST(0, EXTRACT(EPOCH FROM (statement_timestamp() - r.start_time))) / 60) * p.price_per_minute, 2),
          distance_km = $3, co2_saved_g = $4, calories_burned = $5
        FROM pricing_rules p WHERE r.rental_id = $1 AND p.pricing_rule_id = r.pricing_rule_id
        RETURNING r.*`, [rentalId, endStationId, rounded, Number((rounded*CO2_PER_KM).toFixed(2)), Number((rounded*KCAL_PER_KM).toFixed(2))]);
      if (!updated) throw fail(409, 'Rental pricing rule not found');
      await client.query(`UPDATE bikes SET bike_status = 'available', lock_state = 'locked', station_id = $2,
        lat = $3, lng = $4, location_updated_at = NOW(), updated_at = NOW() WHERE bike_id = $1`, [rental.bike_id,endStationId,station.latitude,station.longitude]);
      await client.query('COMMIT');
      return { rental: updated, lock: { command: 'LOCK', lock_state: 'locked' } };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally { client.release(); }
  }

  async function history(userId) {
    if (!validId(userId)) throw fail(401, 'Invalid authenticated user');
    const { rows } = await pool.query(`SELECT r.*, s.station_name AS start_station_name,
      e.station_name AS end_station_name FROM rentals r
      JOIN stations s ON s.station_id = r.start_station_id
      LEFT JOIN stations e ON e.station_id = r.end_station_id
      WHERE r.user_id = $1 AND r.rental_status = 'completed' AND r.end_time IS NOT NULL
      ORDER BY r.end_time DESC, r.rental_id DESC`, [userId]);
    return rows;
  }
    async function active(userId) {
    if (!validId(userId)) {
      throw fail(401, 'Invalid authenticated user');
    }

    const { rows } = await pool.query(`
      SELECT *
      FROM rentals
      WHERE user_id = $1
        AND rental_status = 'active'
        AND end_time IS NULL
      ORDER BY start_time DESC
      LIMIT 1
    `, [userId]);

    return rows[0] || null;
  }

  return { endRental, history, active };
}

module.exports = {
  endRental: (...args) => createService(require('../config/db')).endRental(...args),
  history: (...args) => createService(require('../config/db')).history(...args),
  active: (...args) => createService(require('../config/db')).active(...args),
  createService,
  distanceKm
};
  
