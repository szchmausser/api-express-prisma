/* ============================================
   ERROR HANDLING MIDDLEWARE
   ============================================ */

import { env } from "../config/env.js";
import AppError from "../utils/AppError.js";
import { sendErrorDev, sendErrorProd } from "../utils/errorHelpers.js";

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
  next(new AppError(`Route not found - ${req.originalUrl}`, 404));
};

/**
 * Global error handler middleware.
 * This is the central point where ALL errors in the application eventually arrive (via `next(err)`).
 *
 * ARCHITECTURE:
 * 1. It normalizes the error object (defaulting to 500 if status is missing).
 * 2. It delegates the RESPONDING logic to environment-specific helpers.
 *    - Development: We want maximum info (stack traces) to debug.
 *    - Production: We want maximum safety (hiding internals) and user-friendliness.
 *
 * @param {Error} err - Error object passed from controllers/middlewares
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 * @param {NextFunction} next - Express next function
 */
const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  if (env.NODE_ENV === "development") {
    sendErrorDev(err, res);
  } else {
    // In production, we assume 'err' might be a raw system error.
    // Note: If you wanted to handle specific Prisma errors (like Unique Constraint violation) and turn them
    // into friendly 400s automatically, this is where you'd add a "transformedError" logic before sending.

    sendErrorProd(err, res);
  }
};

export { errorHandler, notFound };
