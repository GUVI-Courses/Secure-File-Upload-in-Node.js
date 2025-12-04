const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const {
  detectFileType,
  secureFileName,
  isAllowedMime,
} = require("../utils/fileValidators");

const router = express.Router();

const uploadDir = path.join(__dirname, "..", "..", "uploads");
const tempDir = path.join(uploadDir, "tmp");

// ensure dirs exist
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

const maxFileSize = parseInt(process.env.MAX_FILE_SIZE || "5242880", 10); // default 5MB

const upload = multer({
  dest: tempDir,
  limits: { fileSize: maxFileSize },
  fileFilter: (req, file, cb) => {
    // accept — we'll validate server-side after upload using magic bytes
    cb(null, true);
  },
}).single("file");

router.post("/", (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      // Multer errors (e.g., file too large)
      return res
        .status(400)
        .json({ error: "Upload error", details: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }
    const tempPath = req.file?.path;
    console.log('Temp path:', tempPath);
    console.log('File exists?', fs.existsSync(tempPath));
    try {
      // 1) Detect real type by magic bytes
      const ft = await detectFileType(tempPath);
      console.log("Detected file type:", ft);

      if (!ft) {
        fs.unlinkSync(tempPath);
        return res.status(400).json({ error: "Could not determine file type" });
      }

      // 2) Validate MIME vs original extension
      if (!isAllowedMime(ft.mime, req.file.originalname)) {
        fs.unlinkSync(tempPath);
        return res.status(400).json({ error: "File type not allowed" });
      }

      // 3) Move to final storage
      const finalName = secureFileName(req.file.originalname);
      const finalPath = path.join(uploadDir, finalName);
      fs.renameSync(tempPath, finalPath);

      // 4) Respond
      return res.json({
        message: "File uploaded successfully",
        fileId: finalName,
        mime: ft.mime,
        size: req.file.size,
      });
    } catch (e) {
      console.error("Upload error:", e);
      try {
        fs.unlinkSync(tempPath);
      } catch (e) {}
      return res.status(500).json({ error: "Internal server error" });
    }
  });
});

module.exports = router;
