const statusModel = require("../models/status.model");
const db = require("../config/db");

/* =========================
   GET DAILY STATUS BY USER
========================= */
exports.getByUser = async (req, res) => {
  try {
    const userId = req.params.userId;

    const [rows] = await db.execute(
      `
    SELECT
    ds.id,
    ds.user_id,
    ds.task_id,
    ds.status,
    ds.work_description,
    ds.work_hours,
    ds.attachment,

    DATE_FORMAT(ds.status_date,'%Y-%m-%d') AS display_date,

    t.title AS task_title,
    DATE_FORMAT(t.due_date,'%Y-%m-%d') AS due_date,

    DATE_FORMAT(tc.completion_date,'%Y-%m-%d') AS completion_date

FROM daily_status ds

LEFT JOIN tasks t
    ON ds.task_id = t.id

LEFT JOIN (
    SELECT
        task_id,
        MAX(date) AS completion_date
    FROM task_comments
    GROUP BY task_id
) tc
    ON tc.task_id = t.id

WHERE ds.user_id = ?

ORDER BY ds.status_date DESC;
      `,
      [userId]
    );

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Failed to load daily status",
    });
  }
};
/* =========================
   UPDATE DAILY STATUS
   (Edited -> now creates new row, keeps old history)
========================= */

exports.update = async (req, res) => {
  try {
    const user_id = req.user.id;
 const {
  task_id,
  work_description,
  work_hours,
  status,
} = req.body;

const attachment = req.file
  ? req.file.filename
  : null;

    if (!task_id || !work_description) {
      return res.status(400).json({ message: "Missing task or description" });
    }

    const status_date = new Date()
  .toLocaleString("sv-SE", { timeZone: "Asia/Kolkata" })
  .replace(" ", "T");

    const normalizedStatus = (status || "todo")
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-");

    const allowedStatuses = ["todo", "in-progress", "completed"];

    if (!allowedStatuses.includes(normalizedStatus)) {
      return res.status(400).json({
        message: "Invalid status value"
      });
    }

    // INSERT DAILY STATUS
    const newStatus = await statusModel.createNewStatus({
      user_id,
      task_id,
      work_description,
      work_hours,
      status_date,
      status: normalizedStatus,
      attachment,
    });

    // 🔥 UPDATE TASK PROGRESS
    const progressMap = {
      "todo": 0,
      "in-progress": 50,
      "completed": 100
    };

    await db.execute(
      `UPDATE tasks SET status = ?, progress = ? WHERE id = ?`,
      [normalizedStatus, progressMap[normalizedStatus], task_id]
    );

    res.json({ success: true, id: newStatus.id });

  } catch (err) {
    console.error("UPDATE ERROR:", err);
    res.status(500).json({ message: "Update failed", error: err.message });
  }
};
/* =========================
   MANAGER VIEW - DEPARTMENT WISE
========================= */
exports.getByDepartment = async (req, res) => {
  try {
    const managerId = req.user.id;

    const [[manager]] = await db.execute(
      "SELECT department_id FROM users WHERE id = ?",
      [managerId]
    );

    if (!manager) {
      return res.status(404).json({ message: "Manager not found" });
    }

    const [rows] = await db.execute(
      `
      SELECT
        ds.id,
        ds.created_at,
        ds.work_description,
        ds.work_hours,
        ds.status,
        t.title AS taskTitle,
        u.name AS employeeName
      FROM daily_status ds
      JOIN users u ON ds.user_id = u.id
      LEFT JOIN tasks t ON ds.task_id = t.id
      WHERE u.department_id = ?
      ORDER BY ds.created_at DESC
      `,
      [manager.department_id]
    );

    res.json(rows);
  } catch (err) {
    console.error("DEPARTMENT STATUS ERROR:", err);
    res.status(500).json({
      message: "Failed to fetch department daily status",
    });
  }
};

/* =========================
   GET MY STATUS
========================= */
exports.getMyStatus = async (req, res) => {
  try {
    const userId = req.user.id;

    // ✅ fetch latest status for all tasks of this user
    const tasks = await db.execute(
      "SELECT id FROM tasks WHERE assigned_to = ?", // or your assigned field
      [userId]
    );
    const latestStatuses = [];

    for (const task of tasks[0]) {
      const latest = await statusModel.getLatestByUserTask(userId, task.id);
      if (latest) latestStatuses.push(latest);
    }

    res.json(latestStatuses);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
exports.getDailyStatusCalendar = async (req, res) => {
  try {

    const [rows] = await db.query(`
      SELECT
        ds.id,
       DATE_FORMAT(
      CONVERT_TZ(
        ds.status_date,
        '+00:00',
        '+00:00'
      ),
      '%Y-%m-%d'
    ) AS display_date,
        ds.work_description,
        ds.work_hours,
        ds.status,
    ds.attachment,
        u.name AS employee_name,
        t.id AS task_id,
        t.title AS task_title

      FROM daily_status ds
      LEFT JOIN users u
        ON u.id = ds.user_id
      LEFT JOIN tasks t
        ON t.id = ds.task_id

      ORDER BY ds.created_at DESC
    `);

    const grouped = {};

    rows.forEach((r) => {

     const key = `${r.display_date}_${r.employee_name}`;

      if (!grouped[key]) {
        grouped[key] = {
          date: r.display_date,
          employee_name: r.employee_name,
          entries: [],
        };
      }

      grouped[key].entries.push({
        task_id: r.task_id,
        task_title: r.task_title,
        status: r.status,
        description: r.work_description,
        hours: r.work_hours,
        attachment: r.attachment,
      });

    });

    res.json(Object.values(grouped));

  } catch (err) {
    console.error(err);

    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};
exports.getManagerDailyStatusCalendar = async (req, res) => {
  try {

    const managerId = req.user.id;

    const [[manager]] = await db.execute(
      "SELECT department_id FROM users WHERE id=?",
      [managerId]
    );

    const [rows] = await db.execute(
      `
      SELECT

        ds.id,
        DATE(ds.created_at) AS status_date
        ds.work_description,
        ds.work_hours,
        ds.status,
        ds.attachment,

        u.name employee_name,

        t.title task_title

      FROM daily_status ds

      LEFT JOIN users u
        ON ds.user_id=u.id

      LEFT JOIN tasks t
        ON ds.task_id=t.id

      WHERE u.department_id=?

     ORDER BY ds.created_at DESC
      `,
      [manager.department_id]
    );

    const grouped = {};

    rows.forEach((r) => {

      const key =
        `${r.status_date}_${r.employee_name}`;

      if (!grouped[key]) {

        grouped[key] = {

          date: r.status_date,
          employee_name: r.employee_name,
          entries: [],
        };

      }

      grouped[key].entries.push({

        task_title: r.task_title,
        status: r.status,
        description: r.work_description,
        hours: r.work_hours,
        attachment: r.attachment,

      });

    });

    res.json(Object.values(grouped));

  } catch (err) {

    console.log(err);

    res.status(500).json({
      message: err.message,
    });

  }
};