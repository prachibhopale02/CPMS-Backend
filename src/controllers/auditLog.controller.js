const AuditLog = require("../models/auditLog.model");

exports.getAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.getAll();
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch audit logs" });
  }
};

exports.getUserStats = async (req, res) => {
  try {
    const stats = await AuditLog.getUserStats();
    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch user stats" });
  }
};
