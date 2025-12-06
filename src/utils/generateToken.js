import { env } from "../config/env.js";

/* ============================================
   JWT TOKEN GENERATION UTILITY
   ============================================ */

import jwt from "jsonwebtoken";

/**
 * Generates a JWT token and sets it as an HTTP-only cookie.
 *
 * Security Features:
 * - httpOnly: Prevents JavaScript access (XSS protection)
 * - secure: HTTPS only in production
 * - sameSite: CSRF protection
 *
 * @param {string} userId - User ID to encode in the token
 * @param {Response} res - Express response object to set the cookie
 * @returns {string} The generated JWT token
 */
const generateToken = (userId, res) => {
  const payload = { id: userId };

  // Generate JWT token
  const token = jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });

  // Set token as HTTP-only cookie
  res.cookie("token", token, {
    httpOnly: true, // Prevent XSS attacks
    secure: env.NODE_ENV === "production", // HTTPS only in production
    sameSite: "strict", // CSRF protection
    maxAge: 1000 * 60 * 60, // 1 hour
  });

  return token;
};

export default generateToken;
