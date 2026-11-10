const express = require("express");
const { verifyToken, requireRole } = require("../middleware/auth");
const {
  getAllPlatformRequests,
  updateAppointmentStatus,
  updatePaymentStatus,
  getAllClients,
} = require("../controllers/adminManagementController");

const adminManagementRouter = express.Router();

adminManagementRouter.get(
  "/requests",
  verifyToken,
  requireRole(["admin"]),
  getAllPlatformRequests,
);

adminManagementRouter.put(
  "/requests/:requestId/appointment-status",
  verifyToken,
  requireRole(["admin"]),
  updateAppointmentStatus,
);

adminManagementRouter.put(
  "/requests/:requestId/payment-status",
  verifyToken,
  requireRole(["admin"]),
  updatePaymentStatus,
);

// UPDATE
// Students / Parents directory with photos
adminManagementRouter.get(
  "/clients",
  verifyToken,
  requireRole(["admin"]),
  getAllClients,
);

module.exports = adminManagementRouter;
