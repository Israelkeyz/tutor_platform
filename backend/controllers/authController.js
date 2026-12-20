// Step 6: Create Auth Controller (backend/controllers/authController.js)
// This handles student, parent, and tutor registration (including multi-child handling for parents and multiple certificate uploads for tutors), account activation, and login.

// backend/controllers/authController.js
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const db = require("../config/db");
const cloudinary = require("../config/cloudinary");
const { uploadToCloudinary } = require("../middleware/upload");
const {
  sendVerificationEmail,
  sendPasswordResetEmail,
} = require("../utils/email");
const {
  extractCloudinaryPublicId,
  destroyCloudinaryAsset,
} = require("../utils/cloudinaryHelpers");
require("dotenv").config();

// HELPERS

// /**
//  * Register a new Student, Parent, or Tutor
//  */
// exports.register = async (req, res) => {
//   const connection = await db.getConnection();
//   try {
//     await connection.beginTransaction();

//     // [UPDATED] Destructure phone from request body
//         const { role, full_name, email, phone, password, country, city, children } = req.body;

//     // 1. Validate required fields
//     if (!role || !full_name || !email || !password || !country || !city) {
//       return res
//         .status(400)
//         .json({ error: "Please fill in all required fields." });
//     }

//     // 2. Check if email already exists
//     const [existingUsers] = await connection.query(
//       "SELECT id FROM users WHERE email = ?",
//       [email],
//     );
//     if (existingUsers.length > 0) {
//       return res.status(400).json({ error: "Email is already registered." });
//     }

//     // 3. Hash password securely
//     const salt = await bcrypt.genSalt(10);
//     const passwordHash = await bcrypt.hash(password, salt);

//     // 4. Extract uploaded passport file URL if present
//     const passportUrl =
//       req.files && req.files["passport"]
//         ? `/uploads/passports/${req.files["passport"][0].filename}`
//         : null;

//     // 5. Generate secure email verification token
//     const verificationToken = crypto.randomBytes(32).toString("hex");

//     // 6. Insert user record into database
//     const [userResult] = await connection.query(
//       `INSERT INTO users (role, full_name, email, password_hash, country, city, passport_url, verification_token)
//              VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
//       [
//         role,
//         full_name,
//         email,
//         passwordHash,
//         country,
//         city,
//         passportUrl,
//         verificationToken,
//       ],
//     );
//     const userId = userResult.insertId;

//     // 7. Handle Parent-specific logic: Insert associated children profiles if role is parent
//     if (role === "parent" && children) {
//       // Parse children JSON string if sent as form-data
//       const parsedChildren =
//         typeof children === "string" ? JSON.parse(children) : children;
//       if (Array.isArray(parsedChildren)) {
//         for (const child of parsedChildren) {
//           if (child.child_name && child.age) {
//             await connection.query(
//               `INSERT INTO children (parent_id, child_name, age) VALUES (?, ?, ?)`,
//               [userId, child.child_name, child.age],
//             );
//           }
//         }
//       }
//     }

//     // 8. Handle Tutor-specific logic: Insert multiple certificate files into tutor_certifications table
//     if (role === "tutor" && req.files && req.files["certificates"]) {
//       const certFiles = req.files["certificates"];
//       for (const cert of certFiles) {
//         // You can allow dynamic document naming or default to 'Certificate'
//         await connection.query(
//           `INSERT INTO tutor_certifications (tutor_id, document_type, file_url) VALUES (?, ?, ?)`,
//           [
//             userId,
//             "General Certificate / Document",
//             `/uploads/certificates/${cert.filename}`,
//           ],
//         );
//       }
//     }

//     await connection.commit();
//     connection.release();

//     // 9. Send account activation email via Brevo
//     await sendVerificationEmail(email, full_name, verificationToken);

//     res.status(201).json({
//       message:
//         "Registration successful! Please check your email to activate your account before logging in.",
//     });
//   } catch (error) {
//     await connection.rollback();
//     connection.release();
//     console.error("[Registration Error]:", error);
//     res.status(500).json({ error: "Server error during registration." });
//   }
// };

