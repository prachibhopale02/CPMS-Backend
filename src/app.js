const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const authMiddleware = require("./middleware/auth.middleware");

/* ROUTES */
const authRoutes = require("./routes/auth.routes");
const adminAuthRoutes = require("./routes/adminAuth.routes");
const taskRoutes = require("./routes/task.routes");
const projectRoutes = require("./routes/project.routes");
const departmentRoutes = require("./routes/department.routes");
const dashboardRoutes = require("./routes/dashboard.routes");
const employeeRoutes = require("./routes/employee.routes");
const managerRoutes = require("./routes/manager.routes");
const statusRoutes = require("./routes/status.routes");
const auditLogRoutes = require("./routes/auditLog.routes");
const auditRoutes = require("./routes/audit.routes");
const projectChangesRoutes = require("./routes/projectChanges.routes");


const managerReportRoutes = require("./routes/managerReport.routes");


/* APP INIT */
const app = express();

/* MIDDLEWARE */
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // 🔑 REQUIRED for req.body

/* HEALTH CHECK */
/*app.get("/", (req, res) => {
  res.send("🚀 Backend API is running");
});*/

/* API ROUTES */
app.use("/api/admin", adminAuthRoutes);   // ADMIN LOGIN
app.use("/api/auth", authRoutes);          // EMPLOYEE / MANAGER AUTH
app.use("/api/tasks", taskRoutes);
//app.use("/api/tasks", require("./routes/task.routes"));
app.use("/api/projects", projectRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/manager", managerRoutes);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use(
  "/api/uploads",
  express.static(path.join(__dirname, "uploads"))
);

app.use("/uploads", express.static("uploads"));
app.use("/api/daily-status", statusRoutes);
app.use("/api", auditLogRoutes);
app.use("/api/reports", require("./routes/report.routes"));
app.use("/api/audit-logs", auditRoutes);
app.use("/api/managerReports", managerReportRoutes)
app.use("/api/project-changes", authMiddleware, projectChangesRoutes);
module.exports = app;