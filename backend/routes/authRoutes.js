// backend/routes/authRoutes.js
const express = require("express");
const upload = require("../middleware/upload");
const { verifyToken, requireRole } = require("../middleware/auth");
const {
  register,
  verifyEmail,
  login,
  resetPassword,
  forgotPassword,
  deleteTutorCertificate,
  updateProfile,
  getMe,
  getMyCertificates,
} = require("../controllers/authController");

const authRouter = express.Router();

// Configure multer fields for multi-file upload support during registration
const uploadFields = upload.fields([
  { name: "passport", maxCount: 1 },
  { name: "certificates", maxCount: 5 }, // Allow up to 5 certificates/files for tutors
]);

// Register endpoint (handles files & child info)
authRouter.post("/register", uploadFields, register);

// Email verification endpoint
authRouter.get("/verify", verifyEmail);

// Login endpoint
authRouter.post("/login", login);

// [UPDATED] Forgot & Reset Password Routes
authRouter.post("/forgot-password", forgotPassword);
authRouter.post("/reset-password", resetPassword);

// Profile Update route (supports updating passport and adding new certificates)
authRouter.put("/profile", verifyToken, uploadFields, updateProfile);

// UPDATE
// Current user full profile (bio + passport + certificates/children)
authRouter.get("/me", verifyToken, getMe);

// UPDATE
// Tutor: list own certificates (used by Profile)
authRouter.get(
  "/tutor/certificates",
  verifyToken,
  requireRole(["tutor"]),
  getMyCertificates,
);

// Tutor certificate deletion route
authRouter.delete(
  "/tutor/certificates/:certId",
  verifyToken,
  deleteTutorCertificate,
);

module.exports = authRouter;
