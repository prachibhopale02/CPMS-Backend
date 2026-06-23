const db = require("../config/db");

const Task = {};

/* =========================
   CREATE TASK
========================= */
Task.create = async (data) => {
  const {
    title,
    project_id,
    assigned_to,
    secondary_employees = "[]",
    assigned_by = null,
    start_date,
    due_date,
    status = "todo",
    priority = "medium",
    description = "",
    attachment = null,
    department_id = null,
  } = data;

  const [result] = await db.execute(
    `INSERT INTO tasks
     (
       title,
       project_id,
       assigned_to,
       secondary_employees,
       assigned_by,
       start_date,
       due_date,
       status,
       priority,
       description,
       attachment,
       department_id
     )
     VALUES (?, ?, ?, ?, ?, ?, ?, ?,?, ?, ?, ?)`,
    [
      title || null,
      project_id || null,
      assigned_to || null,
      secondary_employees || "[]",
      assigned_by || null,
      start_date || null,
      due_date || null,
      status || "todo",
      priority || "medium",
      description || "",
      attachment || null,
      department_id || null,
    ]
  );

  const [task] = await db.execute(
    `SELECT 
       t.*,
       DATE_FORMAT(t.start_date, '%Y-%m-%d') AS start_date,
       DATE_FORMAT(t.due_date, '%Y-%m-%d') AS due_date
     FROM tasks t
     WHERE id = ?`,
    [result.insertId]
  );

  return task[0];
};
/* =========================
   UPDATE TASK
========================= */
Task.update = async (id, data) => {

  const {
    title,
    project_id,
    assigned_to,
    secondary_employees,
    start_date,
    due_date,
    status,
    priority,
    description,
    attachment,
  } = data;

  await db.execute(
    `
    UPDATE tasks
    SET
      title = ?,
      project_id = ?,
      assigned_to = ?,
      secondary_employees = ?,
      start_date = ?,
      due_date = ?,
      status = ?,
      priority = ?,
      description = ?,
      attachment = COALESCE(?, attachment)

    WHERE id = ?
    `,
    [
      title,
      project_id,
      assigned_to,
      secondary_employees || "[]",
      start_date,
      due_date,
      status,
      priority,
      description,
      attachment,
      id,
    ]
  );

  const [task] = await db.execute(
    `
    SELECT 
      t.*,
      DATE_FORMAT(t.start_date, '%Y-%m-%d') AS start_date,
      DATE_FORMAT(t.due_date, '%Y-%m-%d') AS due_date
    FROM tasks t
    WHERE id = ?
    `,
    [id]
  );

  return task[0];
};
/* =========================
   DELETE TASK
========================= */
Task.delete = async (id) => {
  await db.execute(`DELETE FROM tasks WHERE id = ?`, [id]);
};

/* =========================
   UPDATE STATUS ONLY
========================= */
Task.updateStatus = async (id, status) => {
  await db.execute(
    `UPDATE tasks SET status = ?, updated_at = NOW() WHERE id = ?`,
    [status, id]
  );
};

/* =========================
   GET TASKS BY DEPARTMENT (MANAGER)
========================= */
Task.getTasksByDepartment = async (department_id) => {
  const [rows] = await db.execute(
    `
    SELECT 
      t.id,
      t.title,
      t.project_id,
      t.assigned_to,
t.secondary_employees,

     DATE_FORMAT(t.due_date, '%Y-%m-%d') AS due_date,
DATE_FORMAT(t.start_date, '%Y-%m-%d') AS start_date,
DATE_FORMAT(t.created_at, '%Y-%m-%d') AS created_at,
DATE_FORMAT(t.completed_at, '%Y-%m-%d') AS completed_at,
      t.status,
      t.progress,  
      t.priority,
      t.description,
      t.attachment,
      p.title AS project_name,
      u.name AS assigned_to_name
    FROM tasks t
    LEFT JOIN projects p ON t.project_id = p.id
    LEFT JOIN users u ON t.assigned_to = u.id
    WHERE p.department_id = ?
    ORDER BY t.created_at DESC
    `,
    [department_id]
  );

  return rows;
};