/**
 * Register a new Student, Parent, or Tutor
 */
// exports.register = async (req, res) => {
//   const connection = await db.getConnection();
//   try {
//     await connection.beginTransaction();

//     // [UPDATED] Destructure phone from request body
//     const { role, full_name, email, phone, password, country, city, children } =
//       req.body;

//     // 1. Validate required fields
//     if (!role || !full_name || !email || !password || !country || !city) {
//       return res
//         .status(400)
//         .json({ error: "Please fill in all required fields." });
//     }

//     // 2. Check if email already exists
//     const [existingUsers] = await connection.query(
//       "SELECT id FROM users WHERE email = ?",
//       [email],
//     );
//     if (existingUsers.length > 0) {
//       return res.status(400).json({ error: "Email is already registered." });
//     }

//     // 3. Hash password securely
//     const salt = await bcrypt.genSalt(10);
//     const passwordHash = await bcrypt.hash(password, salt);

//     // 4. Extract uploaded passport file URL if present
//     const passportUrl =
//       req.files && req.files["passport"]
//         ? `/uploads/passports/${req.files["passport"][0].filename}`
//         : null;

//     // 5. Generate secure email verification token
//     const verificationToken = crypto.randomBytes(32).toString("hex");

//     // 6. Insert user record into database (Including phone, which can be null/empty)
//     const [userResult] = await connection.query(
//       `INSERT INTO users (role, full_name, email, phone, password_hash, country, city, passport_url, verification_token)
//              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
//       [
//         role,
//         full_name,
//         email,
//         phone || null,
//         passwordHash,
//         country,
//         city,
//         passportUrl,
//         verificationToken,
//       ],
//     );
//     const userId = userResult.insertId;

//     // 7. Handle Parent-specific logic: Insert associated children profiles if role is parent
//     if (role === "parent" && children) {
//       const parsedChildren =
//         typeof children === "string" ? JSON.parse(children) : children;
//       if (Array.isArray(parsedChildren)) {
//         for (const child of parsedChildren) {
//           if (child.child_name && child.age) {
//             await connection.query(
//               `INSERT INTO children (parent_id, child_name, age) VALUES (?, ?, ?)`,
//               [userId, child.child_name, child.age],
//             );
//           }
//         }
//       }
//     }

//     // 8. Handle Tutor-specific logic: Insert multiple certificate files into tutor_certifications table
//     if (role === "tutor" && req.files && req.files["certificates"]) {
//       const certFiles = req.files["certificates"];
//       for (const cert of certFiles) {
//         await connection.query(
//           `INSERT INTO tutor_certifications (tutor_id, document_type, file_url) VALUES (?, ?, ?)`,
//           [
//             userId,
//             "General Certificate / Document",
//             `/uploads/certificates/${cert.filename}`,
//           ],
//         );
//       }
//     }

//     await connection.commit();
//     connection.release();

//     // 9. Send account activation email via Brevo
//     await sendVerificationEmail(email, full_name, verificationToken);

