const CustomField = require("../models/customField.model");

exports.createField = async (req, res) => {
  try {
    const { field_name, field_type, role } = req.body;

    if (!field_name || !role) {
      return res.status(400).json({ message: "Field name and role required" });
    }

    const id = await CustomField.create({ field_name, field_type, role });
    res.json({ message: "Field created", id });
  } catch (err) {
    console.error("Create field error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getFieldsByRole = async (req, res) => {
  try {
    const { role } = req.query;
    const fields = await CustomField.getByRole(role);
    res.json(fields);
  } catch (err) {
    console.error("Get fields error:", err);
    res.status(500).json({ message: "Server error" });
  }
};