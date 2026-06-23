const Department = require("../models/department.model");
const pool = require('../config/db');

/* =========================
   CREATE DEPARTMENT
   (Admin Only)
========================= */
exports.createDepartment = async (req, res) => {
  try {
    const { name, description, is_active } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Department name is required" });
    }

    await pool.query(
      `INSERT INTO departments (name, description, is_active)
       VALUES (?, ?, ?)`,
      [name, description || null, is_active ?? 1] // default Active
    );

    res.status(201).json({ message: "Department created successfully" });
  } catch (err) {
    console.error("Create department error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   GET ALL DEPARTMENTS
========================= */
exports.getAllDepartments = async (req, res) => {
  try {
    const departments = await Department.getAll();
    res.json(departments);
  } catch (err) {
    console.error("Error fetching departments:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   UPDATE DEPARTMENT
   (Admin Only)
========================= */
exports.updateDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, is_active } = req.body;

    await pool.query(
      `UPDATE departments
       SET name = ?, description = ?, is_active = ?
       WHERE id = ?`,
      [name, description || null, is_active, id]
    );

    res.json({ message: "Department updated successfully" });
  } catch (err) {
    console.error("Update department error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   DELETE (DEACTIVATE) DEPARTMENT
   (Admin Only)
========================= */
exports.deleteDepartment = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(
      `DELETE FROM departments WHERE id = ?`,
      [id]
    );

    res.json({ message: "Department deleted permanently" });
  } catch (err) {
    console.error("Delete department error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

