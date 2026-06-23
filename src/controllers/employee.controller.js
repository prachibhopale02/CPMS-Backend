const User = require("../models/user.model");
const pool = require("../config/db");


/* =========================
   GET ALL EMPLOYEES
========================= */
exports.getAllEmployees = async (req, res) => {
  try {
    const employees = await User.getByRole("employee");

    // 🔥 ensure always array
    res.json(Array.isArray(employees) ? employees : []);
    
  } catch (err) {
    console.error("GET EMPLOYEES ERROR:", err); // 🔥 important
    res.status(500).json({ 
      message: "Server error",
      error: err.message 
    });
  }
};
/* =========================
   CREATE EMPLOYEE
========================= */
exports.createEmployee = async (req, res) => {
  try {
   const { name, email, department_id, mobile, custom_fields } = req.body;



    if (!department_id) {
      return res.status(400).json({
        message: "Department is required",
      });
    }

    // ✅ CHECK ACTIVE DEPARTMENT HERE
    const [dept] = await pool.query(
      "SELECT id FROM departments WHERE id = ? AND is_active = 1",
      [Number(department_id)]
    );


    if (!dept.length) {
      return res.status(400).json({
        message: "Cannot create employee. Department is inactive or does not exist.",
      });
    }

    if (!name || !email) {
      return res.status(400).json({
        message: "Name and email are required",
      });
    }

    const exists = await User.findByEmail(email);
    if (exists) {
      return res.status(400).json({
        message: "Email already exists",
      });
    }

   const id = await User.create({
  name,
  email,
  role: "employee",
  department_id,
  mobile,
  custom_fields // ✅ ADD THIS
});

    res.status(201).json({ message: "Employee created", id });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


/* =========================
   UPDATE EMPLOYEE
========================= */
exports.updateEmployee = async (req, res) => {
  try {
    const { name, email, department_id, mobile, custom_fields } = req.body;
    const { id } = req.params;
if (department_id) {
  const [dept] = await pool.query(
    "SELECT id FROM departments WHERE id = ? AND is_active = 1",
    [department_id]
  );

  if (!dept.length) {
    return res.status(400).json({
      message: "Department is inactive or does not exist"
    });
  }
}
    // 🔥 GET EXISTING
  if (!existing) {
  return res.status(404).json({
    message: "Employee not found"
  });
}

    // 🔥 SAFE PARSE
   let existingFields = {};

if (existing.custom_fields) {
  if (typeof existing.custom_fields === "object") {
    existingFields = existing.custom_fields;
  } else {
    try {
      existingFields = JSON.parse(existing.custom_fields);
    } catch {
      existingFields = {};
    }
  }
}
    // 🔥 UPDATE
    await User.update(id, {
      name,
      email,
      mobile,
      department_id,
      custom_fields: mergedFields
    });

    res.json({ message: "Employee updated" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   DELETE EMPLOYEE
========================= */
exports.deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    await User.remove(id);
    res.json({ message: "Employee deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
