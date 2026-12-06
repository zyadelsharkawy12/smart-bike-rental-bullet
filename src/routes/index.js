
const express = require("express");
const router = express.Router();

const usersRoutes = require("./users.routes");
const authRoutes = require("./auth.routes");
const stationsRoutes = require("./stations.routes");
const bikesRoutes = require("./bikes.routes");
const reportsRoutes = require("./reports.routes");
const adminRoutes = require("./admin.routes");
const rentalsRoutes = require("./rentals.routes");
// Health check
router.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Smart Bike Rental API is healthy"
  });
});

// API routes
router.use("/users", usersRoutes);
router.use("/auth", authRoutes);
router.use("/stations", stationsRoutes);
router.use("/bikes", bikesRoutes);
router.use("/reports", reportsRoutes);
router.use("/admin", adminRoutes);
router.use("/rentals", rentalsRoutes);
module.exports = router;
