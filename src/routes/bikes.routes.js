// src/routes/bikes.routes.js
// Mounted in server.js as: app.use('/api/bikes', require('./routes/bikes.routes'))
// Bikes Management (Member 6, US-006) + Smart Lock & GPS (Member 8, US-008)

const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const deviceAuth = require('../middleware/deviceAuth');
const ctrl = require('../controllers/bikes.controller');
const smartLockCtrl = require('../controllers/smartLock.controller');

const router = express.Router();

// --- Bikes Management (Member 6, US-006) ---
router.get('/', authenticate, ctrl.list);                                          // any logged-in user
router.post('/', authenticate, authorize('admin'), ctrl.create);                   // admin only
router.patch('/:id/status', authenticate, authorize('admin'), ctrl.updateStatus);  // admin only

// --- Smart Lock & GPS (Member 8, US-008) ---
router.post('/:id/unlock', authenticate, authorize('rider'), smartLockCtrl.unlock);
router.get('/:id/lock-status', deviceAuth, smartLockCtrl.lockStatus);
router.post('/:id/location', deviceAuth, smartLockCtrl.reportLocation);
router.get('/:id/location', authenticate, smartLockCtrl.getLocation);

module.exports = router;
