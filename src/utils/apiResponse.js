/**
 * Standard API Response Utility
 *
 * PURPOSE:
 * This file handles SUCCESS responses (2xx).
 *
 * CLEAN ARCHITECTURE NOTE:
 * Formerly, this file also handled errors (errorResponse, notFoundResponse, etc.).
 * Those were REMOVED to separate concerns:
 * - Successes are "Response Formatting" (View layer).
 * - Errors are "Exception Handling" (Control flow).
 *
 * Errors are now handled by throwing `new AppError(...)` which bubbles up to
 * the `errorMiddleware`. This prevents checking for errors in every controller
 * and enforces a single source of truth for error formatting.
 */

/**
 * Standard success response format.
 * Ensures consistent JSON structure: { status: "success", data: ..., message: ... }
 *
 * @param {Object} res - Express response object
 * @param {Object|Array} data - Payload to send
 * @param {string} [message="Success"] - User friendly message
 * @param {number} [statusCode=200] - HTTP status code
 * @returns {Object} Express response
 */
export const successResponse = (
  res,
  data,
  message = "Success",
  statusCode = 200
) => {
  return res.status(statusCode).json({
    status: "success",
    message,
    data,
  });
};
