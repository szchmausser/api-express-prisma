/* ============================================
   ERROR HANDLING MIDDLEWARE
   ============================================ */

import { env } from "../config/env.js";

/**
 * Global error handler middleware.
 * Catches all errors thrown by routes or other middlewares.
 * Uses the same response format as the rest of the application.
 *
 * @param {Error} err - Error object
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 * @param {NextFunction} next - Express next function
 */
const errorHandler = (err, req, res, next) => {
  // Default to 500 if status code wasn't set
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  // Standard error response format (consistent with apiResponse.js)
  const response = {
    status: "error",
    message: err.message || "Internal server error",
  };

  // Include stack trace only in development for debugging
  if (env.NODE_ENV === "development") {
    response.stack = err.stack;
  }

  // Include validation errors if present
  if (err.errors) {
    response.errors = err.errors;
  }

  res.status(statusCode).json(response);
};

/**
 * 404 Not Found middleware.
 * Handles requests to non-existent routes.
 * Uses standard error response format.
 *
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 * @param {NextFunction} next - Express next function
 */
const notFound = (req, res, next) => {
  // Standard 404 response format (consistent with apiResponse.js)
  res.status(404).json({
    status: "error",
    message: `Route not found - ${req.originalUrl}`,
  });
};

export { errorHandler, notFound };
