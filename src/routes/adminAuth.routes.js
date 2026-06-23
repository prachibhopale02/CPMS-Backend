const express = require("express");
const router = express.Router();
const adminAuthController = require("../controllers/adminAuth.controller");
const authMiddleware = require("../middleware/auth.middleware");
const roleMiddleware = require("../middleware/role.middleware");
const customFieldController = require("../controllers/customField.controller");

/* =========================
   ADMIN AUTH ROUTES
========================= */

// Admin login
router.post("/login", adminAuthController.adminLogin);

// Admin creates custom field
router.post(
  "/custom-fields",
  authMiddleware,           // make sure logged in
  roleMiddleware("admin"),  // only admin can create
  customFieldController.createField
);

// Admin gets custom fields
router.get(
  "/custom-fields",
  authMiddleware,
  roleMiddleware("admin"),
  customFieldController.getFieldsByRole
);

module.exports = router;