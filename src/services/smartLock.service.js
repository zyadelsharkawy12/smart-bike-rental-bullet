// src/services/smartLock.service.js
// Smart Lock & GPS module (Member 8, US-008).
// Business rules + SQL only. This file never touches req or res.

const pool = require('../config/db');
const HttpError = require('../utils/httpError');

// SMART LOCK: POST /api/bikes/:id/unlock
// Validates the QR code, checks the bike and the rider, then unlocks the bike
// and starts a rental. All steps run in ONE transaction: they all succeed or all fail.
async function unlockAndStartTrip(bikeId, userId, qrPayload) {
  if (!qrPayload) throw new HttpError(400, 'qr_payload is required');

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Lock the bike row so two riders cannot unlock the same bike at the same time
    const bike = (await client.query(
      'SELECT * FROM bikes WHERE bike_id = $1 FOR UPDATE', [bikeId])).rows[0];
    if (!bike) throw new HttpError(404, 'Bike not found');

    // The scanned QR code must match this bike's QR code (bikes.qr_code, made by Adel's POST /api/bikes)
    if (bike.qr_code !== qrPayload) throw new HttpError(400, 'Invalid QR code');

    // The bike must be free and docked at a station (rentals.start_station_id is required)
    if (bike.bike_status !== 'available') throw new HttpError(409, `Bike is ${bike.bike_status}`);
    if (!bike.station_id) throw new HttpError(409, 'Bike is not docked at a station');

    // The rider must not already be riding another bike (same rule as Abdullah's end-rental)
    const active = await client.query(
      `SELECT 1 FROM rentals WHERE user_id = $1 AND rental_status = 'active' AND end_time IS NULL`, [userId]);
    if (active.rowCount) throw new HttpError(409, 'You already have an active rental');

    // Unlock the bike and take it off its station
    await client.query(
      `UPDATE bikes SET bike_status = 'rented', lock_state = 'unlocked', station_id = NULL,
              updated_at = NOW()
       WHERE bike_id = $1`, [bikeId]);

    // The pricing rule in effect right now (rentals.pricing_rule_id is required)
    const pricing = (await client.query(
      `SELECT pricing_rule_id FROM pricing_rules
       WHERE is_active AND effective_from <= NOW()
         AND (effective_until IS NULL OR effective_until > NOW())
       ORDER BY effective_from DESC LIMIT 1`)).rows[0];
    if (!pricing) throw new HttpError(409, 'No active pricing rule; ask an admin to add one');

    // Start the rental (Abdullah's end-rental finishes it)
    const rental = (await client.query(
      `INSERT INTO rentals (user_id, bike_id, start_station_id, pricing_rule_id, start_time)
       VALUES ($1, $2, $3, $4, NOW()) RETURNING *`,
      [userId, bikeId, bike.station_id, pricing.pricing_rule_id])).rows[0];

    await client.query('COMMIT');
    return { rental, lock: { command: 'UNLOCK', lock_state: 'unlocked' } };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

// SMART LOCK: GET /api/bikes/:id/lock-status  (polled by the lock device)
async function getLockStatus(bikeId) {
  const bike = (await pool.query(
    'SELECT bike_id, lock_state FROM bikes WHERE bike_id = $1', [bikeId])).rows[0];
  if (!bike) throw new HttpError(404, 'Bike not found');

  return {
    bike_id: bike.bike_id,
    lock_state: bike.lock_state,
    command: bike.lock_state === 'unlocked' ? 'unlock' : 'lock', // open or shut
  };
}

// GPS: POST /api/bikes/:id/location  (sent by the GPS device)
async function updateLocation(bikeId, lat, lng) {
  const latNum = Number(lat);
  const lngNum = Number(lng);

  if (lat === undefined || lng === undefined || !Number.isFinite(latNum) || !Number.isFinite(lngNum)) {
    throw new HttpError(400, 'lat and lng must be numbers');
  }
  if (latNum < -90 || latNum > 90 || lngNum < -180 || lngNum > 180) {
    throw new HttpError(400, 'Coordinates out of range');
  }

  const row = (await pool.query(
    `UPDATE bikes SET lat = $2, lng = $3, location_updated_at = NOW()
     WHERE bike_id = $1
     RETURNING bike_id, lat::float, lng::float, location_updated_at`,
    [bikeId, latNum, lngNum])).rows[0];
  if (!row) throw new HttpError(404, 'Bike not found');
  return row;
}

// GPS: GET /api/bikes/:id/location  (read by the rider app)
async function getLocation(bikeId) {
  const row = (await pool.query(
    `SELECT bike_id, lat::float, lng::float, location_updated_at
     FROM bikes WHERE bike_id = $1`, [bikeId])).rows[0];
  if (!row) throw new HttpError(404, 'Bike not found');
  return row;
}

module.exports = { unlockAndStartTrip, getLockStatus, updateLocation, getLocation };
