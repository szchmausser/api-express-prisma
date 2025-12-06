import { env } from "../config/env.js";

/* ============================================
   ERROR HANDLING MIDDLEWARE
   ============================================ */

/**
 * Global error handler middleware.
 * Catches all errors thrown by routes or other middlewares.
 *
 * @param {Error} err - Error object
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 * @param {NextFunction} next - Express next function
 */
const errorHandler = (err, req, res, next) => {
  // Default to 500 if status code wasn't set
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  res.status(statusCode);

  res.json({
    message: err.message,
    // Include stack trace only in development for debugging
    stack: env.NODE_ENV === "development" ? err.stack : null,
  });
};

/**
 * 404 Not Found middleware.
 * Handles requests to non-existent routes.
 * Creates an error and passes it to the errorHandler.
 *
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 * @param {NextFunction} next - Express next function
 */
const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error); // Pass error to errorHandler
};

export { errorHandler, notFound };
