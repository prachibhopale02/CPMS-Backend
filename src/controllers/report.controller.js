const db = require("../config/db");

exports.getProjectProgress = async (req, res) => {
  try {
    const [projects] = await db.execute(`
      SELECT 
        p.id,
        p.title,
        d.name AS department,
        p.start_date,
        p.end_date,
        p.status
      FROM projects p
      LEFT JOIN departments d ON d.id = p.department_id
    `);

    const today = new Date();

    const data = projects.map(p => {
      let progress = 0;

      if (p.start_date && p.end_date) {
        const start = new Date(p.start_date);
        const end = new Date(p.end_date);
        const totalDays = (end - start) / (1000 * 60 * 60 * 24);
        const elapsedDays = (today - start) / (1000 * 60 * 60 * 24);
        progress = Math.min(Math.max((elapsedDays / totalDays) * 100, 0), 100);
        progress = Math.round(progress);
      }

      return {
        id: p.id,
        name: p.title,
        department: p.department || "Unknown",
        progress,
        status: p.status || "Active",
      };
    });

    res.json(data);
  } catch (err) {
    console.error("Project progress error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
exports.departmentPerformance = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        d.name AS department,
        COUNT(p.id) AS projects
      FROM projects p
      JOIN departments d ON p.department_id = d.id
      GROUP BY d.name
    `);

    res.json(rows);
  } catch (error) {
    console.error("DEPARTMENT PERFORMANCE ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.attendanceReport = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        a.id,
        a.employee_id,
        u.name AS employeeName,
        d.name AS department,
        a.status,
        DATE_FORMAT(a.date, '%Y-%m-%d') AS date,
        TIME_FORMAT(a.check_in, '%H:%i:%s') AS check_in
      FROM attendance a
      JOIN users u ON a.employee_id = u.id
      JOIN departments d ON u.department_id = d.id
      WHERE u.role = 'employee'
      ORDER BY a.date DESC, a.check_in DESC
    `);

    console.log("✅ Attendance rows:", rows.length);
    res.json(rows);
  } catch (error) {
    console.error("ATTENDANCE REPORT ERROR:", error);
    res.status(500).json({ message: "Attendance report failed" });
  }
};


