const db = require("../config/db");

const Employee = {};

/* =========================
   CREATE EMPLOYEE
========================= */
Employee.create = async (data) => {

  // 🔎 Check if department exists and is active
  if (data.department_id) {
    const [dept] = await db.execute(
      `SELECT id FROM departments WHERE id = ? AND is_active = 1`,
      [data.department_id]
    );

    if (dept.length === 0) {
      throw new Error("Department is inactive or does not exist");
    }
  }

  const [res] = await db.execute(
    `INSERT INTO employees (name, email, department_id, mobileno)
     VALUES (?, ?, ?, ?)`,
    [data.name, data.email, data.department_id || null, data.mobileno || null]
  );

  return res.insertId;
};
try {
   const id = await Employee.create(req.body);
   res.status(201).json({ message: "Employee created", id });
} catch (error) {
   res.status(400).json({ message: error.message });
}

/* =========================
   GET ALL EMPLOYEES
========================= */
Employee.getAll = async () => {
  const [rows] = await db.execute(
    `SELECT * FROM employees WHERE is_deleted=0`
  );
  return rows;
};

/* =========================
   GET EMPLOYEE BY ID
========================= */
Employee.getById = async (id) => {
  const [rows] = await db.execute(
    `SELECT * FROM employees WHERE id=? AND is_deleted=0`,
    [id]
  );
  return rows[0];
};

/* =========================
   UPDATE EMPLOYEE
========================= */
Employee.update = async (id, data) => {
  await db.execute(
    `UPDATE employees SET name=?, email=?, department_id=?, mobileno=? WHERE id=?`,
    [data.name, data.email, data.department_id || null, data.mobileno || null, id]
  );
};

/* =========================
   SOFT DELETE EMPLOYEE
========================= */
Employee.remove = async (id) => {
  await db.execute(
    `UPDATE employees SET is_deleted=1 WHERE id=?`,
    [id]
  );
};

module.exports = Employee;
