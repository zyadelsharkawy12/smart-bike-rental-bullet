
'use strict';

const service = require('../services/rentals.service');

async function endRental(req, res, next) {
  try {
    const result = await service.endRental(
      req.params.id,
      req.user.id,
      req.body?.end_station_id
    );
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

async function history(req, res, next) {
  try {
    const rides = await service.history(req.user.id);
    res.status(200).json(rides);
  } catch (err) {
    next(err);
  }
}

module.exports = { endRental, history };
