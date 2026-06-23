const express = require('express');
const router = express.Router();

const controller = require('../controllers/department.controller');
const auth = require('../middleware/auth.middleware');
const role = require('../middleware/role.middleware');

/* =========================
   DEPARTMENT ROUTES
========================= */

// Create department — admin only
router.post(
  '/',
  auth,
  role('admin'),
  controller.createDepartment
);

// Get all departments — any authenticated user
router.get(
  '/',
  auth,
  controller.getAllDepartments
);

// Update department — admin only
router.put(
  '/:id',
  auth,
  role('admin'),
  controller.updateDepartment
);

// Delete (deactivate) department — admin only
router.delete(
  '/:id',
  auth,
  role('admin'),
  controller.deleteDepartment
);

module.exports = router;
