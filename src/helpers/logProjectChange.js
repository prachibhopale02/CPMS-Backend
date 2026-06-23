const db = require("../config/db");

async function logProjectChange({
  project_id,
  task_id = null,
  user_id,
  field_changed,
  old_value = null,
  new_value = null,
  status = "Success",
}) {
  try {
    const sql = `
      INSERT INTO project_changes
        (project_id, task_id, user_id, field_changed, old_value, new_value, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    const params = [project_id, task_id, user_id, field_changed, old_value, new_value, status];
    await db.execute(sql, params);
  } catch (err) {
    console.error("Failed to log project change:", err);
  }
}

module.exports = logProjectChange;
