const db = require("../config/db");
const bcrypt = require("bcryptjs");

const User = {};

/* =========================
   CREATE USER (normal registration)
========================= */
User.create = async (data) => {
  const hashedPassword = data.password ? await bcrypt.hash(data.password, 10) : null;

  const [res] = await db.execute(
    `INSERT INTO users 
     (name, email, mobile, password, role, department_id, password_set, password_token, token_expires)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.name ?? null,
      data.email ?? null,
      data.mobile ?? null,
      hashedPassword,
      data.role ?? null,
      data.department_id ?? null,
      hashedPassword ? 1 : 0,
      data.password_token ?? null,
      data.token_expires ?? null
    ]
  );

  return res.insertId;
};

/* =========================
   CREATE USER WITHOUT PASSWORD
   (for admin to create manager/employee)
========================= */
User.createWithoutPassword = async (data) => {
  const [res] = await db.execute(
    `INSERT INTO users 
(name, email, mobile, role, department_id, custom_fields, password_set, password_token, token_expires)
VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)`,
   [
  data.name ?? null,
  data.email ?? null,
  data.mobile ?? null,
  data.role ?? null,
  data.department_id ?? null,
  JSON.stringify(data.custom_fields ?? {}),
  data.password_token ?? null,
  data.token_expires ?? null,
]
  );

  return res.insertId;
};

/* =========================
   FIND BY EMAIL OR MOBILE
========================= */
User.findByIdentifier = async (identifier) => {
  const [rows] = await db.execute(
    `SELECT * FROM users WHERE (email = ? OR mobile = ?) AND is_deleted = 0`,
    [identifier, identifier]
  );
  return rows[0];
};

/* =========================
   FIND BY ID
========================= */
User.findById = async (id) => {
  const [rows] = await db.execute(
    `SELECT * FROM users WHERE id = ? AND is_deleted = 0`,
    [id]
  );
  return rows[0];
};

/* =========================
   FIND BY PASSWORD TOKEN
========================= */
User.findByToken = async (token) => {
  const [rows] = await db.execute(
    `SELECT * FROM users 
     WHERE password_token = ? AND is_deleted = 0`,
    [token]
  );
  return rows[0];
};

/* =========================
   UPDATE PASSWORD (FIRST LOGIN / SIGNUP)
========================= */
User.updatePassword = async (id, password) => {
  const hashedPassword = await bcrypt.hash(password, 10);

  await db.execute(
    `UPDATE users
     SET password = ?, 
         password_set = 1,
         password_token = NULL,
         token_expires = NULL
     WHERE id = ? AND is_deleted = 0`,
    [hashedPassword, id]
  );
};

/* =========================
   VERIFY PASSWORD (LOGIN)
========================= */
User.verifyPassword = async (user, password) => {
  if (!user.password) return false;
  return await bcrypt.compare(password, user.password);
};

/* =========================
   GET ALL USERS
========================= */
User.getAll = async () => {
  const [rows] = await db.execute(`
    SELECT 
      u.id,
      u.name,
      u.email,
      u.mobile,
      u.role,
      u.department_id,
      u.custom_fields,
      d.name AS department
    FROM users u
    LEFT JOIN departments d ON d.id = u.department_id
    WHERE u.is_deleted = 0
  `);
  return rows;
};
/* =========================
   UPDATE USER
========================= */
User.update = async (id, data) => {
  await db.execute(
    `UPDATE users
    SET name = ?,
    email = ?,
    mobile = ?,
    department_id = ?,
    custom_fields = ?
     WHERE id = ?`,
[
  data.name ?? null,
  data.email ?? null,
  data.mobile ?? null,
  data.department_id ?? null,
  JSON.stringify(data.custom_fields ?? {}),
  id
]
  );
};

/* =========================
   REMOVE USER
========================= */
User.remove = async (id) => {
  await db.execute(
    `DELETE FROM users WHERE id = ?`,
    [id]
  );
};
/* =========================
   GET USERS BY ROLE
========================= */
User.getByRole = async (role) => {
  const [rows] = await db.execute(
    `SELECT 
      u.id,
      u.name,
      u.email,
      u.mobile,
      u.department_id,
      d.name AS department
     FROM users u
     LEFT JOIN departments d ON d.id = u.department_id
     WHERE u.role = ? AND u.is_deleted = 0`,
    [role]
  );

  return rows;
};
module.exports = User;