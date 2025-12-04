const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();
const uploadDir = path.join(__dirname, '..', '..', 'uploads');

// List uploaded files (metadata)
router.get('/', (req, res) => {
  try {
    const files = fs.readdirSync(uploadDir)
      .filter(f => f !== 'tmp') // ignore temp folder
      .map(file => {
        const stats = fs.statSync(path.join(uploadDir, file));
        return { fileId: file, size: stats.size, mtime: stats.mtime };
      });
    res.json(files);
  } catch (e) {
    res.status(500).json({ error: 'Cannot read uploads' });
  }
});

// Download file by fileId (secure serve)
router.get('/:fileId', (req, res) => {
  const fileId = req.params.fileId;
  if (!fileId || typeof fileId !== 'string') return res.status(400).json({ error: 'Invalid fileId' });

  // resolve and ensure path doesn't escape uploadDir
  const resolved = path.resolve(path.join(uploadDir, fileId));
  if (!resolved.startsWith(path.resolve(uploadDir))) return res.status(400).json({ error: 'Invalid file' });

  if (!fs.existsSync(resolved)) return res.status(404).json({ error: 'File not found' });

  // Safe headers and stream file
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.download(resolved, fileId);
});

module.exports = router;