exports.todaysAttendance = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        a.id,
        a.employee_id,
        u.name AS employeeName,
        d.name AS department,
        a.status,
        DATE_FORMAT(a.date, '%Y-%m-%d') AS date,
        TIME_FORMAT(a.check_in, '%H:%i:%s') AS check_in
      FROM attendance a
      JOIN users u ON a.employee_id = u.id
      JOIN departments d ON u.department_id = d.id
      WHERE a.date = CURDATE()
        AND u.role = 'employee'
      ORDER BY a.check_in ASC
    `);

    res.json(rows);
  } catch (err) {
    console.error("TODAY ATTENDANCE ERROR:", err);
    res.status(500).json({ message: "Today attendance failed" });
  }
};
/* ===================================================
   EMPLOYEE WORKLOAD REPORT
=================================================== */
exports.getEmployeeWorkloadReport = async (req, res) => {
  try {
    const {
      startDate,
      endDate,
      taskId,
      employeeId,
    } = req.query;

    let whereClause = `
      WHERE 1=1
    `;

    const params = [];

    // Employee Filter
    if (employeeId && employeeId !== "all") {
      whereClause += `
        AND u.id = ?
      `;
      params.push(employeeId);
    }

    // Date Filter
   if (startDate && endDate) {
  whereClause += `
    AND DATE(
      CONVERT_TZ(
        ds.status_date,
        '+00:00',
        '+00:00'
      )
    ) BETWEEN ? AND ?
  `;

  params.push(startDate);
  params.push(endDate);
}
    if (taskId && taskId !== "all") {
  whereClause += `
    AND t.id = ?
  `;
  params.push(taskId);
}

    /* =========================
       DAILY STATUS DATA
    ========================= */
    const [dailyStatus] = await db.execute(
      `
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

        ds.work_hours,
        ds.work_description,
        ds.status,
        ds.attachment,
        u.id AS employee_id,
        u.name AS employee_name,

        t.id AS task_id,
        t.title AS task_title,
        t.priority,

        p.title AS project_name

      FROM daily_status ds

      LEFT JOIN users u
        ON u.id = ds.user_id

      LEFT JOIN tasks t
        ON t.id = ds.task_id

      LEFT JOIN projects p
        ON p.id = t.project_id

      ${whereClause}

      ORDER BY ds.status_date DESC
      `,
      params
    );

    /* =========================
       SUMMARY
    ========================= */
    let summaryWhere = `
      WHERE 1=1
    `;

    const summaryParams = [];
if (employeeId && employeeId !== "all") {
  summaryWhere += `
    AND (
      t.assigned_to = ?
      OR JSON_CONTAINS(
          t.secondary_employees,
          CAST(? AS JSON)
      )
    )
  `;

  summaryParams.push(employeeId);
  summaryParams.push(employeeId);
}

    const [[summary]] = await db.execute(
      `
      SELECT

        COUNT(*) AS totalAssignedTasks,

        SUM(
          CASE
          WHEN LOWER(t.status)
          != 'completed'
          THEN 1
          ELSE 0
          END
        ) AS activeTasks,

        SUM(
          CASE
          WHEN LOWER(t.status)
          = 'completed'
          THEN 1
          ELSE 0
          END
        ) AS completedTasks

      FROM tasks t

      ${summaryWhere}
      `,
      summaryParams
    );

    /* =========================
       TOTAL HOURS
    ========================= */
    let hoursWhere = `
      WHERE 1=1
    `;

    const hoursParams = [];

    if (employeeId && employeeId !== "all") {
      hoursWhere += `
        AND ds.user_id = ?
      `;
      hoursParams.push(employeeId);
    }

    if (startDate && endDate) {
      hoursWhere += `
        AND DATE(ds.status_date)
        BETWEEN ? AND ?
      `;
      hoursParams.push(startDate);
      hoursParams.push(endDate);
    }
if (taskId && taskId !== "all") {
  hoursWhere += `
    AND ds.task_id = ?
  `;
  hoursParams.push(taskId);
}
    const [[hoursRow]] = await db.execute(
      `
      SELECT
        IFNULL(
          SUM(ds.work_hours),
          0
        ) AS totalHours

      FROM daily_status ds

      ${hoursWhere}
      `,
      hoursParams
    );

    /* =========================
       CURRENT WORKLOAD
    ========================= */
    let workloadWhere = `
      WHERE 1=1
    `;

    const workloadParams = [];

if (employeeId && employeeId !== "all") {
  workloadWhere += `
    AND (
      t.assigned_to = ?
      OR JSON_CONTAINS(
          t.secondary_employees,
          CAST(? AS JSON)
      )
    )
  `;

  workloadParams.push(employeeId);
  workloadParams.push(employeeId);
}
if (taskId && taskId !== "all") {
  workloadWhere += `
    AND t.id = ?
  `;
  workloadParams.push(taskId);
}
const [workload] = await db.execute(
`
SELECT
    t.id,
    t.title,
    t.priority,
    t.status,

    DATE_FORMAT(
      t.due_date,
      '%Y-%m-%d'
    ) AS due_date,

    p.title AS project_name,

    GROUP_CONCAT(
      DISTINCT eu.name
      ORDER BY eu.name
      SEPARATOR ', '
    ) AS employee_names,
     tc.date AS comment_date

FROM tasks t

LEFT JOIN projects p
  ON p.id = t.project_id

  LEFT JOIN task_comments tc
   ON t.id = tc.task_id
   
LEFT JOIN users eu
  ON (
       eu.id = t.assigned_to
       OR JSON_CONTAINS(
            t.secondary_employees,
            CAST(eu.id AS JSON)
          )
     )

${workloadWhere}

GROUP BY
  t.id,
  t.title,
  t.priority,
  t.status,
  t.due_date,
  p.title,
  tc.date

ORDER BY t.due_date ASC
`,
workloadParams
);

    res.json({
      success: true,

      summary: {
        totalAssignedTasks:
          summary.totalAssignedTasks || 0,

        activeTasks:
          summary.activeTasks || 0,

        completedTasks:
          summary.completedTasks || 0,

        totalHours:
          hoursRow.totalHours || 0,
      },

      workload,

      dailyStatus,
    });
  } catch (err) {
    console.error(
      "WORKLOAD REPORT ERROR:",
      err
    );

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};