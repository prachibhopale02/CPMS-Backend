const express = require("express");
const router = express.Router();
const { getProjectChanges } = require("../controllers/projectChanges.controller");
const authMiddleware = require("../middleware/auth.middleware");

router.get("/", authMiddleware, getProjectChanges);

module.exports = router;
