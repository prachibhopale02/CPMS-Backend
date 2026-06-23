const db = require('../config/db');

exports.create = async ({ user_id, title, message }) => {
  await db.execute(
    `INSERT INTO notifications (user_id,title,message)
     VALUES (?,?,?)`,
    [user_id, title, message]
  );
};

exports.getByUser = async (user_id) => {
  const [rows] = await db.execute(
    `SELECT * FROM notifications WHERE user_id=?`,
    [user_id]
  );
  return rows;
};