//     res.status(201).json({
//       message:
//         "Registration successful! Please check your email to activate your account before logging in.",
//     });
//   } catch (error) {
//     await connection.rollback();
//     connection.release();
//     console.error("[Registration Error]:", error);
//     res.status(500).json({ error: "Server error during registration." });
//   }
// };
exports.register = async (req, res) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    // [UPDATED] Destructure phone from request body
    const { role, full_name, email, phone, password, country, city, children } =
      req.body;

    // 1. Validate required fields
    if (!role || !full_name || !email || !password || !country || !city) {
      await connection.rollback();
      connection.release();
      return res
        .status(400)
        .json({ error: "Please fill in all required fields." });
    }

    // 2. Check if email already exists
    const [existingUsers] = await connection.query(
      "SELECT id FROM users WHERE email = ?",
      [email],
    );
    if (existingUsers.length > 0) {
      await connection.rollback();
      connection.release();
      return res.status(400).json({ error: "Email is already registered." });
    }

    // 3. Hash password securely
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // 4. Upload passport file to Cloudinary if present
    let passportUrl = null;
    if (
      req.files &&
      req.files["passport"] &&
      req.files["passport"].length > 0
    ) {
      const passportFile = req.files["passport"][0];
      const uploadedPassport = await uploadToCloudinary(
        passportFile.buffer,
        "tutor_platform/passports",
        "image",
      );
      passportUrl = uploadedPassport.secure_url;
    }

    // 5. Generate secure email verification token
    const verificationToken = crypto.randomBytes(32).toString("hex");

    // 6. Insert user record into database (Including phone, which can be null/empty)
    const [userResult] = await connection.query(
      `INSERT INTO users (role, full_name, email, phone, password_hash, country, city, passport_url, verification_token) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        role,
        full_name,
        email,
        phone || null,
        passwordHash,
        country,
        city,
        passportUrl,
        verificationToken,
      ],
    );
    const userId = userResult.insertId;

    // 7. Handle Parent-specific logic: Insert associated children profiles if role is parent
    if (role === "parent" && children) {
      const parsedChildren =
        typeof children === "string" ? JSON.parse(children) : children;
      if (Array.isArray(parsedChildren)) {
        for (const child of parsedChildren) {
          if (child.child_name && child.age) {
            await connection.query(
              `INSERT INTO children (parent_id, child_name, age) VALUES (?, ?, ?)`,
              [userId, child.child_name, child.age],
            );
          }
        }
      }
    }

    // 8. Handle Tutor-specific logic: Upload & insert multiple certificate files into tutor_certifications table
    if (role === "tutor" && req.files && req.files["certificates"]) {
      const certFiles = req.files["certificates"];
      for (const cert of certFiles) {
        const uploadedCert = await uploadToCloudinary(
          cert.buffer,
          "tutor_platform/certificates",
          "auto",
        );
        await connection.query(
          `INSERT INTO tutor_certifications (tutor_id, document_type, file_url) VALUES (?, ?, ?)`,
          [userId, "General Certificate / Document", uploadedCert.secure_url],
        );
      }
    }

    await connection.commit();
    connection.release();

    // 9. Send account activation email via Brevo
    await sendVerificationEmail(email, full_name, verificationToken);

    res.status(201).json({
      message:
        "Registration successful! Please check your email to activate your account before logging in.",
    });
  } catch (error) {
    await connection.rollback();
    connection.release();
    console.error("[Registration Error]:", error);
    res.status(500).json({ error: "Server error during registration." });
  }
};
/**
 * Verify user email via token link
 */
exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.query;
    if (!token) {
      return res.status(400).json({ error: "Verification token is missing." });
    }

    const [users] = await db.query(
      "SELECT id, is_verified FROM users WHERE verification_token = ?",
      [token],
    );
    if (users.length === 0) {
      return res
        .status(400)
        .json({ error: "Invalid or expired verification token." });
    }

    const user = users[0];
    if (user.is_verified) {
      return res.json({
        message: "Account is already verified. You can login.",
      });
    }

    // Update user verification status and clear token
    await db.query(
      "UPDATE users SET is_verified = TRUE, verification_token = NULL WHERE id = ?",
      [user.id],
    );

    res.json({ message: "Account successfully verified! You can now log in." });
  } catch (error) {
    console.error("[Verification Error]:", error);
    res.status(500).json({ error: "Server error during verification." });
  }
};

/**
 * User Login API
 */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Please provide both email and password." });
    }

    // Find user by email
    const [users] = await db.query("SELECT * FROM users WHERE email = ?", [
      email,
    ]);
    if (users.length === 0) {
      return res.status(400).json({ error: "Invalid email or password." });
    }

    const user = users[0];

    // Check if account email is verified
    if (!user.is_verified) {
      return res
        .status(403)
        .json({ error: "Please verify your email address before logging in." });
    }

    // Compare password hash
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid email or password." });
    }

    // Generate JWT token valid for 7 days
    const token = jwt.sign(
      { id: user.id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        phone: user.phone,
        passport_url: user.passport_url,
        role: user.role,
        country: user.country,
        city: user.city,
        quiz_passed: user.quiz_passed,
      },
    });
  } catch (error) {
    console.error("[Login Error]:", error);
    res.status(500).json({ error: "Server error during login." });
  }
};

/**
 * [UPDATED] Request password reset (Generates token, sets expiry to 1 hour, and emails user)
 */
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res
        .status(400)
        .json({ error: "Please provide your email address." });
    }

    const [users] = await db.query(
      "SELECT id, full_name, email FROM users WHERE email = ?",
      [email],
    );

    // Security best practice: Return success message even if email doesn't exist to prevent email enumeration
    if (users.length === 0) {
      return res.json({
        message:
          "If an account with that email exists, a password reset link has been sent.",
      });
    }

    const user = users[0];
    const resetToken = crypto.randomBytes(32).toString("hex");
    const tokenExpires = new Date(Date.now() + 3600000); // 1 hour from now

    // Save reset token and expiration in database
    await db.query(
      "UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE id = ?",
      [resetToken, tokenExpires, user.id],
    );

    // Send reset email
    await sendPasswordResetEmail(user.email, user.full_name, resetToken);

    res.json({
      message:
        "If an account with that email exists, a password reset link has been sent.",
    });
  } catch (error) {
    console.error("[Forgot Password Error]:", error);
    res
      .status(500)
      .json({ error: "Server error while processing password reset request." });
  }
};

/**
 * [UPDATED] Reset password using token and new password
 */
exports.resetPassword = async (req, res) => {
  try {
    const { token, new_password } = req.body;
    if (!token || !new_password) {
      return res
        .status(400)
        .json({ error: "Token and new password are required." });
    }

    // Find user by valid unexpired token
    const [users] = await db.query(
      "SELECT id FROM users WHERE reset_token = ? AND reset_token_expires > NOW()",
      [token],
    );

    if (users.length === 0) {
      return res
        .status(400)
        .json({ error: "Invalid or expired password reset token." });
    }

    const user = users[0];

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(new_password, salt);

    // Update password and clear reset token fields
    await db.query(
      "UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expires = NULL WHERE id = ?",
      [passwordHash, user.id],
    );

    res.json({
      message:
        "Password successfully reset! You can now log in with your new password.",
    });
  } catch (error) {
    console.error("[Reset Password Error]:", error);
    res.status(500).json({ error: "Server error while resetting password." });
  }
};

/**
 * [AUTHENTICATED USER] Update personal bio-data and optional new passport/certificates
 */
// exports.updateProfile = async (req, res) => {
//   const connection = await db.getConnection();
//   try {
//     await connection.beginTransaction();

//     const userId = req.user.id;
//     const { full_name, phone, country, city } = req.body;

//     // 1. Fetch current user record
//     const [users] = await connection.query("SELECT * FROM users WHERE id = ?", [
//       userId,
//     ]);
//     if (users.length === 0) {
//       connection.release();
//       return res.status(404).json({ error: "User not found." });
//     }
//     const currentUser = users[0];

//     // 2. Determine new passport URL if a new one was uploaded
//     let passportUrl = currentUser.passport_url;
//     if (
//       req.files &&
//       req.files["passport"] &&
//       req.files["passport"].length > 0
//     ) {
//       passportUrl = `/uploads/passports/${req.files["passport"][0].filename}`;
//     }

//     // 3. Update core user details
//     await connection.query(
//       `UPDATE users SET full_name = ?, phone = ?, country = ?, city = ?, passport_url = ? WHERE id = ?`,
//       [
//         full_name || currentUser.full_name,
//         phone !== undefined ? phone : currentUser.phone,
//         country || currentUser.country,
//         city || currentUser.city,
//         passportUrl,
//         userId,
//       ],
//     );

//     // 4. If user is a tutor and uploaded new certificates, add them to tutor_certifications table
//     if (
//       currentUser.role === "tutor" &&
//       req.files &&
//       req.files["certificates"]
//     ) {
//       const certFiles = req.files["certificates"];
//       for (const cert of certFiles) {
//         await connection.query(
//           `INSERT INTO tutor_certifications (tutor_id, document_type, file_url) VALUES (?, ?, ?)`,
//           [
//             userId,
//             "Updated Certificate / Document",
//             `/uploads/certificates/${cert.filename}`,
//           ],
//         );
//       }
//     }

//     await connection.commit();
//     connection.release();

//     res.json({ message: "Profile and files successfully updated." });
//   } catch (error) {
//     await connection.rollback();
//     connection.release();
//     console.error("[Update Profile Error]:", error);
//     res.status(500).json({ error: "Server error while updating profile." });
//   }
// };
exports.updateProfile = async (req, res) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const userId = req.user.id;
    const { full_name, phone, country, city } = req.body;

    // 1. Fetch current user record
    const [users] = await connection.query("SELECT * FROM users WHERE id = ?", [
      userId,
    ]);
    if (users.length === 0) {
      await connection.rollback();
      connection.release();
      return res.status(404).json({ error: "User not found." });
    }
    const currentUser = users[0];

    // 2. Upload new passport to Cloudinary if provided
    let passportUrl = currentUser.passport_url;
    const previousPassportUrl = currentUser.passport_url;
    let passportReplaced = false;

    if (
      req.files &&
      req.files["passport"] &&
      req.files["passport"].length > 0
    ) {
      const passportFile = req.files["passport"][0];
      const uploadedPassport = await uploadToCloudinary(
        passportFile.buffer,
        "tutor_platform/passports",
        "image",
      );
      passportUrl = uploadedPassport.secure_url;
      passportReplaced = true;
    }

    // 3. Update core user details
    await connection.query(
      `UPDATE users SET full_name = ?, phone = ?, country = ?, city = ?, passport_url = ? WHERE id = ?`,
      [
        full_name || currentUser.full_name,
        phone !== undefined ? phone : currentUser.phone,
        country || currentUser.country,
        city || currentUser.city,
        passportUrl,
        userId,
      ],
    );

    // 4. If user is a tutor and uploaded new certificates, upload & add them to tutor_certifications table
    if (
      currentUser.role === "tutor" &&
      req.files &&
      req.files["certificates"]
    ) {
      const certFiles = req.files["certificates"];
      for (const cert of certFiles) {
        const uploadedCert = await uploadToCloudinary(
          cert.buffer,
          "tutor_platform/certificates",
          "auto",
        );
        await connection.query(
          `INSERT INTO tutor_certifications (tutor_id, document_type, file_url) VALUES (?, ?, ?)`,
          [userId, "Updated Certificate / Document", uploadedCert.secure_url],
        );
      }
    }

    await connection.commit();
    connection.release();

    // Remove old Cloudinary passport only after DB commit succeeds
    if (passportReplaced && previousPassportUrl) {
      await destroyCloudinaryAsset(previousPassportUrl, "image");
    }

    // [update] - return the updated profile data so client has the exact cloudinary url immediately
    const [updatedRows] = await db.query(
      `SELECT id, role, full_name, email, phone, country, city, passport_url, is_verified
       FROM users WHERE id = ?`,
      [userId],
    );

    res.json({
      message: "Profile and files successfully updated.",
      passport_url: passportUrl,
      user: updatedRows[0] || null,
    });
  } catch (error) {
    await connection.rollback();
    connection.release();
    console.error("[Update Profile Error]:", error);
    res.status(500).json({ error: "Server error while updating profile." });
  }
};

/**
 * [TUTOR] Delete a specific certificate file
 */
// exports.deleteTutorCertificate = async (req, res) => {
//   try {
//     const tutorId = req.user.id;
//     const { certId } = req.params;

//     const [certs] = await db.query(
//       "SELECT * FROM tutor_certifications WHERE id = ? AND tutor_id = ?",
//       [certId, tutorId],
//     );
//     if (certs.length === 0) {
//       return res
//         .status(404)
//         .json({ error: "Certificate not found or unauthorized." });
//     }

//     await db.query("DELETE FROM tutor_certifications WHERE id = ?", [certId]);
//     res.json({ message: "Certificate deleted successfully." });
//   } catch (error) {
//     console.error("[Delete Certificate Error]:", error);
//     res.status(500).json({ error: "Server error while deleting certificate." });
//   }
// };
exports.deleteTutorCertificate = async (req, res) => {
  try {
    const tutorId = req.user.id;
    const { certId } = req.params;

    const [certs] = await db.query(
      "SELECT * FROM tutor_certifications WHERE id = ? AND tutor_id = ?",
      [certId, tutorId],
    );
    if (certs.length === 0) {
      return res
        .status(404)
        .json({ error: "Certificate not found or unauthorized." });
    }

    const certRecord = certs[0];

    await db.query("DELETE FROM tutor_certifications WHERE id = ?", [certId]);

    // Clean up Cloudinary asset (try image first, then raw for PDFs/docs)
    const publicId = extractCloudinaryPublicId(certRecord.file_url);
    if (publicId) {
      const resourceType = certRecord.file_url.includes("/raw/upload/")
        ? "raw"
        : "image";
      await destroyCloudinaryAsset(certRecord.file_url, resourceType);
    }

    res.json({ message: "Certificate deleted successfully." });
  } catch (error) {
    console.error("[Delete Certificate Error]:", error);
    res.status(500).json({ error: "Server error while deleting certificate." });
  }
};

/**
 * [UPDATE]
 * [AUTHENTICATED] Get current user's full profile
 * Includes passport, certificates (tutors), and children (parents)
 */
exports.getMe = async (req, res) => {
  try {
    const userId = req.user.id;

    const [users] = await db.query(
      `SELECT id, role, full_name, email, phone, country, city, passport_url,
              is_verified, quiz_passed, created_at, updated_at
       FROM users WHERE id = ?`,
      [userId],
    );

    if (users.length === 0) {
      return res.status(404).json({ error: "User not found." });
    }

    const user = users[0];
    const payload = { user };

    // Tutor: load certificates
    if (user.role === "tutor") {
      const [certificates] = await db.query(
        `SELECT id, document_type, file_url, uploaded_at
         FROM tutor_certifications WHERE tutor_id = ?
         ORDER BY uploaded_at DESC`,
        [userId],
      );
      payload.certificates = certificates;
    }

    // Parent: load children
    if (user.role === "parent") {
      const [children] = await db.query(
        `SELECT id, child_name, age FROM children WHERE parent_id = ?`,
        [userId],
      );
      payload.children = children;
    }

    res.json(payload);
  } catch (error) {
    console.error("[Get Me Error]:", error);
    res.status(500).json({ error: "Server error while fetching profile." });
  }
};

/**
 * [UPDATE]
 * [TUTOR] List own uploaded certificates/documents
 * Dedicated endpoint so the Profile page does not depend only on /me extras.
 */
exports.getMyCertificates = async (req, res) => {
  try {
    const tutorId = req.user.id;

    const [users] = await db.query("SELECT id, role FROM users WHERE id = ?", [
      tutorId,
    ]);
    if (users.length === 0) {
      return res.status(404).json({ error: "User not found." });
    }
    if (users[0].role !== "tutor") {
      return res
        .status(403)
        .json({ error: "Only tutors have certificate documents." });
    }

    const [certificates] = await db.query(
      `SELECT id, document_type, file_url, uploaded_at
       FROM tutor_certifications
       WHERE tutor_id = ?
       ORDER BY uploaded_at DESC`,
      [tutorId],
    );

    res.json({ certificates });
  } catch (error) {
    console.error("[Get My Certificates Error]:", error);
    res
      .status(500)
      .json({ error: "Server error while fetching certificates." });
  }
};
