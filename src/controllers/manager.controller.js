const db = require("../config/db");

/* =========================
   MANAGER DASHBOARD
========================= */
exports.getDashboard = async (req, res) => {
  try {
    const managerId = req.user.id;

    /* -------- MANAGER -------- */
   const [[manager]] = await db.execute(
  `SELECT 
     u.id,
     u.name,
     u.email,
     u.department_id,
     d.name AS department_name
   FROM users u
   LEFT JOIN departments d ON d.id = u.department_id
   WHERE u.id = ? AND u.role = 'manager'`,
  [managerId]
);

    if (!manager) {
      return res.status(404).json({ message: "Manager not found" });
    }

    /* -------- EMPLOYEES -------- */
const [employees] = await db.execute(
  `SELECT 
     u.id,
     u.name,
     u.email,
     d.name AS department_name,
     u.custom_fields
   FROM users u
   LEFT JOIN departments d ON d.id = u.department_id
   WHERE u.role = 'employee' AND u.department_id = ?`,
  [manager.department_id]
);
const parsedEmployees = employees.map(emp => ({
  ...emp,
  custom_fields: (() => {
    if (!emp.custom_fields) return {};
    if (typeof emp.custom_fields === "object") return emp.custom_fields;

    try {
      return JSON.parse(emp.custom_fields);
    } catch {
      return {};
    }
  })()
}));
    /* -------- PROJECTS -------- */
    const [projects] = await db.execute(
      "SELECT id, title, status FROM projects WHERE department_id = ?",
      [manager.department_id]
    );

   res.json({
  manager,
  employees: parsedEmployees,
  projects,
});
  } catch (err) {
    console.error("MANAGER DASHBOARD ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};