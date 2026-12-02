
'use strict';

const router = require('express').Router();

const { authenticate } = require('../middleware/auth');

const controller = require('../controllers/rentals.controller');

router.get('/history', authenticate, controller.history);

router.post('/:id/end', authenticate, controller.endRental);

module.exports = router;
