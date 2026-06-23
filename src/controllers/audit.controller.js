const db = require("../config/db");

exports.getAuditLogs = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        id,
        user_name,
        action,
        status,
        created_at
      FROM audit_logs
      ORDER BY created_at DESC
    `);

    res.json(rows);
  } catch (err) {
    console.error("AUDIT LOG FETCH ERROR:", err);
    res.status(500).json({ message: "Failed to fetch audit logs" });
  }
};
