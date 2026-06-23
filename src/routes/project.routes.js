const router = require("express").Router();
const projectController = require("../controllers/project.controller");
const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");

/* =========================
   ADMIN ONLY ROUTES
========================= */
router.get("/", auth, role("admin"), projectController.getAllProjects);
router.post("/", auth, role("admin"), projectController.createProject);
router.put("/:id", auth, role("admin"), projectController.updateProject);
router.delete("/:id", auth, role("admin"), projectController.deleteProject);

/* =========================
   EMPLOYEE / MANAGER ROUTES
========================= */
// Allow both employee and manager to fetch their projects
router.get("/my", auth, role("employee", "manager"), projectController.getMyProjects);

// Allow both employee and manager to fetch project team
router.get("/:projectId/team", auth, role("employee", "manager"), projectController.getTeamByProject);

// Allow tasks fetch for admin, employee, and manager
router.get("/:id/tasks", auth, role("admin", "employee", "manager"), projectController.getTasksByProjectId);

/* =========================
   PROJECT TASKS ROUTE
   Fetch tasks for a specific project
   Accessible by admin or employee
========================= */
router.get(
  "/:id/tasks",
  auth,
  role("admin", "employee","manager"), // both admin and employee can fetch tasks
  projectController.getTasksByProjectId
);
router.get(
  "/gantt-projects",
  auth,
  projectController.getGanttProjects
);
router.get(
  "/project-departments",
  auth,
  projectController.getProjectDepartments
);

module.exports = router;
