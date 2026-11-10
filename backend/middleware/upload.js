// backend/middleware/upload.js
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Ensure upload destination directories exist before saving files
const ensureDirExists = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

// Configure local storage engine for Multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath = "uploads/";

    // UPDATE: Route files to their respective folders based on fieldname
    if (file.fieldname === "passport") {
      uploadPath += "passports/";
    } else if (file.fieldname === "certificates") {
      uploadPath += "certificates/";
    } else if (file.fieldname === "question_image") {
      uploadPath += "questions/";
    } else {
      uploadPath += "misc/";
    }

    ensureDirExists(uploadPath);
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Generate unique filename using current timestamp and original name prefix to avoid overwriting
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + "-" + file.originalname.replace(/\s+/g, "_"));
  },
});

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
  limits: { fileSize: 0.5 * 1024 * 1024 }, // Limit file size to 0.5MB per file
  fileFilter: fileFilter,
});

module.exports = upload;
