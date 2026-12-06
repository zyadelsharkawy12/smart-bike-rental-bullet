

const express = require("express");


const router = express.Router();

const authRoutes = require("./auth.routes");

// Health check
router.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Smart Bike Rental API is healthy"
    });
});

// Authentication routes
router.use("/auth", authRoutes);


module.exports = router;
