const router = require("express").Router();
const controller = require("../controllers/employee.controller");
const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");

router.get("/", auth, role("admin"), controller.getAllEmployees);
router.post("/", auth, role("admin"), controller.createEmployee);
router.put("/:id", auth, role("admin"), controller.updateEmployee);
router.delete("/:id", auth, role("admin"), controller.deleteEmployee);

module.exports = router;
