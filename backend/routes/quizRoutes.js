// backend/routes/quizRoutes.js
const express = require("express");
// const quizController = require('../controllers/quizController');
const { verifyToken, requireRole } = require("../middleware/auth");
const { upload } = require("../middleware/upload");
const {
  getAllQuizzes,
  getQuizDetails,
  submitQuizAttempt,
  createQuiz,
  deleteQuiz,
  editQuestion,
  addQuestion,
  deleteQuestion,
} = require("../controllers/quizController");

const quizRouter = express.Router();

// Public / Authenticated user routes to view quizzes & take tests
quizRouter.get("/", verifyToken, getAllQuizzes);
quizRouter.get("/:quizId", verifyToken, getQuizDetails);
quizRouter.post(
  "/:quizId/submit",
  verifyToken,
  requireRole(["tutor"]),
  submitQuizAttempt,
);

// Admin-only routes for Quiz and Question management
quizRouter.post("/", verifyToken, requireRole(["admin"]), createQuiz);
quizRouter.delete("/:quizId", verifyToken, requireRole(["admin"]), deleteQuiz);

// Question Management routes (with optional image upload support)
quizRouter.post(
  "/:quizId/questions",
  verifyToken,
  requireRole(["admin"]),
  upload.single("question_image"),
  addQuestion,
);
quizRouter.put(
  "/questions/:questionId",
  verifyToken,
  requireRole(["admin"]),
  upload.single("question_image"),
  editQuestion,
);

// [SPECIFICALLY ADDED ROUTE] Delete a specific single question
quizRouter.delete(
  "/questions/:questionId",
  verifyToken,
  requireRole(["admin"]),
  deleteQuestion,
);

module.exports = quizRouter;
