const express = require("express");
const router = express.Router();
const controller = require("../controllers/managerReport.controller");

router.get("/tasks/:departmentId", controller.getTasksByDepartment);
router.get("/projects/:departmentId", controller.getProjectsByDepartment);
router.get("/employees/:departmentId", controller.getEmployeesByDepartment);
router.get("/attendance/:departmentId", controller.getTodaysAttendance);

module.exports = router;
