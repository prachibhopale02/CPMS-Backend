const crypto = require("crypto");
const db = require("../config/db");
const User = require("../models/user.model");
const Task = require("../models/task.model");
const AuditLog = require("../models/auditLog.model");
const bcrypt = require("bcryptjs");

const { hashPassword, comparePassword } = require("../utils/password");
const { signToken } = require("../utils/jwt");

/* =========================
   EMPLOYEE / MANAGER LOGIN
========================= */
exports.login = async (req, res) => {
  try {
    const { identifier, password } = req.body; // email or mobile
    if (!identifier || !password)
      return res.status(400).json({ message: "Identifier and password required" });

    const user = await User.findByIdentifier(identifier);
    if (!user || user.password_set === 0)
      return res.status(400).json({ message: "Invalid credentials or password not set yet" });

    if (!["employee", "manager"].includes(user.role))
      return res.status(403).json({ message: "Access denied" });

    const match = await comparePassword(password, user.password);
    if (!match) return res.status(400).json({ message: "Invalid credentials" });

    const token = signToken({
      id: user.id,
      role: user.role,
      name: user.name,
      department_id: user.department_id
    });
    // =========================
// AUTO ATTENDANCE (EMPLOYEE)
// =========================
if (user.role === "employee") {
  const today = new Date().toISOString().split("T")[0];

  // check if attendance already exists for today
  const [existing] = await db.query(
    `SELECT id FROM attendance 
     WHERE employee_id = ? AND DATE(date) = ?`,
    [user.id, today]
  );

  if (existing.length === 0) {
    await db.query(
  `INSERT INTO attendance 
   (employee_id, status, date, check_in)
   VALUES (?, 'Present', CURDATE(), CURTIME())`,
  [user.id]
);

  }
}

    // ✅ AUDIT LOG: LOGIN
await AuditLog.create({
  user_id: user.id,
  user_name: user.name,
  department: user.department_id,
  role: user.role,
  action: "Login",
  module: "Auth",
  status: "Success",
});

// update user status
await db.execute(
  "UPDATE users SET login_count = login_count + 1, is_active = 1 WHERE id = ?",
  [user.id]
);

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        department_id: user.department_id,
        mobile: user.mobile
      }
    });
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   GET LOGGED-IN USER (/me)
========================= */
exports.getMe = async (req, res) => {
  try {
    const userId = req.user.id;

    // Join users with departments to get department_name
    const [rows] = await db.query(
      `SELECT u.id, u.name, u.email, u.role, u.mobile,u.avatar, u.department_id, d.name AS department_name
       FROM users u
       LEFT JOIN departments d ON u.department_id = d.id
       WHERE u.id = ?`,
      [userId]
    );

    if (rows.length === 0) return res.status(404).json({ message: "User not found" });

    const user = rows[0];

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      department_id: user.department_id,
      department_name: user.department_name || "N/A",
      mobile: user.mobile,
      avatar: user.avatar || null
    });
  } catch (err) {
    console.error("GET ME ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};


/* =========================
   GET TASKS FOR EMPLOYEE
========================= */
exports.getTasksByEmployee = async (req, res) => {
  try {
    const { employeeId } = req.query;
    if (!employeeId) return res.status(400).json({ message: "Employee ID required" });

    const tasks = await Task.getByEmployee(employeeId); // fetch tasks directly from DB
    res.json(tasks);
  } catch (err) {
    console.error("GET TASKS ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   GET EMPLOYEES BY DEPARTMENT
========================= */
exports.getEmployeesByDepartment = async (req, res) => {
  try {
    const { department } = req.query;
    if (!department) return res.status(400).json({ message: "Department required" });

    const allUsers = await User.getAll();
    const employees = allUsers.filter(u => u.role === "employee" && u.department_id == department);

    res.json(employees);
  } catch (err) {
    console.error("GET EMPLOYEES ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   ADMIN CREATES USER
   (Employee / Manager)
========================= */
exports.registerUserByAdmin = async (req, res) => {
  try {
  const { name, email, mobile, role, department_id, custom_fields } = req.body;
  
    if (!name || !email || !mobile || !role)
      return res.status(400).json({ message: "Missing fields" });

    if (!["employee", "manager"].includes(role))
      return res.status(400).json({ message: "Invalid role" });

    const exists = await User.findByIdentifier(email);
    if (exists) return res.status(400).json({ message: "Email already exists" });

    const passwordToken = crypto.randomBytes(32).toString("hex");

 const id = await User.createWithoutPassword({
  name,
  email,
  mobile,
  role,
  department_id: department_id || null,
  custom_fields: custom_fields || {},
  password_token: passwordToken,
  token_expires: new Date(Date.now() + 24 * 60 * 60 * 1000)
});

    res.status(201).json({
      message: "User created. Password setup required.",
      id,
      password_token: passwordToken
    });
  } catch (err) {
    console.error("REGISTER USER ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   SIGNUP / SET PASSWORD
========================= */
exports.signup = async (req, res) => {
  try {
    const { identifier, password } = req.body; // email or mobile
    if (!identifier || !password)
      return res.status(400).json({ message: "Identifier and password required" });

    const user = await User.findByIdentifier(identifier);
    if (!user) return res.status(404).json({ message: "Account not found. Contact admin." });
    if (user.password_set === 1) return res.status(400).json({ message: "Account already activated. Please login." });
    if (password.length < 6) return res.status(400).json({ message: "Password must be at least 6 characters." });

    await User.updatePassword(user.id, password);

    res.json({ message: "Account activated successfully. You can now login." });
  } catch (err) {
    console.error("SIGNUP ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   ADMIN LOGIN
========================= */
exports.adminLogin = async (req, res) => {
  try {
    const { identifier, password } = req.body;
    console.log("🔥 ADMIN LOGIN HIT");


    if (!identifier || !password) {
      return res.status(400).json({ message: "Identifier and password required" });
    }

    const admin = await User.findByIdentifier(identifier);
    if (!admin) {
      return res.status(404).json({ message: "Admin account not found" });
    }

    if (admin.role !== "admin") {
      return res.status(403).json({ message: "Access denied. Admin only." });
    }

    const match = await comparePassword(password, admin.password);
    if (!match) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = signToken({ id: admin.id, role: admin.role });

    // 🔴 CRITICAL: await must NOT fail silently
    await db.execute(
      `INSERT INTO audit_logs
       (user_id, user_name, department, role, action, module, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        admin.id,
        admin.name,
        null,
        "admin",
        "Login",
        "Auth",
        "Success",
      ]
    );
    const [result] = await db.execute(
  `INSERT INTO audit_logs
   (user_id, user_name, department, role, action, module, status)
   VALUES (999, 'ADMIN_DEBUG', NULL, 'admin', 'Login', 'Auth', 'Success')`
);

console.log("AUDIT INSERT RESULT:", result);

    return res.json({
      token,
      user: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error("ADMIN LOGIN ERROR:", error);
    return res.status(500).json({ message: "Server error" });
  }
};


/* =========================
   GET USERS BY ROLE
========================= */
exports.getUsersByRole = async (req, res) => {
  try {
    const role = req.query.role;
    if (!["employee", "manager"].includes(role))
      return res.status(400).json({ message: "Invalid role" });

    const allUsers = await User.getAll();
    const users = allUsers.filter(u => u.role === role);

    res.json(users);
  } catch (err) {
    console.error("GET USERS ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   UPDATE USER (ADMIN)
========================= */
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
   const { name, email, mobile, role, department_id, custom_fields } = req.body;

    if (!id) return res.status(400).json({ message: "User ID required" });
    if (!email) return res.status(400).json({ message: "Email is required" });
    if (!name) return res.status(400).json({ message: "Name is required" });

const updatedData = {
  name,
  email,
  mobile: mobile ?? null,
  role: role ?? null,
  department_id: department_id ?? null,
  custom_fields: custom_fields ?? {}
};

    await User.update(id, updatedData);

    res.json({ message: "User updated successfully" });
  } catch (err) {
    console.error("UPDATE USER ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   DELETE USER (HARD DELETE)
========================= */
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    await User.remove(id);
    res.json({ message: "User deleted successfully" });
  } catch (err) {
    console.error("DELETE USER ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   GET ALL USERS (ADMIN)
========================= */
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.getAll();

    const parsedUsers = users.map(user => {
      let customFields = {};

      if (user.custom_fields) {
        try {
          customFields =
            typeof user.custom_fields === "string"
              ? JSON.parse(user.custom_fields)
              : user.custom_fields;
        } catch {
          customFields = {};
        }
      }

      return {
        ...user,
        custom_fields: customFields
      };
    });

    res.json(parsedUsers);
  } catch (err) {
    console.error("Get users error:", err);  // VERY IMPORTANT
    res.status(500).json({ message: "Server error" });
  }
};
/* =========================
   MANAGER DASHBOARD DATA
========================= */
exports.getManagerDashboard = async (req, res) => {
  try {
    const managerId = req.user.id;
    console.log("🔥 MANAGER DASHBOARD API HIT");
console.log("USER FROM TOKEN:", req.user);


    const [managerRows] = await db.execute(
      `
      SELECT 
        u.id,
        u.name,
        u.email,
        u.avatar,
        u.department_id,
        d.name AS department_name
      FROM users u
      LEFT JOIN departments d ON d.id = u.department_id
      WHERE u.id = ?
      `,
      [managerId]
    );

    if (managerRows.length === 0) {
      return res.status(404).json({ message: "Manager not found" });
    }

    const manager = managerRows[0];

    const allUsers = await User.getAll();
    const employees = allUsers.filter(
      u => u.role === "employee" && u.department_id === manager.department_id
    );

    const Project = require("../models/project.model");
    const allProjects = await Project.getAll();
    const projects = allProjects.filter(
      p => p.department_id === manager.department_id
    );
    console.log("MANAGER DASHBOARD RESPONSE:", manager);

    res.json({ manager, employees, projects });
  } catch (err) {
    console.error("MANAGER DASHBOARD ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getMyTeam = async (req, res) => {
  try {
    const employeeId = req.user.id;

    if (!employeeId) {
      return res.status(400).json({ message: "Employee not identified" });
    }

    const [projects] = await db.query(
      `SELECT DISTINCT project_id FROM tasks WHERE assigned_to = ?`,
      [employeeId]
    );

    if (projects.length === 0) {
      return res.json({ message: "No projects found for this employee", data: [] });
    }

    const projectIds = projects.map(p => p.project_id);
    const placeholders = projectIds.map(() => "?").join(",");

    const [teamRows] = await db.query(
      `SELECT DISTINCT 
          u.id, u.name, u.email, u.mobile, u.role, d.name AS department_name, p.title AS project_title
       FROM tasks t
       JOIN users u ON t.assigned_to = u.id
       LEFT JOIN departments d ON u.department_id = d.id
       JOIN projects p ON t.project_id = p.id
       WHERE t.project_id IN (${placeholders})
         AND u.is_active = 1
         AND u.is_deleted = 0`,
      projectIds
    );

    if (teamRows.length === 0) {
      return res.json({ message: "No team members found", data: [] });
    }

    const team = teamRows.map(row => ({
      id: row.id,
      name: row.name,
      email: row.email,
      mobile: row.mobile,
      role: row.role,
      department_name: row.department_name || "N/A",
      project_title: row.project_title
    }));

    res.json({ data: team });
  } catch (error) {
    console.error("GET MY TEAM ERROR:", error);
    res.status(500).json({ message: "Failed to fetch team members", error: error.message });
  }
};

/* =========================
   LOGOUT
========================= */
exports.logout = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    await AuditLog.create({
      user_id: user.id,
      user_name: user.name,
      department: user.department_id,
      role: user.role,
      action: "Logout",
      module: "Auth",
      status: "Success",
    });

    await db.execute(
      "UPDATE users SET is_active = 0 WHERE id = ?",
      [user.id]
    );

    res.json({ message: "Logged out successfully" });
  } catch (err) {
    console.error("LOGOUT ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};
// GET today's attendance for a department
// GET today's attendance for a department
exports.getAttendanceByDepartment = async (req, res) => {
  try {
    const { departmentId, date } = req.query;
    if (!departmentId || !date) return res.status(400).json({ message: "Department & date required" });

    const [attendanceRows] = await db.query(
      `SELECT a.employee_id, a.status 
       FROM attendance a
       JOIN users u ON a.employee_id = u.id
       WHERE u.department_id = ? AND DATE(a.date) = ?`,
      [departmentId, date]
    );

    res.json(attendanceRows);
  } catch (err) {
    console.error("GET ATTENDANCE ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};
exports.updateMyProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, email, mobile, removeAvatar } = req.body;

    let avatarPath = null;

    if (req.file) {
      avatarPath = `/uploads/avatars/${req.file.filename}`;
    }

    // 🔥 CASE 1: Remove avatar
    if (removeAvatar === "true") {
      await db.query(
        `
        UPDATE users 
        SET name = ?, 
            email = ?, 
            mobile = ?, 
            avatar = NULL
        WHERE id = ?
        `,
        [name, email, mobile, userId]
      );
    }

    // 🔥 CASE 2: New avatar uploaded
    else if (avatarPath) {
      await db.query(
        `
        UPDATE users 
        SET name = ?, 
            email = ?, 
            mobile = ?, 
            avatar = ?
        WHERE id = ?
        `,
        [name, email, mobile, avatarPath, userId]
      );
    }

    // 🔥 CASE 3: No avatar change
    else {
      await db.query(
        `
        UPDATE users 
        SET name = ?, 
            email = ?, 
            mobile = ?
        WHERE id = ?
        `,
        [name, email, mobile, userId]
      );
    }

    // Return updated user
    const [rows] = await db.query(
      `SELECT id, name, email, mobile, avatar FROM users WHERE id = ?`,
      [userId]
    );

    res.json({
      message: "Profile updated successfully",
      user: rows[0]
    });

  } catch (err) {
    console.error("UPDATE PROFILE ERROR:", err);
    res.status(500).json({ message: "Failed to update profile" });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const userId = req.user.id;
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ message: "Old and new password are required" });
    }

    // 1️⃣ Get user
    const [rows] = await db.execute(
      "SELECT password, role FROM users WHERE id = ?",
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const user = rows[0];

    // 2️⃣ Verify old password
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Old password is incorrect" });
    }

    // 3️⃣ Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // 4️⃣ Update password
    await db.execute(
      "UPDATE users SET password = ? WHERE id = ?",
      [hashedPassword, userId]
    );

    // 5️⃣ Audit log
    await AuditLog.create({
      user_id: userId,
      user_name: req.user.name || "User",
      department: req.user.department_id || null,
      role: req.user.role,
      action: "Change Password",
      module: "Auth",
      status: "Success",
    });

    res.json({ message: "Password changed successfully. Please login again." });
  } catch (err) {
    console.error("CHANGE PASSWORD ERROR:", err);
    res.status(500).json({ message: "Failed to change password" });
  }
};
