const express = require("express");
const router = express.Router();
const auditController = require("../controllers/audit.controller");
const auth = require("../middleware/auth.middleware");

router.get("/", auth, auditController.getAuditLogs);

module.exports = router;
