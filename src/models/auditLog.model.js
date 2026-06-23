const db = require("../config/db");

const AuditLog = {};

// CREATE LOG
AuditLog.create = async ({
  user_id,
  user_name,
  department,
  role,
  action,
  module,
  status,
}) => {
  const sql = `
    INSERT INTO audit_logs
    (user_id, user_name, department, role, action, module, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;
  await db.execute(sql, [
    user_id,
    user_name,
    department,
    role,
    action,
    module,
    status,
  ]);
};

// GET ALL LOGS
AuditLog.getAll = async () => {
  const [rows] = await db.execute(`
    SELECT 
      id,
      user_name AS user,
      action,
      module,
      DATE_FORMAT(created_at, '%Y-%m-%d %H:%i') AS date,
      status
    FROM audit_logs
    ORDER BY created_at DESC
  `);
  return rows;
};

// USER STATS
AuditLog.getUserStats = async () => {
  const [rows] = await db.execute(`
    SELECT
      user_name AS user,
      department,
      role,
      COUNT(CASE WHEN action = 'Login' THEN 1 END) AS loginCount,
      CASE
        WHEN MAX(created_at) = (
          SELECT MAX(created_at)
          FROM audit_logs al2
          WHERE al2.user_id = audit_logs.user_id
            AND al2.action = 'Login'
        )
        THEN 'Active'
        ELSE 'Inactive'
      END AS lastStatus
    FROM audit_logs
    GROUP BY user_id, user_name, department, role
  `);
  return rows;
};

module.exports = AuditLog;
