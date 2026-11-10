const express = require("express");
// const tutorRequestController = require('../controllers/tutorRequestController');
const { verifyToken, requireRole } = require("../middleware/auth");
const {
  createTutorRequest,
  getMyRequests,
  getFilteredTutors,
  getTutorDetailsAdmin,
  assignTutorToRequest,
  getTutorAssignments,
  respondToAssignment,
  getSingleRequestDetailsAdmin,
  getAllTutorsAdmin,
} = require("../controllers/tutorRequestController");

const tutorRequestRouter = express.Router();

// Student / Parent routes
tutorRequestRouter.post(
  "/request",
  verifyToken,
  requireRole(["student", "parent"]),
  createTutorRequest,
);
tutorRequestRouter.get(
  "/my-requests",
  verifyToken,
  requireRole(["student", "parent"]),
  getMyRequests,
);

// Tutor routes
tutorRequestRouter.get(
  "/tutor/assignments",
  verifyToken,
  requireRole(["tutor"]),
  getTutorAssignments,
);
tutorRequestRouter.put(
  "/tutor/assignments/:requestId",
  verifyToken,
  requireRole(["tutor"]),
  respondToAssignment,
);

// Admin routes (Filtering, viewing tutor details, and manual assignment)
tutorRequestRouter.get(
  "/admin/tutors",
  verifyToken,
  requireRole(["admin"]),
  getFilteredTutors,
);
tutorRequestRouter.get(
  "/admin/tutors/:tutorId",
  verifyToken,
  requireRole(["admin"]),
  getTutorDetailsAdmin,
);
tutorRequestRouter.post(
  "/admin/requests/:requestId/assign",
  verifyToken,
  requireRole(["admin"]),
  assignTutorToRequest,
);
tutorRequestRouter.get(
  "/admin/requests/:requestId",
  verifyToken,
  requireRole(["admin"]),
  getSingleRequestDetailsAdmin,
);

tutorRequestRouter.get(
  "/admin/all-tutors",
  verifyToken,
  requireRole(["admin"]),
  getAllTutorsAdmin,
);

module.exports = tutorRequestRouter;
