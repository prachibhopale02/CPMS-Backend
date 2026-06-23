const db = require("../config/db");

/* =========================
   CREATE NEW STATUS (KEEP OLD)
========================= */
exports.createNewStatus = async ({
  user_id,
  task_id,
  work_description,
  work_hours,
  status_date,
  status,
  attachment,
}) => {
 const [result] = await db.execute(
  `INSERT INTO daily_status
   (
     user_id,
     task_id,
     work_description,
     work_hours,
     status_date,
     status,
     attachment
   )
   VALUES (?, ?, ?, ?, ?, ?, ?)`,
  [
    user_id,
    task_id,
    work_description,
    work_hours,
    status_date,
    status,
    attachment,
  ]
);

 return {
  id: result.insertId,
  user_id,
  task_id,
  work_description,
  work_hours,
  status_date,
  status,
  attachment,
};
};

/* =========================
   GET ALL STATUS BY USER
========================= */
exports.getByUser = async (user_id) => {
  const [rows] = await db.execute(
    `SELECT 
        ds.id,
        ds.user_id,
        ds.task_id,
        ds.work_description,
        ds.work_hours,
       DATE(ds.created_at) AS display_date
        ds.status,
        ds.attachment,
        t.title AS task_title
     FROM daily_status ds
     LEFT JOIN tasks t ON ds.task_id = t.id
     WHERE ds.user_id = ?
     ORDER BY ds.created_at DESC`,
    [user_id]
  );

  return rows;
};

/* =========================
   GET STATUS BY USER + TASK + DATE
========================= */
exports.getByUserTaskDate = async (user_id, task_id, status_date) => {
  const [rows] = await db.execute(
    `SELECT *
     FROM daily_status
     WHERE user_id = ? AND task_id = ? AND status_date = ?`,
    [user_id, task_id, status_date]
  );

  return rows;
};

/* =========================
   GET LATEST STATUS FOR A TASK
========================= */
exports.getLatestByUserTask = async (user_id, task_id) => {
  const [rows] = await db.execute(
    `SELECT *
     FROM daily_status
     WHERE user_id = ? AND task_id = ?
     ORDER BY id DESC
     LIMIT 1`,
    [user_id, task_id]
  );

  // ✅ Return the latest status row, or null if none
  return rows.length > 0 ? rows[0] : null;
};
