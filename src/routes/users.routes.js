const express = require("express");
const router = express.Router();

const usersController = require("../src/controllers/users.controller");
const { authenticate } = require("../middleware/auth");

router.use(authenticate);

router.get("/me", usersController.getMe);
router.patch("/me", usersController.updateMe);
router.get("/me/stats", usersController.getMyStats);

module.exports = router;
