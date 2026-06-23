const Project = require("../models/project.model");
const Task = require("../models/task.model"); // ✅ Added Task model
const db = require("../config/db");


/* =========================
   GET ALL PROJECTS
========================= */
exports.getAllProjects = async (req, res) => {
  try {
    const projects = await Project.getAll();
    res.json(projects);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch projects" });
  }
};

/* =========================
   CREATE PROJECT
========================= */
exports.createProject = async (req, res) => {
  try {
    const { title, department_id, start_date, end_date, status } = req.body;

    if (!title || !department_id)
      return res.status(400).json({ message: "Title and Department are required" });

    const id = await Project.create({ title, department_id, start_date, end_date, status });
    res.status(201).json({ message: "Project created", id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to create project" });
  }
};

/* =========================
   UPDATE PROJECT
========================= */
exports.updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, department_id, start_date, end_date, status } = req.body;

    const project = await Project.findById(id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    await Project.update(id, { title, department_id, start_date, end_date, status });
    res.json({ message: "Project updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update project" });
  }
};

/* =========================
   DELETE PROJECT
========================= */
exports.deleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    const project = await Project.findById(id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    await Project.remove(id);
    res.json({ message: "Project deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to delete project" });
  }
};

/* =========================
   GET MY PROJECTS (EMPLOYEE OR MANAGER)
========================= */
exports.getMyProjects = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role; // "employee" or "manager"

    let projects;

    if (userRole === "employee") {
      // Fetch projects assigned to employee
      [projects] = await db.execute(
        `SELECT DISTINCT p.id, p.title
         FROM projects p
         JOIN project_members pm ON pm.project_id = p.id
         WHERE pm.employee_id = ?`,
        [userId]
      );
    } else if (userRole === "manager") {
      // Fetch all projects (or filter by department if needed)
      [projects] = await db.execute(
        `SELECT id, title FROM projects ORDER BY id ASC`
      );
    } else {
      projects = [];
    }

    res.json(projects);
  } catch (err) {
    console.error("GET MY PROJECTS ERROR:", err);
    res.status(500).json({ message: "Failed to fetch projects" });
  }
};


// ========================= GET TEAM MEMBERS BY PROJECT =========================
exports.getTeamByProject = async (req, res) => {
  try {
    const projectId = req.params.id;

    const [rows] = await db.execute(
      `SELECT u.id, u.name, u.email, u.mobile
       FROM project_members pm
       JOIN users u ON pm.employee_id = u.id
       WHERE pm.project_id = ?`,
      [projectId]
    );

    res.json(rows);
  } catch (err) {
    console.error("GET TEAM BY PROJECT ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ========================= GET TASKS BY PROJECT =========================
exports.getTasksByProjectId = async (req, res) => {
  try {
    const projectId = req.params.id;

    // Use Task model
    const tasks = await Task.getByProjectId(projectId);

    res.json(Array.isArray(tasks) ? tasks : []);
  } catch (err) {
    console.error("GET TASKS BY PROJECT ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getGanttProjects = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        p.id,
        p.title AS name,
        d.name AS department,
        p.start_date AS startDate,
        p.end_date AS endDate,
        p.status
      FROM projects p
      LEFT JOIN departments d ON p.department_id = d.id
      ORDER BY p.start_date ASC
    `);

    res.json(rows);
  } catch (error) {
    console.error("GANTT PROJECT ERROR:", error);
    res.status(500).json({ message: "Failed to load gantt projects" });
  }
};
exports.getProjectDepartments = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT DISTINCT d.name
      FROM projects p
      JOIN departments d ON p.department_id = d.id
    `);

    res.json(rows.map(r => r.name));
  } catch (err) {
    console.error("DEPARTMENT FETCH ERROR:", err);
    res.status(500).json({ message: "Failed to load departments" });
  }
};

