const fs = require("fs");
const path = require("path");
const multer = require("multer");

const MAX_FILE_SIZE = 2 * 1024 * 1024;
const uploadDir = path.join(__dirname, "../../public/uploads/books");

fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, uploadDir);
  },
  filename: (_req, file, callback) => {
    const extension = path.extname(file.originalname || "").toLowerCase();
    const uniquePart = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    callback(null, `book-${uniquePart}${extension}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
  fileFilter: (_req, file, callback) => {
    const allowedTypes = new Set(["image/jpeg", "image/jpg", "image/png"]);

    if (!allowedTypes.has(file.mimetype)) {
      const error = new Error("Cover image must be a jpg, jpeg, or png file");
      error.statusCode = 400;
      return callback(error);
    }

    return callback(null, true);
  },
});

function uploadBookCover(req, res, next) {
  upload.single("coverImage")(req, res, (error) => {
    if (!error) {
      return next();
    }

    if (error.code === "LIMIT_FILE_SIZE") {
      error.statusCode = 400;
      error.message = "Cover image must be 2MB or less";
    }

    if (!error.statusCode) {
      error.statusCode = 400;
    }

    return next(error);
  });
}

module.exports = {
  uploadBookCover,
};
