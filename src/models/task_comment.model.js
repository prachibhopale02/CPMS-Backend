const db = require('../config/db');

exports.create = async ({ task_id, user_id, comment }) => {
  await db.execute(
    `INSERT INTO task_comments (task_id,user_id,comment)
     VALUES (?,?,?)`,
    [task_id, user_id, comment]
  );
};

exports.getByTask = async (task_id) => {
  const [rows] = await db.execute(
    `SELECT * FROM task_comments WHERE task_id=?`,
    [task_id]
  );
  return rows;
};