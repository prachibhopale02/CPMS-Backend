const db = require("../config/db");
const Task = require("../models/task.model");
const notifyUser = require("../helpers/notifyUser");



/* =========================
   CREATE TASK
========================= */
exports.createTask = async (req, res) => {
  try {
 const {
  title,
  project_id,
  assigned_to,
  status,
  priority,
  start_date,
  due_date,
  description,
} = req.body;
    /* ===============================
       SECONDARY EMPLOYEES
    =============================== */
let secondaryEmployees = [];

try {
  secondaryEmployees = JSON.parse(
    req.body.secondary_employees || "[]"
  );

  if (!Array.isArray(secondaryEmployees)) {
    secondaryEmployees = [];
  }

  secondaryEmployees = secondaryEmployees.map(Number);

} catch {
  secondaryEmployees = [];
}

    /* ===============================
       PROJECT VALIDATION
    =============================== */

    const [projects] = await db.execute(
      "SELECT status FROM projects WHERE id = ?",
      [project_id]
    );

    if (projects.length === 0) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    if (
      projects[0]?.status
        ?.trim()
        .toLowerCase() === "completed"
    ) {
      return res.status(403).json({
        message:
          "Cannot assign tasks to a completed project",
      });
    }

    /* ===============================
       USER / DEPARTMENT
    =============================== */

    const assigned_by = req.user.id;

    const department_id =
      req.body.department_id ||
      req.user?.department_id;

    if (!department_id) {
      return res.status(400).json({
        message: "Department ID missing",
      });
    }

    /* ===============================
       REQUIRED VALIDATION
    =============================== */

    if (
      !title ||
      !project_id ||
      !assigned_to
    ) {
      return res.status(400).json({
        message: "All fields required",
      });
    }

    /* ===============================
       STATUS VALIDATION
    =============================== */

    const [validStatus] = await db.execute(
      "SELECT name FROM task_status_master WHERE name = ?",
      [status]
    );

    if (!validStatus.length) {
      return res.status(400).json({
        message: "Invalid status",
      });
    }

    /* ===============================
       PRIORITY VALIDATION
    =============================== */

    const [validPriority] = await db.execute(
      "SELECT name FROM task_priority_master WHERE name = ?",
      [priority]
    );

    if (!validPriority.length) {
      return res.status(400).json({
        message: "Invalid priority",
      });
    }

    if (!status || !priority) {
      return res.status(400).json({
        message:
          "Status and Priority are required",
      });
    }

    /* ===============================
       TASK DATA
    =============================== */

    const taskData = {
      title,
      project_id,
      assigned_to, // PRIMARY EMPLOYEE

      // SECONDARY EMPLOYEES ARRAY
      secondary_employees: JSON.stringify(
        secondaryEmployees
      ),

      assigned_by,

      status: status || "todo",

      priority: priority || "medium",

     start_date: start_date || null,

     due_date: due_date || null,

      description: description || "",

      attachment: req.file
        ? `tasks/${req.file.filename}`
        : null,

      department_id,
    };

    /* ===============================
       CREATE TASK
    =============================== */

    const task = await Task.create(taskData);

    /* ===============================
       PRIMARY EMPLOYEE NOTIFICATION
    =============================== */

    await notifyUser(
      assigned_to,
      "New Task Assigned",
      `You have been assigned a new task: ${title}`,
      task.attachment
    );

    /* ===============================
       SECONDARY EMPLOYEE NOTIFICATIONS
    =============================== */

    for (const empId of secondaryEmployees) {
      await notifyUser(
        empId,
        "Secondary Task Assignment",
        `You were added as secondary employee in task: ${title}`,
        task.attachment
      );
    }

    /* ===============================
       SUCCESS RESPONSE
    =============================== */

    res.json({
      task,
      secondary_employees: secondaryEmployees,
      message:
        "Task created successfully",
    });

  } catch (err) {
    console.error("CREATE TASK ERROR:", err);

    res.status(500).json({
      message: "Task save failed",
      error: err.message,
    });
  }
};
/* =========================
   UPDATE TASK
========================= */

