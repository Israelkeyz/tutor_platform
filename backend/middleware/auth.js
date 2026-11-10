// Step 5: Create JWT Authentication Middleware (backend/middleware/auth.js)
// This middleware protects private endpoints by validating JSON Web Tokens sent in request headers.

// backend/middleware/auth.js
const jwt = require("jsonwebtoken");
require("dotenv").config();

/**
 * Middleware to verify JWT token and attach user payload to request object
 */
const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];

  // Check if authorization header exists and starts with 'Bearer '
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Access denied. No token provided." });
  }

  const token = authHeader.split(" ")[1];

  try {
    // Verify token against secret key
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Contains id, role, email
    next();
  } catch (error) {
    return res.status(403).json({ error: "Invalid or expired token." });
  }
};

/**
 * Middleware factory to restrict access based on user roles (e.g., 'admin', 'tutor', 'student')
 */
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res
        .status(403)
        .json({ error: "Access forbidden: Insufficient permissions." });
    }
    next();
  };
};

module.exports = { verifyToken, requireRole };
