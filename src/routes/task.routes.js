const express = require("express");
const router = express.Router();
const path = require("path");
const fs = require("fs");
const taskController = require("../controllers/task.controller");
const authMiddleware = require("../middleware/auth.middleware");
const isManager = require("../middleware/isManager");
const roleMiddleware = require("../middleware/role.middleware");
const multer = require("multer");

// ========================= MULTER STORAGE =========================
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(__dirname, "../uploads/tasks");
    if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath, { recursive: true });
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});
const discussionStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(__dirname, "../uploads/task-discussion");

    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }

    cb(null, uploadPath);
  },

  filename: function (req, file, cb) {
    const uniqueSuffix =
      Date.now() + "-" + Math.round(Math.random() * 1e9);

    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const discussionUpload = multer({
  storage: discussionStorage,
  limits: {
    fileSize: 50 * 1024 * 1024,
  },
});
const upload = multer({ storage });


// Get tasks for department
router.get("/", authMiddleware, taskController.getTasksForManager);

// Create task (with optional attachment)
router.post(
  "/",
  authMiddleware,
  roleMiddleware("manager", "admin"),
  upload.single("attachment"),
  taskController.createTask
);
router.put(
  "/status/:taskId",
  authMiddleware,
  taskController.updateTaskStatus
);

// Update task (with optional attachment)
router.put("/:id", authMiddleware, upload.single("attachment"), taskController.updateTask);

// Delete task
router.delete("/:id", authMiddleware,  taskController.deleteTask);


// ========================= EMPLOYEE TASK ROUTES =========================

// Get my tasks
router.get("/my", authMiddleware, roleMiddleware("employee"), taskController.getMyTasks);

// Get my task history
router.get("/my/history", authMiddleware, roleMiddleware("employee"), taskController.getMyTaskHistory);

// ========================= MANAGER → EMPLOYEE TASKS =========================
router.get("/employee", authMiddleware, isManager, taskController.getTasksByEmployeeId);
router.get(
  "/employee/all",
  authMiddleware,
  roleMiddleware("manager", "admin", "employee"),
  taskController.getAllTasksByEmployee
);
// GET tasks for a department
router.get(
  "/department/:id",
  authMiddleware,
  isManager,
  taskController.getTasksByDepartment
);
router.get("/task-statuses", taskController.getTaskStatuses);
router.get("/task-priorities", taskController.getTaskPriorities);


// ✅ ADD STATUS (ADMIN ONLY)
router.post(
  "/task-status",
  authMiddleware,
  roleMiddleware("admin"),
  taskController.addTaskStatus
);

// ✅ ADD PRIORITY (ADMIN ONLY)
router.post(
  "/task-priority",
  authMiddleware,
  roleMiddleware("admin"),
  taskController.addTaskPriority
);

router.get("/:id/reassign-history", taskController.getReassignHistory);

router.get("/:id/timeline", authMiddleware, taskController.getTaskTimeline);

router.delete(
  "/task-status/:id",
  taskController.deleteTaskStatus
);

router.delete(
  "/task-priority/:id",
  taskController.deleteTaskPriority
);
router.get(
  "/report-tasks",
  authMiddleware,
  roleMiddleware("admin", "manager"),
  taskController.getTasksForReport
);
router.get(
  "/report-tasks/:employeeId",
  authMiddleware,
  roleMiddleware("admin", "manager"),
  taskController.getTasksForEmployeeReport
);
router.get(
  "/calendar",
  authMiddleware,
  taskController.getTaskCalendar
);
router.get(
  "/:taskId/comments",
  authMiddleware,
  taskController.getTaskComments
);
router.put(
  "/:taskId/seen",
  authMiddleware,
  taskController.markCommentsSeen
);
router.post(
  "/:taskId/comments",
  authMiddleware,
  discussionUpload.single("attachment"),
  taskController.addTaskComment
);
router.delete(
  "/comments/:commentId",
  authMiddleware,
  taskController.deleteTaskComment
);
router.get(
  "/:taskId/details",
  authMiddleware,
  taskController.getTaskDetails
);
router.get(
  "/my-calendar",
  authMiddleware,
  taskController.getMyTaskCalendar
);
router.get(
  "/notifications/unread",
  authMiddleware,
  taskController.getUnreadDiscussionCount
);
router.get(
  "/notifications/list",
  authMiddleware,
  taskController.getUnreadDiscussionList
);
router.get(
    "/manager-calendar",
    authMiddleware,
    roleMiddleware("manager"),
    taskController.getManagerTaskCalendar
);
module.exports = router;
