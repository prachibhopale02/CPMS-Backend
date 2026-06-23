const express = require("express");
const router = express.Router();
const reportController = require("../controllers/report.controller");
const auth = require("../middleware/auth.middleware");
const authMiddleware = require("../middleware/auth.middleware");
const roleMiddleware = require("../middleware/role.middleware");
router.get("/project-progress", reportController.getProjectProgress);
router.get(
  "/department-performance",
  auth,
  reportController.departmentPerformance
);

router.get("/attendance", auth, reportController.attendanceReport);
router.get(
  "/attendance/today",
  auth,
  reportController.todaysAttendance
);
/* ===================================
   EMPLOYEE WORKLOAD REPORT
=================================== */
router.get(
  "/employee-workload-report",
  authMiddleware,
  roleMiddleware(
    "admin",
    "manager"
  ),
  reportController.getEmployeeWorkloadReport
);
module.exports = router;
