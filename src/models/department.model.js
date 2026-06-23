const db = require("../config/db");
const pool = require('../config/db');

exports.create = async (name, description) => {
  const [res] = await db.execute(
    `INSERT INTO departments (name, description) VALUES (?, ?)`,
    [name, description]
  );
  return res.insertId;
};

exports.getAll = async () => {
 const [rows] = await pool.query(
  `SELECT * FROM departments`
);

  return rows;
};

exports.update = async (id, name, description) => {
  await db.execute(
    `UPDATE departments SET name=?, description=? WHERE id=?`,
    [name, description, id]
  );
};

exports.remove = async (id) => {
  await db.execute(
    `UPDATE departments SET is_active=0 WHERE id=?`,
    [id]
  );
};
