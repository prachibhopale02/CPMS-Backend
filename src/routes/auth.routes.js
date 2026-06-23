const express = require("express");
const router = express.Router();
const uploadAvatar = require("../middleware/upload.middleware");
const authController = require("../controllers/auth.controller");
const authMiddleware = require("../middleware/auth.middleware");
const roleMiddleware = require("../middleware/role.middleware");
const customFieldController = require("../controllers/customField.controller");
//const { logout } = require("../controllers/auth.controller");


// Auth
router.post("/login", authController.login);
router.post("/signup", authController.signup);
router.post("/admin/login", authController.adminLogin);
router.put(
  "/users/profile",
  authMiddleware,
  uploadAvatar.single("avatar"),
  roleMiddleware("employee", "manager"),
  authController.updateMyProfile
);



// Admin
router.post(
  "/register-user",
  authMiddleware,
  roleMiddleware("admin"),
  authController.registerUserByAdmin
);

router.get(
  "/users",
  authMiddleware,
  roleMiddleware("admin"),
  authController.getAllUsers
);
router.put(
  "/users/:id", 
  authMiddleware, 
roleMiddleware("admin"), 
authController.updateUser
); 
router.delete(
  "/users/:id",
  authMiddleware,
  roleMiddleware("admin"),
  authController.deleteUser
);

// Manager dashboard data
router.get(
  "/manager/dashboard",
  authMiddleware,
  roleMiddleware("manager"),
  authController.getManagerDashboard
);
router.get(
  "/users/me",
  authMiddleware,
  authController.getMe
);
router.get(
  "/my-team",
  authMiddleware,
roleMiddleware("employee", "manager"),
authController.getMyTeam
);
router.get(
  "/attendance/department",
  authMiddleware, // ensure the user is logged in
  authController.getAttendanceByDepartment
);
router.get(
  "/attendance/department",
  authMiddleware,
  authController.getAttendanceByDepartment
);
router.put(
  "/change-password",
  authMiddleware,
  roleMiddleware("manager","employee"), 
  authController.changePassword
);
// GET custom fields (any authenticated user)
router.get(
  "/custom-fields",
  authMiddleware,
  roleMiddleware("employee", "manager"),
  customFieldController.getFieldsByRole
);
//router.post("/logout", authMiddleware, logout);

module.exports = router;