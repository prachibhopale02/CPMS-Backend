const db = require("../config/db");

const CustomField = {};

/* =========================
   CREATE FIELD
========================= */
CustomField.create = async (data) => {
  const [res] = await db.execute(
    `INSERT INTO user_custom_field_definitions 
     (field_name, field_type, role) 
     VALUES (?, ?, ?)`,
    [
      data.field_name ?? null,
      data.field_type ?? "text",
      data.role ?? null
    ]
  );

  return res.insertId;
};

/* =========================
   GET FIELDS BY ROLE
========================= */
CustomField.getByRole = async (role) => {
  const [rows] = await db.execute(
    `SELECT * 
     FROM user_custom_field_definitions 
     WHERE role = ? AND is_active = 1`,
    [role]
  );

  return rows;
};

/* =========================
   GET ALL FIELDS
========================= */
CustomField.getAll = async () => {
  const [rows] = await db.execute(
    `SELECT * 
     FROM user_custom_field_definitions 
     WHERE is_active = 1`
  );

  return rows;
};

module.exports = CustomField;