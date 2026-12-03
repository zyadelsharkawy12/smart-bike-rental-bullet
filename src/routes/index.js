
const express = require("express");

const router = express.Router();

// API routes will be registered here
router.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Smart Bike Rental API is healthy"
    });
});

module.exports = router;
