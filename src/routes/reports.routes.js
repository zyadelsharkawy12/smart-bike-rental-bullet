const express = require("express");
const router = express.Router();

const {
    authenticate,
    authorize
} = require("../middleware/auth");

const {
    createReport,
    getAllReports
} = require("../controllers/reports.controller");

// Submit a damage report (authenticated users)
router.post("/", authenticate, createReport);

// Get all damage reports (admin only)
router.get("/", authenticate, authorize("admin"), getAllReports);

module.exports = router;