const express = require("express");
const router = express.Router();
const path = require("path");
const fs = require("fs");
const multer = require("multer");

const statusModel = require("../models/status.model");
const authMiddleware = require("../middleware/auth.middleware");
const dailyStatusController = require("../controllers/dailyStatus.controller");
const db = require("../config/db");
const roleMiddleware = require("../middleware/role.middleware");
// ========================= MULTER STORAGE =========================

const storage = multer.diskStorage({
  destination: function (req, file, cb) {

    const uploadPath = path.join(
      __dirname,
      "../uploads/daily-status"
    );

    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, {
        recursive: true,
      });
    }

    cb(null, uploadPath);
  },

  filename: function (req, file, cb) {

    const uniqueSuffix =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9);

    cb(
      null,
      uniqueSuffix + path.extname(file.originalname)
    );
  },
});

const upload = multer({ storage });

// ========================= CREATE DAILY STATUS =========================

router.post(
  "/",
  authMiddleware,
  upload.single("attachment"),
  async (req, res) => {

    try {

      console.log("BODY :", req.body);
      console.log("FILE :", req.file);

      const {
        task_id,
        work_description,
        work_hours,
        status,
      } = req.body;

      const attachment = req.file
        ? req.file.filename
        : null;

      const user_id = req.user.id;

      const normalizedStatus = (status || "todo")
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-");

      const status_date = new Date();

      const newStatus =
        await statusModel.createNewStatus({
          user_id,
          task_id,
          work_description,
          work_hours,
          status_date,
          status: normalizedStatus,
          attachment,
        });

      res.json({
        success: true,
        data: newStatus,
      });

    } catch (err) {

      console.error(err);

      res.status(500).json({
        message: err.message,
      });
    }
  }
);
/* =========================
   GET LOGGED-IN USER STATUS
========================= */
router.get(
  "/",
  authMiddleware,
  dailyStatusController.getMyStatus
);

/* =========================
   GET STATUS BY TASK + DATE
========================= */
router.get("/daily", authMiddleware, async (req, res) => {
  try {
    const user_id = req.user.id;
    const { task_id, date } = req.query;

    if (!task_id || !date) {
      return res.status(400).json({ message: "Missing task_id or date" });
    }

    const statuses = await statusModel.getByUserTaskDate(
      user_id,
      task_id,
      date
    );

    res.json(statuses);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* =========================
   GET USER STATUS (VIEW PAGE)
========================= */
router.get(
  "/user/:userId",
  authMiddleware,
  dailyStatusController.getByUser
);

/* =========================
   UPDATE DAILY STATUS
========================= */
router.put(
  "/:id",
  authMiddleware,
  dailyStatusController.update
);

/* =========================
   MANAGER: DEPARTMENT WISE
========================= */
router.get(
  "/manager/department",
  authMiddleware,
  dailyStatusController.getByDepartment
);

router.get(
  "/calendar",
  authMiddleware,
  dailyStatusController.getDailyStatusCalendar
);
router.get(
    "/manager-calendar",
    authMiddleware,
    roleMiddleware("manager"),
    dailyStatusController.getManagerDailyStatusCalendar
);
module.exports = router;
