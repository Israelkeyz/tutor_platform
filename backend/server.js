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
const allowedOrigins = [
  "http://localhost:5173", // Local frontend development
  "https://your-frontend-app.vercel.app", // Replace with your actual deployed frontend Vercel URL
];

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (like mobile apps or curl requests)
      if (!origin) return callback(null, true);
      if (allowedOrigins.indexOf(origin) === -1) {
        // If you want to temporarily allow ANY origin dynamically while testing,
        // you can return true, but listing them is safer for production.
        return callback(null, true); // Alternatively: callback(new Error('Not allowed by CORS'));
      }
      return callback(null, true);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static("uploads"));

// API Routes
app.use("/api/auth", authRouter);
app.use("/api/quizzes", quizRouter);
app.use("/api/tutor-requests", tutorRequestRouter);
app.use("/api/assessments", assessmentRouter);
app.use("/api/admin-management", adminManagementRouter);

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
