const db = require('../config/db');

exports.add = async ({ task_id, changed_by, status }) => {
  await db.execute(
    `INSERT INTO task_history (task_id, changed_by, status)
     VALUES (?,?,?)`,
    [task_id, changed_by, status]
  );
};

exports.getByTask = async (task_id) => {
  const [rows] = await db.execute(
    `SELECT * FROM task_history WHERE task_id=? ORDER BY created_at`,
    [task_id]
  );
  return rows;
};