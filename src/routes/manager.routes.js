const express = require("express");
const router = express.Router();
const managerController = require("../controllers/manager.controller");
const authMiddleware = require("../middleware/auth.middleware");

// All manager routes require auth
router.use(authMiddleware);

// GET manager dashboard
router.get("/dashboard", managerController.getDashboard);

module.exports = router;