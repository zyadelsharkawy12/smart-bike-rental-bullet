// src/controllers/smartLock.controller.js
// Smart Lock & GPS module (Member 8, US-008).
// Reads the request, calls the service, sends the response. No SQL here.

const smartLockService = require('../services/smartLock.service');
const HttpError = require('../utils/httpError');

// Turns the :id route param into a positive integer bike id, or throws 400
function toBikeId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, 'Bike id must be a positive integer');
  return id;
}

// SMART LOCK: POST /api/bikes/:id/unlock   body: { "qr_payload": "..." }
async function unlock(req, res, next) {
  try {
    const result = await smartLockService.unlockAndStartTrip(
      toBikeId(req.params.id), req.user.user_id, req.body?.qr_payload);
    res.status(201).json(result);
  } catch (err) { next(err); }
}

// SMART LOCK: GET /api/bikes/:id/lock-status
async function lockStatus(req, res, next) {
  try {
    res.status(200).json(await smartLockService.getLockStatus(toBikeId(req.params.id)));
  } catch (err) { next(err); }
}

// GPS: POST /api/bikes/:id/location   body: { "lat": 30.0262, "lng": 31.7195 }
async function reportLocation(req, res, next) {
  try {
    const { lat, lng } = req.body || {};
    res.status(200).json(await smartLockService.updateLocation(toBikeId(req.params.id), lat, lng));
  } catch (err) { next(err); }
}

// GPS: GET /api/bikes/:id/location
async function getLocation(req, res, next) {
  try {
    res.status(200).json(await smartLockService.getLocation(toBikeId(req.params.id)));
  } catch (err) { next(err); }
}

module.exports = { unlock, lockStatus, reportLocation, getLocation };
