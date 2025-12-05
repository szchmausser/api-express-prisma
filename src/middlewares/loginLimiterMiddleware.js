/* ============================================
   RATE LIMITING MIDDLEWARE
   ============================================ */

import rateLimit from "express-rate-limit";

/**
 * Rate limiter for login endpoint to prevent brute-force attacks.
 *
 * Configuration:
 * - Window: 15 minutes
 * - Max attempts: 5 per IP address
 * - Uses req.ip for identification (requires 'trust proxy' enabled in Express)
 *
 * @type {import('express').RequestHandler}
 */
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes window
  max: 5, // Max 5 attempts per IP
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  message: {
    status: 429,
    message:
      "Demasiados intentos de inicio de sesión desde esta IP, por favor intente de nuevo después de 15 minutos.",
  },
});

export default loginLimiter;
