const db = require('../config/db');

exports.add = async ({ user_id, action }) => {
  await db.execute(
    `INSERT INTO activity_logs (user_id, action)
     VALUES (?,?)`,
    [user_id, action]
  );
};