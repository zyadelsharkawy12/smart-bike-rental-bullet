
const express = require("express");
const router = express.Router();

const { authenticate, authorize } = require("../middleware/auth");
const { getAdminStats } = require("../controllers/admin.controller");

// Get fleet statistics (Admin only)
router.get("/stats", authenticate, authorize("admin"), getAdminStats);

module.exports = router;
