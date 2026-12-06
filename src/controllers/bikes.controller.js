// src/controllers/bikes.controller.js
// Bikes Management (US-006) — read req, call the service, send res. No SQL here.

const bikesService = require('../services/bikes.service');
const HttpError = require('../utils/httpError');

// Turns a route param / query value into a positive integer id, or throws 400
function toId(value, name) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new HttpError(400, `${name} must be a positive integer`);
  }
  return id;
}

// GET /api/bikes?status=available&stationId=1&model=city&brand=demo
async function list(req, res, next) {
  try {
    const { status, stationId, model, brand } = req.query;

    // ?model=a&model=b makes Express return an array — only accept single text values
    for (const [name, value] of Object.entries({ status, stationId, model, brand })) {
      if (value !== undefined && typeof value !== 'string') {
        throw new HttpError(400, `${name} must be a single value`);
      }
    }

    const bikes = await bikesService.listBikes({
      status,
      stationId: stationId !== undefined ? toId(stationId, 'stationId') : undefined,
      model,
      brand,
    });
    res.status(200).json(bikes);
  } catch (err) {
    next(err);
  }
}

// POST /api/bikes   body: { model, brand?, stationId }
async function create(req, res, next) {
  try {
    const { model, brand, stationId } = req.body || {};

    if (typeof model !== 'string' || !model.trim()) {
      throw new HttpError(400, 'model is required');
    }
    if (brand !== undefined && brand !== null && typeof brand !== 'string') {
      throw new HttpError(400, 'brand must be a string');
    }

    const bike = await bikesService.createBike(
      {
        model: model.trim(),
        brand: typeof brand === 'string' ? brand.trim() : null,
        stationId: toId(stationId, 'stationId'),
      },
      req.user.user_id
    );
    res.status(201).json(bike);
  } catch (err) {
    next(err);
  }
}

// PATCH /api/bikes/:id/status   body: { status: "maintenance" | "available" }
async function updateStatus(req, res, next) {
  try {
    const bikeId = toId(req.params.id, 'id');
    const { status } = req.body || {};
    if (typeof status !== 'string') throw new HttpError(400, 'status is required');

    const bike = await bikesService.updateBikeStatus(bikeId, status, req.user.user_id);
    res.status(200).json(bike);
  } catch (err) {
    next(err);
  }
}

module.exports = { list, create, updateStatus };
