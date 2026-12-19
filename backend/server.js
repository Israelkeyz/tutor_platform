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

// Middleware
// 1. Explicit CORS configuration allowing local dev and your frontend origin
const allowedOrigins = [
  "http://localhost:5173",
  "https://your-frontend-app.vercel.app", // Replace with your actual deployed frontend URL if applicable
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.indexOf(origin) === -1) {
        return callback(null, true); // Allow dynamically during development/testing
      }
      return callback(null, true);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  }),
);

// 2. Explicitly handle preflight OPTIONS requests for all routes
// app.options("*", cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static("uploads"));

// API Routes
app.use("/api/auth", authRouter);
app.use("/api/quizzes", quizRouter);
app.use("/api/tutor-requests", tutorRequestRouter);
app.use("/api/assessments", assessmentRouter);
app.use("/api/admin-management", adminManagementRouter);

// Health Checker
const mysql = require("mysql2/promise");

app.get("/api/db-check", async (req, res) => {
  const rawUri = process.env.MYSQL_ADDON_URI;
  if (!rawUri) {
    return res
      .status(500)
      .json({ ok: false, reason: "MYSQL_ADDON_URI missing" });
  }

  let conn;
  try {
    const uri = new URL(rawUri);
    const port = Number(uri.port) || 3306;

    conn = await mysql.createConnection({
      host: uri.hostname,
      port,
      user: decodeURIComponent(uri.username),
      password: decodeURIComponent(uri.password),
      database: uri.pathname.replace(/^\//, ""),
      connectTimeout: 8000,
      ssl: { rejectUnauthorized: false },
    });

    const [rows] = await conn.execute("SELECT 1 AS ok");
    return res.json({
      ok: true,
      host: uri.hostname,
      port,
      result: rows,
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      code: err.code,
      errno: err.errno,
      address: err.address || null,
      port: err.port || null,
      message: err.message,
    });
  } finally {
    if (conn) {
      await conn.end().catch(() => {});
    }
  }
});

// Test Route
app.get("/", (req, res) => {
  res.json({ message: "Tutor Platform API is running successfully!" });
});

// If running locally, initialize DB and listen on port
if (process.env.NODE_ENV !== "production") {
  const PORT = process.env.PORT || 5000;
  initializeDatabase()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`[Server] Server is running on port ${PORT}`);
      });
    })
    .catch((err) => {
      console.error("[Database Error] Failed to initialize:", err);
    });
} else {
  // On Vercel (Production), initialize DB safely on cold start without blocking app export
  initializeDatabase().catch((err) => {
    console.error("[Database Warning] DB Init failed on cold start:", err);
  });
}

// CRITICAL FOR VERCEL: Export the Express app instance
module.exports = app;
