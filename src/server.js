const express = require("express");
const path = require("path");
require("dotenv").config();

const app = require("./app");

const PORT = process.env.PORT || 5000;

// Serve React static files
app.use(express.static(path.join(__dirname, "..", "build")));

// React fallback (exclude API routes)
app.use((req, res, next) => {
  if (!req.originalUrl.startsWith("/api")) {
    res.sendFile(path.join(__dirname, "..", "build", "index.html"));
  } else {
    next();
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on port ${PORT}`);
});