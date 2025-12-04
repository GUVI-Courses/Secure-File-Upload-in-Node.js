const fs = require('fs');
const path = require('path');
const sanitize = require('sanitize-filename');
const { v4: uuidv4 } = require('uuid');
const FileType = require('file-type'); // now works with v16.5.4

const allowedMime = {
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'application/pdf': ['.pdf']
};

async function detectFileType(filePath) {
  try {
    const buffer = fs.readFileSync(filePath);
    const ft = await FileType.fromBuffer(buffer.slice(0, 8192)); // ✅ this now exists
    return ft;
  } catch (err) {
    console.error('FileType detection error:', err.message);
    return undefined;
  }
}

function secureFileName(originalName) {
  const safe = sanitize(path.basename(originalName));
  const ext = path.extname(safe) || '';
  const id = uuidv4();
  return `${id}${ext.toLowerCase()}`;
}

function isAllowedMime(detectedMime, originalName) {
  if (!detectedMime) return false;
  const allowedExts = allowedMime[detectedMime];
  if (!allowedExts) return false;
  const origExt = path.extname(originalName).toLowerCase();
  return allowedExts.includes(origExt);
}

module.exports = { detectFileType, secureFileName, isAllowedMime };
