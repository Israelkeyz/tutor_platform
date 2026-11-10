// backend/routes/assessmentRoutes.js
const express = require("express");
const { verifyToken, requireRole } = require("../middleware/auth");
const {
  getAssessmentsByRequest,
  updateTutorAssessment,
  updateClientAssessment,
  getAdminCombinedAssessmentReport,
} = require("../controllers/assessmentController");

const assessmentRouter = express.Router();

assessmentRouter.get("/:requestId", verifyToken, getAssessmentsByRequest);

assessmentRouter.put(
  "/tutor/:assessmentId",
  verifyToken,
  requireRole(["tutor"]),
  updateTutorAssessment,
);

assessmentRouter.put(
  "/client/:assessmentId",
  verifyToken,
  requireRole(["student", "parent"]),
  updateClientAssessment,
);

assessmentRouter.get(
  "/admin/report/:requestId",
  verifyToken,
  requireRole(["admin"]),
  getAdminCombinedAssessmentReport,
);

module.exports = assessmentRouter;
