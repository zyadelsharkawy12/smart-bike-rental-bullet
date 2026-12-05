
const express = require("express");
const cors = require("cors");

const routes = require("./routes");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(cors());
app.use(express.json());

// Main API routes
app.use("/api", routes);

// Home route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Smart Bike Rental API is running"
    });
});

// Error handler must be last
app.use(errorHandler);

module.exports = app;
