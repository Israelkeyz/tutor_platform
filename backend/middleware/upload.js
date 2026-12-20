// backend/middleware/upload.js
const multer = require("multer");
const path = require("path");
// const fs = require("fs");
const cloudinary = require("../config/cloudinary");

const MAX_FILE_SIZE = 500 * 1024; // 500 KB

// // Ensure upload destination directories exist before saving files
// const ensureDirExists = (dirPath) => {
//   if (!fs.existsSync(dirPath)) {
//     fs.mkdirSync(dirPath, { recursive: true });
//   }
// };

// Keep file in memory instead of writing to disk
const storage = multer.memoryStorage();

// // Configure local storage engine for Multer
// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     let uploadPath = "uploads/";

//     // UPDATE: Route files to their respective folders based on fieldname
//     if (file.fieldname === "passport") {
//       uploadPath += "passports/";
//     } else if (file.fieldname === "certificates") {
//       uploadPath += "certificates/";
//     } else if (file.fieldname === "question_image") {
//       uploadPath += "questions/";
//     } else {
//       uploadPath += "misc/";
//     }

//     ensureDirExists(uploadPath);
//     cb(null, uploadPath);
//   },
//   filename: (req, file, cb) => {
//     // Generate unique filename using current timestamp and original name prefix to avoid overwriting
//     const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
//     cb(null, uniqueSuffix + "-" + file.originalname.replace(/\s+/g, "_"));
//   },
// });

// Robust file filter validation
const fileFilter = (req, file, cb) => {
  // Allowed file extensions
  const allowedExtensions = /jpeg|jpg|png|pdf|doc|docx/;
  const extname = allowedExtensions.test(
    path.extname(file.originalname).toLowerCase(),
  );

  // Allowed MIME types (includes common fallbacks like octet-stream if sent by clients)
  const allowedMimeTypes =
    /image\/jpeg|image\/jpg|image\/png|application\/pdf|application\/msword|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document|application\/octet-stream/;
  const mimetype = allowedMimeTypes.test(file.mimetype);

  // Accept if extension is valid (extension is primary source of truth for file type)
  if (extname) {
    return cb(null, true);
  } else {
    console.warn(
      `[Upload Warning] Rejected file: ${file.originalname} (MIME: ${file.mimetype})`,
    );
    cb(
      new Error(
        "Only images (JPEG, PNG) and documents (PDF, DOC, DOCX) are allowed!",
      ),
    );
  }
};

const upload = multer({
  storage: storage,
  limits: { fileSize: MAX_FILE_SIZE }, // Limit file size to 0.5MB per file
  fileFilter: fileFilter,
});

/**
 * Uploads a Multer file buffer directly to Cloudinary.
 * @param {Buffer} buffer - req.file.buffer
 * @param {string} folder - Cloudinary folder name (e.g., "tutor_platform/passports")
 * @param {string} resourceType - "image", "raw", or "auto"
 * @returns {Promise<object>} Cloudinary upload result (contains secure_url & public_id)
 */
const uploadToCloudinary = (
  buffer,
  folder = "tutor_platform",
  resourceType = "auto",
) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      },
    );
    stream.end(buffer);
  });
};

// Configure multer fields for multi-file upload support during registration
const uploadFields = upload.fields([
  { name: "passport", maxCount: 1 },
  { name: "certificates", maxCount: 5 }, // Allow up to 5 certificates/files for tutors
]);

// Catch Multer size/type errors locally on upload routes
const handleUploadFields = (req, res, next) => {
  uploadFields(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res
          .status(400)
          .json({ error: "Each file must be 500 KB or smaller." });
      }
      if (err.code === "LIMIT_UNEXPECTED_FILE") {
        return res
          .status(400)
          .json({ error: "Too many files or unexpected upload field." });
      }
      return res.status(400).json({ error: err.message });
    }
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    next();
  });
};

module.exports = { upload, uploadToCloudinary, handleUploadFields };
