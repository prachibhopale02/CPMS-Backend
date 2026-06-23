const db = require("../config/db");

const Project = {};

/* =========================
   GET ALL PROJECTS
========================= */
Project.getAll = async () => {
  const [rows] = await db.execute(
    `SELECT id, title, status, department_id, start_date, end_date
     FROM projects`
  );
  return rows;
};

/* =========================
   CREATE PROJECT
========================= */
Project.create = async (data) => {
  const [res] = await db.execute(
    `INSERT INTO projects (title, department_id, start_date, end_date, status)
     VALUES (?, ?, ?, ?, ?)`,
    [
      data.title,
      data.department_id,
      data.start_date || null,
      data.end_date || null,
      data.status || "active",
    ]
  );
  return res.insertId;
};

/* =========================
   UPDATE PROJECT
========================= */
Project.update = async (id, data) => {
  await db.execute(
    `UPDATE projects 
     SET title=?, department_id=?, start_date=?, end_date=?, status=?
     WHERE id=?`,
    [
      data.title,
      data.department_id,
      data.start_date || null,
      data.end_date || null,
      data.status || "active",
      id,
    ]
  );
};

/* =========================
   DELETE PROJECT
========================= */
Project.remove = async (id) => {
  await db.execute(`DELETE FROM projects WHERE id=?`, [id]);
};

/* =========================
   FIND PROJECT BY ID
========================= */
Project.findById = async (id) => {
  const [rows] = await db.execute(
    `SELECT id, title, status, department_id, start_date, end_date 
     FROM projects WHERE id=?`,
    [id]
  );
  return rows[0];
};

module.exports = Project;
