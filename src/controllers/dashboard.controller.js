const db = require("../config/db");

exports.stats = async (_, res) => {
  try {
    // total users (employees + managers)
    const [[usersCount]] = await db.execute(
      `SELECT COUNT(*) AS total FROM users WHERE role IN ('employee','manager')`
    );

    // total projects
    const [[projectsCount]] = await db.execute(
      `SELECT COUNT(*) AS total FROM projects`
    );

    // active projects
    const [[activeProjectsCount]] = await db.execute(
      `SELECT COUNT(*) AS total FROM projects WHERE status = 'Active'`
    );

    // completed projects
    const [[completedProjectsCount]] = await db.execute(
      `SELECT COUNT(*) AS total FROM projects WHERE status = 'Completed'`
    );

    // total departments
    const [[departmentsCount]] = await db.execute(
      `SELECT COUNT(*) AS total FROM departments WHERE is_active = 1`
    );

    res.json({
      totalUsers: usersCount.total,
      totalProjects: projectsCount.total,
      activeProjects: activeProjectsCount.total,
      completedProjects: completedProjectsCount.total,
      totalDepartments: departmentsCount.total
    });
  } catch (err) {
    console.error("Dashboard stats error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
exports.getEmployeeDashboard = async (req, res) => {
  try {
    const employeeId = req.user.id;

    // Task Counts
    const [taskRows] = await db.execute(
      `
      SELECT
        COUNT(*) AS totalTasks,

        SUM(
          CASE
            WHEN LOWER(status) = 'completed'
            THEN 1
            ELSE 0
          END
        ) AS completedTasks,

        SUM(
          CASE
            WHEN LOWER(status) != 'completed'
            THEN 1
            ELSE 0
          END
        ) AS pendingTasks

      FROM tasks

      WHERE
      (
        assigned_to = ?
        OR JSON_CONTAINS(
              secondary_employees,
              JSON_ARRAY(?)
        )
      )
      `,
      [employeeId, employeeId]
    );

    // Daily Status Count
    const [statusRows] = await db.execute(
      `
      SELECT COUNT(*) AS totalStatuses
      FROM daily_status
      WHERE user_id = ?
      `,
      [employeeId]
    );

    res.json({
      totalTasks: Number(taskRows[0].totalTasks || 0),
      completedTasks: Number(taskRows[0].completedTasks || 0),
      pendingTasks: Number(taskRows[0].pendingTasks || 0),
      totalStatuses: Number(statusRows[0].totalStatuses || 0),
    });
  } catch (err) {
    console.log(err);

    res.status(500).json({
      message: "Server Error",
    });
  }
};