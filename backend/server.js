// backend/server.js
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const initializeDatabase = require("./models/initDb");
const authRouter = require("./routes/authRoutes");
const quizRouter = require("./routes/quizRoutes");
const tutorRequestRouter = require("./routes/tutorRequestRoutes");
const assessmentRouter = require("./routes/assessmentRoutes");
const adminManagementRouter = require("./routes/adminManagementRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    // origin: "http://localhost:5173", // or your frontend Vite port
    // credentials: true,
    // allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies for form data
app.use("/uploads", express.static("uploads")); // Serve uploaded files locally

// API Routes
app.use("/api/auth", authRouter);
app.use("/api/quizzes", quizRouter); // [UPDATED] Mount quiz routes under /api/quizzes
app.use("/api/tutor-requests", tutorRequestRouter); // [UPDATED] Mount routes under /api/tutor-requests
app.use("/api/assessments", assessmentRouter); // [UPDATED]
app.use("/api/admin-management", adminManagementRouter); // [UPDATED]

// Test Route
app.get("/", (req, res) => {
  res.json({ message: "Tutor Platform API is running successfully!" });
});

// Run DB Initialization then start server
initializeDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`[Server] Server is running on port ${PORT}`);
  });
});
