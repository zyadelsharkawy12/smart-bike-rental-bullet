
const express = require("express");

const router = express.Router();
const usersRoutes = require("./users.routes");


// API routes will be registered here
router.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Smart Bike Rental API is healthy"
    });
});
const usersRoutes = require("./users.routes");
router.use("/users", usersRoutes);

module.exports = router;
