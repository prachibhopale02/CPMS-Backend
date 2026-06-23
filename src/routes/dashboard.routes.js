const router = require("express").Router();
const controller = require("../controllers/dashboard.controller");
const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");

// Dashboard stats — admin only
router.get(
  "/stats",
  auth,
  role("admin"),
  controller.stats
);
router.get(
  "/employee",
  auth,
  controller.getEmployeeDashboard
);

module.exports = router;
