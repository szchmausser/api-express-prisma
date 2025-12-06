/* ============================================
   API RESPONSE UTILITIES
   ============================================ */

/**
 * Standard success response format.
 *
 * @param {Object} res - Express response object
 * @param {Object} data - Response data
 * @param {string} [message="Success"] - Success message
 * @param {number} [statusCode=200] - HTTP status code
 * @returns {Object} Express response
 *
 * @example
 * successResponse(res, { user: { id: 1, name: "John" } }, "User created", 201);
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

/**
 * Standard error response format.
 *
 * @param {Object} res - Express response object
 * @param {string} message - Error message
 * @param {number} [statusCode=400] - HTTP status code
 * @param {Object|Array} [errors=null] - Validation errors (optional)
 * @returns {Object} Express response
 *
 * @example
 * errorResponse(res, "User not found", 404);
 * errorResponse(res, "Validation failed", 400, { email: "Invalid format" });
 */
export const errorResponse = (
  res,
  message,
  statusCode = 400,
  errors = null
) => {
  const response = {
    status: "error",
    message,
  };

  // Only include errors field if there are validation errors
  if (errors) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
};

/**
 * Validation error response (shorthand for 400 with errors).
 *
 * @param {Object} res - Express response object
 * @param {Object|Array} errors - Validation errors
 * @param {string} [message="Validation failed"] - Error message
 * @returns {Object} Express response
 *
 * @example
 * validationErrorResponse(res, {
 *   email: "Email is required",
 *   password: "Password must be at least 8 characters"
 * });
 */
export const validationErrorResponse = (
  res,
  errors,
  message = "Validation failed"
) => {
  return errorResponse(res, message, 400, errors);
};

/**
 * Not found error response (shorthand for 404).
 *
 * @param {Object} res - Express response object
 * @param {string} [message="Resource not found"] - Error message
 * @returns {Object} Express response
 *
 * @example
 * notFoundResponse(res, "User not found");
 */
export const notFoundResponse = (res, message = "Resource not found") => {
  return errorResponse(res, message, 404);
};

/**
 * Unauthorized error response (shorthand for 401).
 *
 * @param {Object} res - Express response object
 * @param {string} [message="Unauthorized"] - Error message
 * @returns {Object} Express response
 *
 * @example
 * unauthorizedResponse(res, "Invalid credentials");
 */
export const unauthorizedResponse = (res, message = "Unauthorized") => {
  return errorResponse(res, message, 401);
};

/**
 * Forbidden error response (shorthand for 403).
 *
 * @param {Object} res - Express response object
 * @param {string} [message="Forbidden"] - Error message
 * @returns {Object} Express response
 *
 * @example
 * forbiddenResponse(res, "You don't have permission to access this resource");
 */
export const forbiddenResponse = (res, message = "Forbidden") => {
  return errorResponse(res, message, 403);
};

/**
 * Internal server error response (shorthand for 500).
 *
 * @param {Object} res - Express response object
 * @param {string} [message="Internal server error"] - Error message
 * @returns {Object} Express response
 *
 * @example
 * serverErrorResponse(res, "Database connection failed");
 */
export const serverErrorResponse = (res, message = "Internal server error") => {
  return errorResponse(res, message, 500);
};