exports.updateTask = async (req, res) => {
  try {
    const taskId = req.params.id;

 const {
  title,
  project_id,
  assigned_to,
  secondary_employees,
  start_date,
  due_date,
  priority,
  status,
  description,
  comment,
  extend_comment,
} = req.body;

    /* ===============================
       VALIDATIONS
    =============================== */

    if (status) {
      const [validStatus] = await db.execute(
        "SELECT name FROM task_status_master WHERE name = ?",
        [status]
      );
      if (!validStatus.length) {
        return res.status(400).json({ message: "Invalid status" });
      }
    }

    if (priority) {
      const [validPriority] = await db.execute(
        "SELECT name FROM task_priority_master WHERE name = ?",
        [priority]
      );
      if (!validPriority.length) {
        return res.status(400).json({ message: "Invalid priority" });
      }
    }

    const safe = (value) => {
      if (value === undefined || value === "") return null;
      return value;
    };

    /* ===============================
       1️⃣ GET EXISTING TASK
    =============================== */

    const [existingRows] = await db.execute(
      "SELECT assigned_to, due_date FROM tasks WHERE id = ?",
      [taskId]
    );

    if (!existingRows.length) {
      return res.status(404).json({ message: "Task not found" });
    }

    const oldAssigned = existingRows[0].assigned_to;
    const oldDueDate = existingRows[0].due_date;

    const newAssigned = safe(assigned_to);
    const newDueDate = safe(due_date);

    /* ===============================
       FLAGS (🔥 IMPORTANT)
    =============================== */

    const isReassign =
      newAssigned !== null &&
      oldAssigned !== null &&
      parseInt(newAssigned) !== parseInt(oldAssigned);

    const isExtend =
      newDueDate &&
      oldDueDate &&
      new Date(oldDueDate).toISOString() !==
        new Date(newDueDate).toISOString();

    /* ===============================
       2️⃣ HANDLE REASSIGNMENT
    =============================== */

    if (isReassign) {
      await db.execute(
        `INSERT INTO task_reassignments
         (task_id, from_user_id, to_user_id, comment)
         VALUES (?, ?, ?, ?)`,
        [
          taskId,
          oldAssigned,
          newAssigned,
          safe(comment) || "Task reassigned",
        ]
      );
    }

    /* ===============================
       3️⃣ HANDLE DUE DATE EXTENSION
    =============================== */

 if (isExtend) {
  const formatDate = (date) =>
    new Date(date).toISOString().split("T")[0];

  const cleanComment =
    extend_comment && extend_comment.trim()
      ? extend_comment.trim()
      : null;

  const reasonText = cleanComment
    ? ` | Reason: ${cleanComment}`
    : "";

  await db.execute(
    `INSERT INTO task_comments (task_id, user_id, comment)
     VALUES (?, ?, ?)`,
    [
      taskId,
      req.user.id,
      `Due Date Extended from ${formatDate(oldDueDate)} to ${formatDate(newDueDate)}${reasonText}`,
    ]
  );
}

    /* ===============================
       4️⃣ UPDATE TASK
    =============================== */

    const fieldsToUpdate = {
      title: safe(title),
      project_id: safe(project_id),
      assigned_to: newAssigned,
      secondary_employees:
  secondary_employees !== undefined
    ? JSON.stringify(
        Array.isArray(secondary_employees)
          ? secondary_employees
          : JSON.parse(secondary_employees || "[]")
      )
    : null,
      start_date: safe(start_date),
      due_date: newDueDate,
      priority: safe(priority),
      status: safe(status),
      description: safe(description),
    };

    const keys = Object.keys(fieldsToUpdate).filter(
      (k) => fieldsToUpdate[k] !== null
    );

    if (keys.length === 0) {
      return res.status(400).json({
        message: "No valid fields to update",
      });
    }

    const setString = keys.map((k) => `${k} = ?`).join(", ");
    const values = keys.map((k) => fieldsToUpdate[k]);

    const sql = `UPDATE tasks SET ${setString} WHERE id = ?`;
    values.push(taskId);

    const [result] = await db.execute(sql, values);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Task not found" });
    }

    /* ===============================
       SUCCESS RESPONSE
    =============================== */

    res.json({
      message: "Task updated successfully",
      flags: {
        isReassign,
        isExtend,
      },
    });

  } catch (err) {
    console.error("UPDATE TASK ERROR:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};
/* =========================
   DELETE TASK
========================= */
exports.deleteTask = async (req, res) => {
  const { id } = req.params;

  try {
    await Task.delete(id);
    res.json({ message: "Task deleted" });
  } catch (err) {
    console.error("DELETE TASK ERROR:", err);
    res.status(500).json({
      message: "Delete failed",
      error: err.message,
    });
  }
};

/* =========================
   UPDATE STATUS (MERGED + FIXED)
========================= */
exports.updateTaskStatus = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { status, comment, date } = req.body;
  

    let progress = 0;
    let completed_at = null;

    if (status === "completed") {
      progress = 100;
      completed_at = new Date();
    } else if (status === "in-progress") {
      progress = 50;
    }

    await db.execute(
      `UPDATE tasks
       SET status = ?, progress = ?, completed_at = ?
       WHERE id = ?`,
      [status, progress, completed_at, taskId]
    );

    // ✅ Save completion reason
    if (
      status === "completed" &&
      comment &&
      comment.trim()
    ) {
      await db.execute(
        `INSERT INTO task_comments
         (task_id, user_id, comment, date)
         VALUES (?, ?, ?, ?)`,
        [
          taskId,
          req.user.id,
          `Task Completed: ${comment.trim()}`,
          date || null
        ]
      );
    }

    const [updatedTaskRows] = await db.execute(
      `SELECT * FROM tasks WHERE id = ?`,
      [taskId]
    );

    res.json({
      task: updatedTaskRows[0],
      message: "Task updated successfully"
    });

  } catch (err) {
    console.error("UPDATE TASK STATUS ERROR:", err);
    res.status(500).json({
      message: "Failed to update task"
    });
  }
};
/* =========================
   GET TASKS (MANAGER)
========================= */
exports.getTasksForManager = async (req, res) => {
  try {
    const department_id = req.user.department_id;
    const tasks = await Task.getTasksByDepartment(department_id);
    res.json(tasks);
  } catch (err) {
    console.error("Error fetching tasks:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   GET MY TASKS
========================= */
exports.getMyTasks = async (req, res) => {
  try {
    const employeeId = req.user.id;
    const tasks = await Task.getByEmployee(employeeId);
    res.json(tasks);
  } catch (err) {
    console.error("GET MY TASKS ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   TASK HISTORY
========================= */
exports.getMyTaskHistory = async (req, res) => {
  try {
    const employeeId = req.user.id;
    const tasks = await Task.getByEmployeeHistory(employeeId);
    res.json(tasks);
  } catch (err) {
    console.error("TASK HISTORY ERROR:", err);
    res.status(500).json({
      message: "Failed to load task history",
    });
  }
};

/* =========================
   TASKS BY EMPLOYEE ID
========================= */
exports.getTasksByEmployeeId = async (req, res) => {
  try {
    const { employeeId } = req.query;
    if (!employeeId) {
      return res.status(400).json({ message: "Employee ID required" });
    }

    const tasks = await Task.getByEmployee(employeeId);
    res.json(tasks);
  } catch (err) {
    console.error("GET EMPLOYEE TASKS ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   ALL TASKS BY EMPLOYEE
========================= */
exports.getAllTasksByEmployee = async (req, res) => {
  try {
    const { employeeId } = req.query;
    if (!employeeId) {
      return res.status(400).json({ message: "Employee ID required" });
    }

    const tasks = await Task.getAllByEmployee(employeeId);
    res.json(tasks);
  } catch (err) {
    console.error("GET ALL EMPLOYEE TASKS ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   EMPLOYEE WORKLOAD
========================= */
exports.getEmployeeWorkload = async (req, res) => {
  try {
    const { employeeId } = req.query;
    if (!employeeId) {
      return res.status(400).json({ message: "Employee ID required" });
    }

    const tasks = await Task.getByEmployeeHistory(employeeId);
    res.json(tasks);
  } catch (err) {
    console.error("WORKLOAD ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   TASKS BY DEPARTMENT (GRAPH)
========================= */
exports.getTasksByDepartment = async (req, res) => {
  try {
    const departmentId = req.params.id; // ✅ yaha se lo

    const [rows] = await db.query(
      `SELECT 
          t.id,
          t.title,
          t.status,
          DATE_FORMAT(t.created_at, '%Y-%m-%d') AS created_at,
          DATE_FORMAT(t.due_date, '%Y-%m-%d') AS due_date,
          DATE_FORMAT(t.completed_at, '%Y-%m-%d') AS completed_at,
          u.name AS assigned_to_name,
          u.department_id
       FROM tasks t
       JOIN users u ON t.assigned_to = u.id
       WHERE u.department_id = ?`,
      [departmentId] // ✅ pass karo
    );

    const formatted = rows.map((r) => ({
      ...r,
      progress: r.status === "completed" ? 100 : 0,
    }));

    res.json(formatted); // ✅ response bhejo

  } catch (err) {
    console.error("GET TASKS BY DEPARTMENT ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};
/* =========================
   GET STATUS MASTER
========================= */
exports.getTaskStatuses = async (req, res) => {
  const [rows] = await db.execute(`
    SELECT id, name
    FROM task_status_master
    ORDER BY id DESC
  `);

  res.json(rows);
};

/* =========================
   GET PRIORITY MASTER
========================= */
exports.getTaskPriorities = async (req, res) => {
  const [rows] = await db.execute(`
    SELECT id, name
    FROM task_priority_master
    ORDER BY id DESC
  `);

  res.json(rows);
};
exports.addTaskStatus = async (req, res) => {
  const { name } = req.body;

  await db.execute(
    "INSERT INTO task_status_master (name) VALUES (?)",
    [name]
  );

  res.json({ message: "Status added" });
};

exports.addTaskPriority = async (req, res) => {
  const { name } = req.body;

  await db.execute(
    "INSERT INTO task_priority_master (name) VALUES (?)",
    [name]
  );

  res.json({ message: "Priority added" });
};
// GET /tasks/:id/reassign-history
exports.getReassignHistory = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.execute(
      `
      SELECT 
        tr.id,
        tr.comment,
        tr.reassigned_at,
        u1.name AS from_name,
        u2.name AS to_name
      FROM task_reassignments tr
      JOIN users u1 ON u1.id = tr.from_user_id
      JOIN users u2 ON u2.id = tr.to_user_id
      WHERE tr.task_id = ?
      ORDER BY tr.reassigned_at DESC
      `,
      [id]
    );

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching history" });
  }
};
exports.getTaskTimeline = async (req, res) => {
  try {
    const taskId = req.params.id;

    /* ===============================
       1️⃣ REASSIGNMENTS
    =============================== */
    const [reassignments] = await db.execute(`
      SELECT 
        tr.id,
        tr.task_id,
        tr.comment,
        tr.reassigned_at AS created_at,
        u1.name AS from_user,
        u2.name AS to_user
      FROM task_reassignments tr
      LEFT JOIN users u1 ON tr.from_user_id = u1.id
      LEFT JOIN users u2 ON tr.to_user_id = u2.id
      WHERE tr.task_id = ?
    `, [taskId]);

    const reassignData = reassignments.map(r => ({
      type: "reassign",
      message: `${r.from_user} → ${r.to_user}`,
      comment: r.comment,
      user: r.from_user,
      created_at: r.created_at,
    }));


    /* ===============================
       2️⃣ DUE DATE EXTENSIONS
    =============================== */
    const [comments] = await db.execute(`
      SELECT 
        tc.id,
        tc.comment,
        tc.created_at,
        u.name AS user
      FROM task_comments tc
      LEFT JOIN users u ON tc.user_id = u.id
      WHERE tc.task_id = ?
        AND tc.comment LIKE 'Due Date Extended%'
    `, [taskId]);

    const extendData = comments.map(c => ({
      type: "due_date",
      message: c.comment,
      user: c.user,
      created_at: c.created_at,
    }));


    /* ===============================
       3️⃣ MERGE + SORT
    =============================== */
    const timeline = [...reassignData, ...extendData].sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );

    res.json(timeline);

  } catch (err) {
    console.error("TIMELINE ERROR:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};
/* =========================
   DELETE STATUS
========================= */
exports.deleteTaskStatus = async (req, res) => {
  try {
    const { id } = req.params;

    await db.execute(
      "DELETE FROM task_status_master WHERE id = ?",
      [id]
    );

    res.json({
      message: "Status deleted successfully",
    });

  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Failed to delete status",
    });
  }
};

/* =========================
   DELETE PRIORITY
========================= */
exports.deleteTaskPriority = async (req, res) => {
  try {
    const { id } = req.params;

    await db.execute(
      "DELETE FROM task_priority_master WHERE id = ?",
      [id]
    );

    res.json({
      message: "Priority deleted successfully",
    });

  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Failed to delete priority",
    });
  }
};
exports.getTaskCalendar = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        t.id,
        t.title,
        t.status,
        t.priority,
        t.progress,
        t.start_date,
        t.due_date,

        p.title AS project_title,

        GROUP_CONCAT(
          DISTINCT u.name
          ORDER BY u.name
          SEPARATOR ', '
        ) AS employee_name

      FROM tasks t

      LEFT JOIN projects p
        ON p.id = t.project_id

      LEFT JOIN users u
        ON (
          u.id = t.assigned_to
          OR JSON_CONTAINS(
               t.secondary_employees,
               CAST(u.id AS JSON)
             )
        )

      WHERE t.is_active = 1

      GROUP BY
        t.id,
        t.title,
        t.status,
        t.priority,
        t.progress,
        t.start_date,
        t.due_date,
        p.title

      ORDER BY t.due_date ASC
    `);

    res.json(rows);

  } catch (err) {
    console.error("Calendar Error:", err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};
exports.getMyTaskCalendar = async (req, res) => {
  try {
    const employeeId = req.user.id;

    const [rows] = await db.query(
      `
      SELECT
        t.id,
        t.title,
        t.status,
        t.priority,
        t.progress,
        t.start_date,
        t.due_date,
        u.name AS employee_name,
        p.title AS project_title

      FROM tasks t
      LEFT JOIN users u ON u.id = t.assigned_to
      LEFT JOIN projects p ON p.id = t.project_id

      WHERE
        t.is_active = 1
        AND (
          t.assigned_to = ?
          OR JSON_CONTAINS(t.secondary_employees, CAST(? AS JSON))
        )

      ORDER BY t.due_date ASC
      `,
      [employeeId, employeeId]
    );

    res.json(rows);
  } catch (err) {
    console.error("MY CALENDAR ERROR:", err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};
/* =========================
   GET ALL TASKS FOR REPORT FILTER
========================= */
exports.getTasksForReport = async (req, res) => {
  try {

    const [rows] = await db.execute(`
      SELECT
        id,
        title,
        tc.date AS comment_date
      FROM tasks
      LEFT JOIN task_comments tc ON tasks.id = tc.task_id
      ORDER BY title ASC
    `);

    res.json(rows);

  } catch (err) {
    console.error("GET TASKS FOR REPORT ERROR:", err);

    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};
exports.getTasksForEmployeeReport = async (req, res) => {
  try {
    const { employeeId } = req.params;

    console.log("Employee ID:", employeeId);

    const [rows] = await db.execute(
      `
      SELECT DISTINCT
        t.id,
        t.title,
        t.assigned_to,
        t.secondary_employees
      FROM tasks t
      WHERE
        t.assigned_to = ?
        OR JSON_CONTAINS(
            t.secondary_employees,
            JSON_ARRAY(?)
        )
      `,
      [employeeId, Number(employeeId)]
    );

    console.log(rows);

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};
exports.getTaskComments = async (req, res) => {
  try {
    const { taskId } = req.params;

    const [rows] = await db.execute(
      `
      SELECT
        tc.id,
        tc.comment,
        tc.attachment,
        tc.type,
        tc.created_at,
        tc.is_seen,
        tc.is_deleted,
        u.id AS user_id,
        u.name,
        u.role

      FROM task_comments tc

      JOIN users u
      ON tc.user_id=u.id

      WHERE tc.task_id=?

      ORDER BY tc.created_at ASC
      `,
      [taskId]
    );

    const formatted = rows.map((item) => {

      let attachmentType = null;

      if (item.attachment) {

        const ext =
          item.attachment
            .split(".")
            .pop()
            .toLowerCase();

        if (
          [
            "jpg",
            "jpeg",
            "png",
            "gif",
            "webp"
          ].includes(ext)
        ) {
          attachmentType = "image";
        }

        else if (
          [
            "mp4",
            "mov",
            "avi",
            "webm"
          ].includes(ext)
        ) {
          attachmentType = "video";
        }

        else {
          attachmentType = "file";
        }
      }

      return {
        ...item,
        attachmentType,
      };

    });

    res.json(formatted);

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: "Failed to fetch comments",
    });

  }
};
exports.addTaskComment = async (req, res) => {
  try {
    const { taskId } = req.params;

    const comment = req.body.comment || "";

    const attachment = req.file
      ? req.file.filename
      : null;

    // comment bhi nahi aur file bhi nahi
    if (!comment.trim() && !attachment) {
      return res.status(400).json({
        message: "Comment or attachment required",
      });
    }

    await db.execute(
      `
      INSERT INTO task_comments
      (
        task_id,
        user_id,
        comment,
        attachment,
        type
      )
      VALUES
      (
        ?, ?, ?, ?, 'discussion'
      )
      `,
      [
        taskId,
        req.user.id,
        comment.trim(),
        attachment,
      ]
    );

    res.json({
      success: true,
      message: "Message sent",
    });

  } catch (err) {
    console.error("ADD COMMENT ERROR:", err);

    res.status(500).json({
      message: "Failed to add comment",
      error: err.message,
    });
  }
};
exports.markCommentsSeen = async (req, res) => {
  try {
    const { taskId } = req.params;
    const currentUserId = req.user.id;

    await db.execute(
      `
      UPDATE task_comments
      SET is_seen = 1
      WHERE task_id = ?
      AND user_id != ?
      `,
      [taskId, currentUserId]
    );

    res.json({
      success: true
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Failed to mark seen"
    });
  }
};
exports.getTaskDetails = async (req, res) => {
  try {
    const { taskId } = req.params;

    /* =========================
       1️⃣ GET TASK DETAILS
    ========================= */
    const [taskRows] = await db.execute(
      `
      SELECT
        id,
        title,
        description,
        status,
        priority,
        start_date,
        due_date,
        project_id,
        assigned_to,
        assigned_by,
        secondary_employees
      FROM tasks
      WHERE id = ?
      `,
      [taskId]
    );

    if (!taskRows.length) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    const task = taskRows[0];

    /* =========================
       2️⃣ PARSE SECONDARY EMPLOYEES
    ========================= */
    let secondaryIds = [];

    try {
      if (
        task.secondary_employees &&
        task.secondary_employees !== "" &&
        task.secondary_employees !== "null"
      ) {
        const parsed =
          typeof task.secondary_employees === "string"
            ? JSON.parse(task.secondary_employees)
            : task.secondary_employees;

        if (Array.isArray(parsed)) {
          secondaryIds = parsed
            .map((id) => Number(id))
            .filter(Boolean);
        }
      }
    } catch (err) {
      console.error("Secondary employee parse error:", err);
      secondaryIds = [];
    }

    /* =========================
       3️⃣ GET PROJECT DEPARTMENT
    ========================= */
    let departmentId = null;

    if (task.project_id) {
      const [[project]] = await db.execute(
        `
        SELECT department_id
        FROM projects
        WHERE id = ?
        `,
        [task.project_id]
      );

      if (project) {
        departmentId = project.department_id;
      }
    }

    /* =========================
       4️⃣ GET DEPARTMENT MANAGER
    ========================= */
    let manager = null;

    if (departmentId) {
      const [managerRows] = await db.execute(
        `
        SELECT
          id,
          name,
          role
        FROM users
        WHERE department_id = ?
          AND role = 'manager'
          AND is_deleted = 0
        LIMIT 1
        `,
        [departmentId]
      );

      if (managerRows.length) {
        manager = managerRows[0];
      }
    }

    /* =========================
       5️⃣ COLLECT USER IDS
    ========================= */
    const userIds = [
      task.assigned_by,
      task.assigned_to,
      ...secondaryIds,
    ]
      .filter(Boolean)
      .map(Number);

    /* =========================
       6️⃣ GET USERS
    ========================= */
    let usersMap = {};

    if (userIds.length > 0) {
      const placeholders = userIds.map(() => "?").join(",");

      const [users] = await db.execute(
        `
        SELECT
          id,
          name,
          role
        FROM users
        WHERE id IN (${placeholders})
        `,
        userIds
      );

      users.forEach((user) => {
        usersMap[user.id] = user;
      });
    }

    /* =========================
       7️⃣ BUILD PARTICIPANTS
    ========================= */
    const participants = [];
    const added = new Set();

    // Admin (Assigned By)
    if (
      task.assigned_by &&
      usersMap[task.assigned_by] &&
      !added.has(task.assigned_by)
    ) {
      participants.push({
        ...usersMap[task.assigned_by],
        roleType: "admin",
      });

      added.add(task.assigned_by);
    }

    // Manager
    if (manager && !added.has(manager.id)) {
      participants.push({
        ...manager,
        roleType: "manager",
      });

      added.add(manager.id);
    }

    // Primary Employee
    if (
      task.assigned_to &&
      usersMap[task.assigned_to] &&
      !added.has(task.assigned_to)
    ) {
      participants.push({
        ...usersMap[task.assigned_to],
        roleType: "primary",
      });

      added.add(task.assigned_to);
    }

    // Secondary Employees
    secondaryIds.forEach((id) => {
      if (usersMap[id] && !added.has(id)) {
        participants.push({
          ...usersMap[id],
          roleType: "secondary",
        });

        added.add(id);
      }
    });

    /* =========================
       8️⃣ RESPONSE
    ========================= */
    return res.json({
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      start_date: task.start_date,
      due_date: task.due_date,
      participants,
    });
  } catch (err) {
    console.error("GET TASK DETAILS ERROR:", err);

    return res.status(500).json({
      message: "Failed to fetch task details",
      error: err.message,
    });
  }
};
exports.getUnreadDiscussionCount = async (req, res) => {
  try {
    const userId = req.user.id;

    const [rows] = await db.execute(
      `
      SELECT COUNT(*) as count
      FROM task_comments tc
      JOIN tasks t ON t.id = tc.task_id
      WHERE tc.is_seen = 0
      AND tc.user_id != ?
      AND (
            t.assigned_to = ?
            OR JSON_CONTAINS(
                 t.secondary_employees,
                 JSON_ARRAY(?)
               )
            OR t.assigned_by = ?
          )
      `,
      [userId, userId, userId, userId]
    );

    res.json({
      unreadCount: rows[0].count,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Failed",
    });
  }
};
exports.getManagerTaskCalendar = async (req, res) => {
  try {
    const managerId = req.user.id;

    // manager department
    const [[manager]] = await db.execute(
      "SELECT department_id FROM users WHERE id=?",
      [managerId]
    );

    const [rows] = await db.execute(
      `
      SELECT
        t.id,
        t.title,
        t.start_date,
        t.due_date,
        t.progress,
        t.status,
        t.priority,
        p.title AS project_title,
        GROUP_CONCAT(DISTINCT u.name SEPARATOR ', ') AS employee_name

      FROM tasks t

      LEFT JOIN projects p
        ON p.id=t.project_id

      LEFT JOIN users u
        ON (
          u.id=t.assigned_to
          OR JSON_CONTAINS(
              t.secondary_employees,
              CAST(u.id AS JSON)
          )
        )

      WHERE u.department_id=?

      GROUP BY t.id

      ORDER BY t.due_date
      `,
      [manager.department_id]
    );

    res.json(rows);
  } catch (err) {
    console.log(err);

    res.status(500).json({
      message: err.message,
    });
  }
};
exports.deleteTaskComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const userId = req.user.id;

    // check owner
    const [rows] = await db.execute(
      `
      SELECT id,user_id,attachment
      FROM task_comments
      WHERE id=?
      `,
      [commentId]
    );

    if (!rows.length) {
      return res.status(404).json({
        message: "Comment not found",
      });
    }

    if (rows[0].user_id !== userId) {
      return res.status(403).json({
        message: "You can delete only your own message",
      });
    }

    await db.execute(
      `
      UPDATE task_comments
      SET
      is_deleted=1,
      comment='This message was deleted',
      attachment=NULL,
      deleted_at=NOW()
      WHERE id=?
      `,
      [commentId]
    );

    res.json({
      success: true,
      message: "Message deleted",
    });

  } catch (err) {
    console.log(err);

    res.status(500).json({
      message: "Delete failed",
    });
  }
};
exports.getUnreadDiscussionList = async (req, res) => {
  try {
    const userId = req.user.id;

const [rows] = await db.execute(
  `
  SELECT
    tc.id,
    tc.task_id,
    tc.comment,
    tc.created_at,
    u.name,
    t.title AS task_title

  FROM task_comments tc

  JOIN users u
    ON u.id = tc.user_id

  JOIN tasks t
    ON t.id = tc.task_id

  WHERE
    tc.is_seen = 0
    AND tc.user_id != ?
    AND (
      t.assigned_to = ?
      OR JSON_CONTAINS(
          COALESCE(t.secondary_employees,'[]'),
          JSON_ARRAY(?)
      )
      OR t.assigned_by = ?
    )

  ORDER BY tc.created_at DESC

  LIMIT 5
  `,
  [userId, userId, userId, userId]
);
    res.json(rows);

  } catch (err) {
    console.log(err);

    res.status(500).json({
      message: "Failed",
    });
  }
};