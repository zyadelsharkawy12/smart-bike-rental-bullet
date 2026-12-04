// src/services/bikes.service.js
// Bikes Management (US-006) — business rules + SQL only. No req/res here.
// Table: bikes (bike_id, qr_code, model, brand, bike_status, station_id,
//               updated_by_user_id, created_at, updated_at)

const crypto = require('crypto');
const QRCode = require('qrcode');
const pool = require('../config/db');
const HttpError = require('../utils/httpError');

// Values allowed by the CHECK constraint on bikes.bike_status
const BIKE_STATUSES = ['available', 'rented', 'maintenance'];

// Statuses an admin may set through PATCH /api/bikes/:id/status.
// 'rented' is set only by the unlock/rental flow (Member 8), never by hand.
const ADMIN_SETTABLE_STATUSES = ['available', 'maintenance'];

const BIKE_COLUMNS = `
  b.bike_id, b.qr_code, b.model, b.brand, b.bike_status,
  b.station_id, s.station_name, b.updated_by_user_id,
  b.created_at, b.updated_at`;

/**
 * GET /api/bikes — list bikes, with optional filters.
 * filters: { status, stationId, model, brand }
 */
async function listBikes(filters = {}) {
  const conditions = [];
  const values = [];

  if (filters.status !== undefined) {
    if (!BIKE_STATUSES.includes(filters.status)) {
      throw new HttpError(400, `status must be one of: ${BIKE_STATUSES.join(', ')}`);
    }
    values.push(filters.status);
    conditions.push(`b.bike_status = $${values.length}`);
  }

  if (filters.stationId !== undefined) {
    values.push(filters.stationId);
    conditions.push(`b.station_id = $${values.length}`);
  }

  if (filters.model !== undefined) {
    values.push(`%${filters.model}%`);
    conditions.push(`b.model ILIKE $${values.length}`);
  }

  if (filters.brand !== undefined) {
    values.push(`%${filters.brand}%`);
    conditions.push(`b.brand ILIKE $${values.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const { rows } = await pool.query(
    `SELECT ${BIKE_COLUMNS}
       FROM bikes b
       LEFT JOIN stations s ON s.station_id = b.station_id
       ${where}
      ORDER BY b.bike_id`,
    values
  );
  return rows;
}

/**
 * POST /api/bikes — add a new bike at a station and generate its QR code.
 * data: { model, brand, stationId }   adminId: req.user.user_id
 * Returns the new bike plus qr_data_url (PNG data URL from the qrcode package).
 */
async function createBike({ model, brand, stationId }, adminId) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Lock the station row so two admins can't overfill it at the same time
    const station = (await client.query(
      `SELECT station_id, station_name, capacity, station_status
         FROM stations WHERE station_id = $1 FOR UPDATE`,
      [stationId]
    )).rows[0];

    if (!station) throw new HttpError(404, 'Station not found');
    if (station.station_status !== 'active') {
      throw new HttpError(409, `Station is ${station.station_status}`);
    }

    const { count } = (await client.query(
      'SELECT COUNT(*)::int AS count FROM bikes WHERE station_id = $1',
      [stationId]
    )).rows[0];
    if (count >= station.capacity) throw new HttpError(409, 'Station is full');

    // Unique payload stored in bikes.qr_code (VARCHAR(100) UNIQUE)
    const qrPayload = `SBR-BIKE-${crypto.randomUUID()}`;

    const bike = (await client.query(
      `INSERT INTO bikes (qr_code, model, brand, bike_status, station_id, updated_by_user_id)
       VALUES ($1, $2, $3, 'available', $4, $5)
       RETURNING bike_id, qr_code, model, brand, bike_status, station_id,
                 updated_by_user_id, created_at, updated_at`,
      [qrPayload, model, brand || null, stationId, adminId]
    )).rows[0];

    // Make the QR image BEFORE committing: if it fails, the bike insert is rolled back
    // (the image is what the app/printer uses; the payload itself is what gets scanned)
    const qrDataUrl = await QRCode.toDataURL(bike.qr_code);

    // Also record the QR code in qr_codes (added by the M3 migration, 04_m3_migration.sql)
    await client.query(
      `INSERT INTO qr_codes (bike_id, payload, qr_data_url, is_active)
       VALUES ($1, $2, $3, TRUE)`,
      [bike.bike_id, bike.qr_code, qrDataUrl]
    );

    await client.query('COMMIT');

    return { ...bike, station_name: station.station_name, qr_data_url: qrDataUrl };
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505') throw new HttpError(409, 'QR code already exists, try again');
    throw err;
  } finally {
    client.release();
  }
}

/**
 * PATCH /api/bikes/:id/status — admin switches a bike between available and maintenance.
 */
async function updateBikeStatus(bikeId, newStatus, adminId) {
  if (!ADMIN_SETTABLE_STATUSES.includes(newStatus)) {
    throw new HttpError(400, `status must be one of: ${ADMIN_SETTABLE_STATUSES.join(', ')}`);
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Lock the bike so an unlock (Member 8) can't run at the same moment
    const bike = (await client.query(
      'SELECT bike_id, bike_status FROM bikes WHERE bike_id = $1 FOR UPDATE',
      [bikeId]
    )).rows[0];

    if (!bike) throw new HttpError(404, 'Bike not found');
    if (bike.bike_status === 'rented') {
      throw new HttpError(409, 'Bike is currently rented; end the rental first');
    }

    const updated = (await client.query(
      `UPDATE bikes
          SET bike_status = $2,
              updated_by_user_id = $3,
              updated_at = NOW()
        WHERE bike_id = $1
        RETURNING bike_id, qr_code, model, brand, bike_status, station_id,
                  updated_by_user_id, created_at, updated_at`,
      [bikeId, newStatus, adminId]
    )).rows[0];

    await client.query('COMMIT');
    return updated;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = {
  listBikes,
  createBike,
  updateBikeStatus,
  BIKE_STATUSES,
  ADMIN_SETTABLE_STATUSES,
};
