const express = require("express");
const router = express.Router();

const {
  getAuditLogs,
  getUserStats,
} = require("../controllers/auditLog.controller");

router.get("/audit-logs", getAuditLogs);
router.get("/user-stats", getUserStats);

module.exports = router;
