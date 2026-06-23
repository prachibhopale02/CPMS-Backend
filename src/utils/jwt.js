const jwt = require("jsonwebtoken");

exports.signToken = (payload) => {
  return jwt.sign(
    {
      id: payload.id,
      role: payload.role,
      department_id: payload.department_id,
      name: payload.name,
    },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
};
