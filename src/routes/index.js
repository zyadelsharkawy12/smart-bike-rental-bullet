
const express = require("express");

const router = express.Router();

// API routes will be registered here
router.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Smart Bike Rental API is healthy"
    });
});
const reportsRoutes = require("./reports.routes");
const adminRoutes = require("./admin.routes");
router.use("/reports", reportsRoutes);
router.use("/admin", adminRoutes);

module.exports = router;
