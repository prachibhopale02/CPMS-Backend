const User = require("../models/user.model");
const { comparePassword } = require("../utils/password");
const { signToken } = require("../utils/jwt");

/* =========================
   ADMIN LOGIN
========================= */
exports.adminLogin = async (req, res) => {
  try {
   // console.log("ADMIN LOGIN BODY:", req.body); // ✅ debug

    // Accept both email OR identifier (frontend uses identifier)
    const { identifier, email, password } = req.body;
    const loginIdentifier = identifier || email;

    // ✅ Validation
    if (!loginIdentifier || !password) {
      return res.status(400).json({
        message: "Email and password required",
      });
    }

    // ✅ Find user by email/identifier
    const admin = await User.findByIdentifier(loginIdentifier);

    if (!admin) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    // ✅ Admin-only access
    if (admin.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Admin only.",
      });
    }

    // ✅ Password check (bcrypt)
    const isMatch = await comparePassword(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    // ✅ Generate JWT
    const token = signToken({
      id: admin.id,
      role: admin.role,
    });

    // ✅ Success response
    res.status(200).json({
      message: "Admin login successful",
      token,
      user: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (err) {
    console.error("ADMIN LOGIN ERROR:", err);
    res.status(500).json({
      message: "Server error",
    });
  }
};
