src/routes/users.routes.js
const express = require("express");
const router = express.Router();

const usersController = require("../controllers/users.controller");
const { authenticate } = require("../middleware/auth");

// All users routes require authentication
router.use(authenticate);

// Get user profile
router.get("/me", usersController.getMe);

// Update user profile
router.patch("/me", usersController.updateMe);

// Get user statistics
router.get("/me/stats", usersController.getMyStats);

module.exports = router;