/* =========================
   GET ACTIVE TASKS BY EMPLOYEE
========================= */
Task.getByEmployee = async (employeeId) => {

  const [rows] = await db.execute(
    `
    SELECT 
      t.id,
      t.title,
      t.status,
      t.priority,
      t.assigned_to,
      t.secondary_employees,
      DATE_FORMAT(t.start_date, '%Y-%m-%d') AS start_date,
      DATE_FORMAT(t.due_date, '%Y-%m-%d') AS due_date,
      t.attachment,
     p.title AS projectName

    FROM tasks t

    JOIN projects p 
      ON t.project_id = p.id

    WHERE
      (
        t.assigned_to = ?
        OR JSON_CONTAINS(
            t.secondary_employees,
            JSON_ARRAY(?)
        )
      )

      AND LOWER(t.status) != 'completed'

    ORDER BY t.created_at DESC
    `,
    [employeeId, employeeId]
  );

  return rows;
};
/* =========================
   GET TASK HISTORY
========================= */
Task.getByEmployeeHistory = async (employeeId) => {
  const [rows] = await db.execute(
    `
    SELECT 
      t.id,
      t.title,
      t.status,
      DATE_FORMAT(t.start_date, '%Y-%m-%d') AS start_date,
      DATE_FORMAT(t.due_date, '%Y-%m-%d') AS due_date,
      p.title AS project_name,
      tr.from_user_id,
      tr.to_user_id,
      uf.name AS from_user_name,
      ut.name AS to_user_name,
      tr.reassigned_at
    FROM tasks t
    LEFT JOIN projects p ON t.project_id = p.id
    LEFT JOIN task_reassignments tr ON tr.task_id = t.id
    LEFT JOIN users uf ON tr.from_user_id = uf.id
    LEFT JOIN users ut ON tr.to_user_id = ut.id
    WHERE 
        t.assigned_to = ?
        OR tr.from_user_id = ?
        OR tr.to_user_id = ?
    ORDER BY t.id DESC
    `,
    [employeeId, employeeId, employeeId]
  );

  return rows;
};


/* =========================
   GET ALL TASKS BY EMPLOYEE
========================= */
Task.getAllByEmployee = async (employeeId) => {
  const [rows] = await db.execute(
    `
    SELECT
      t.id,
      t.title,
      t.status,
      t.priority,
      DATE_FORMAT(t.due_date, '%Y-%m-%d') AS due_date,
      DATE_FORMAT(t.start_date, '%Y-%m-%d') AS start_date,
      t.attachment,
      t.project_id,
      p.title AS project_name,
      u.name AS assigned_to_name
    FROM tasks t
    LEFT JOIN projects p ON t.project_id = p.id
    LEFT JOIN users u ON t.assigned_to = u.id
    WHERE
    (
      t.assigned_to = ?
      OR JSON_CONTAINS(
          t.secondary_employees,
          JSON_ARRAY(?)
      )
    )
    ORDER BY t.updated_at DESC
    `,
    [employeeId, employeeId] // ✅ second parameter added
  );

  return rows;
};

/* =========================
   ADD TASK COMMENT
========================= */
Task.addComment = async (task_id, user_id, comment) => {
  if (!comment) return;

  await db.execute(
    `INSERT INTO task_comments (task_id, user_id, comment)
     VALUES (?, ?, ?)`,
    [task_id, user_id, comment]
  );
};

/* =========================
   GET TASK BY ID
========================= */
Task.getById = async (id) => {
  const [rows] = await db.execute(
    `SELECT * FROM tasks WHERE id = ?`,
    [id]
  );
  return rows[0];
};

/* =========================
   GET TASKS BY PROJECT ID
========================= */
Task.getByProjectId = async (projectId) => {
  const [rows] = await db.query(
    `
    SELECT
  t.id,
  t.title,
  t.status,
  t.priority,
  t.start_date,
  t.due_date,
  t.completed_at,
  t.attachment,
  t.assigned_to,
  t.secondary_employees,
  u.name AS assignedTo,
  tc.comment_date
FROM tasks t
LEFT JOIN users u
  ON t.assigned_to = u.id
LEFT JOIN (
    SELECT task_id, MAX(date) AS comment_date
    FROM task_comments
    GROUP BY task_id
) tc
  ON t.id = tc.task_id
WHERE t.project_id = ?
ORDER BY t.due_date ASC;
    `,
    [projectId]
  );

  return rows;
};
Task.updateStatusAndProgress = async (taskId, status, progress) => {
  await db.execute(
    `
    UPDATE tasks
    SET status = ?, progress = ?
    WHERE id = ?
    `,
    [status, progress, taskId]
  );
};

module.exports = Task;
