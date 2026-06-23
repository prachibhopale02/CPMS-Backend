const db = require("../config/db");

// =========================
// Get all employees of a department
// =========================
exports.getEmployeesByDepartment = async (req, res) => {
  try {
    const { departmentId } = req.params;
    const [employees] = await db.query(
      "SELECT id, name, email, role, department_id, mobile FROM users WHERE department_id = ? AND role = 'employee'",
      [departmentId]
    );
    res.json(employees);
  } catch (err) {
    console.error("Get Employees Error:", err);
    res.status(500).json({ message: "Failed to fetch employees" });
  }
};

// =========================
// Get all tasks of a department
// =========================
// Get all tasks of a department with dynamic progress
exports.getTasksByDepartment = async (req, res) => {
  try {
    const { departmentId } = req.params;
    const [tasks] = await db.query(
      `SELECT t.id, t.project_id, t.title, t.status, t.progress, t.assigned_to, t.assigned_by
       FROM tasks t
       LEFT JOIN projects p ON t.project_id = p.id
       WHERE t.department_id = ?`,
      [departmentId]
    );

    // Dynamically set progress based on status
    const updatedTasks = tasks.map((task) => {
      let progress = 0;
      if (task.status === "todo") progress = 0;
      else if (task.status === "in-progress") progress = 50;
      else if (task.status === "completed") progress = 100;
      return { ...task, progress };
    });

    res.json(updatedTasks);
  } catch (err) {
    console.error("Get Tasks Error:", err);
    res.status(500).json({ message: "Failed to fetch tasks" });
  }
};

// =========================
// Get all projects of a department
// =========================
exports.getProjectsByDepartment = async (req, res) => {
  try {
    const { departmentId } = req.params;
    const [projects] = await db.query(
      `SELECT id, title AS name, start_date AS startDate, end_date AS endDate, progress, status
       FROM projects
       WHERE department_id = ?`,
      [departmentId]
    );
    res.json(projects);
  } catch (err) {
    console.error("Get Projects Error:", err);
    res.status(500).json({ message: "Failed to fetch projects" });
  }
};

// =========================
// Get today's attendance for a department
// =========================
exports.getTodaysAttendance = async (req, res) => {
  try {
    const { departmentId } = req.params;
    const today = new Date().toISOString().split("T")[0];

    const [attendance] = await db.query(
      `SELECT a.id, a.employee_id, a.status, a.date, a.check_in
       FROM attendance a
       JOIN users u ON a.employee_id = u.id
       WHERE u.department_id = ? AND DATE(a.date) = ?`,
      [departmentId, today]
    );

    res.json(attendance);
  } catch (err) {
    console.error("Get Attendance Error:", err);
    res.status(500).json({ message: "Failed to fetch attendance" });
  }
};
