
const express = require("express");
const router = express.Router();

const stationsController = require("../controllers/stations.controller");
const { authenticate, authorize } = require("../middleware/auth");

// GET: All authenticated users can view stations
router.get(
    "/",
    authenticate,
    stationsController.getAllStations
);

router.post(
    "/",
    authenticate,
    authorize("admin"),
    stationsController.createStation
);

module.exports = router;
