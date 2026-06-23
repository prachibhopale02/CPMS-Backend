const db = require("../config/db");

exports.getProjectChanges = async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT pc.*, 
             p.title AS project_name, 
             t.title AS task_name, 
             u.name AS user_name
      FROM project_changes pc
      LEFT JOIN projects p ON pc.project_id = p.id
      LEFT JOIN tasks t ON pc.task_id = t.id
      LEFT JOIN users u ON pc.user_id = u.id
      ORDER BY pc.created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
