const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
  destination: "uploads/avatars",
  filename: (req, file, cb) => {
    cb(
      null,
      `avatar-${req.user.id}-${Date.now()}${path.extname(file.originalname)}`
    );
  },
});

const uploadAvatar = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
});


module.exports = uploadAvatar;