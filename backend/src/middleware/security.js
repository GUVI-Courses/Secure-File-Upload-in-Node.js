const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const securityMiddleware = [
  helmet(),
  rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 30,             // limit each IP to ~30 requests per window
    standardHeaders: true,
    legacyHeaders: false,
  })
];

module.exports = { securityMiddleware };
