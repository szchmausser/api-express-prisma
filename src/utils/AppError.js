/**
 * Custom Error class to distinguish "Operational Errors" from "Programming Errors".
 *
 * CONCEPT:
 * - Operational Errors (isManualException = true): Expected scenarios (User not found, Validation failed).
 *   We want to show these messages to the client because they are safe and helpful.
 * - Programming Errors (isManualException = undefined/false): Bugs or unexpected failures (DB crash, null pointer).
 *   We want to HIDE these in production (`errorMiddleware` will catch them) to prevent data leaks.
 */
class AppError extends Error {
  /**
   * @param {string} message - Error message to be shown to the client (if manual).
   * @param {number} statusCode - HTTP Status code (default 500).
   */
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith("4") ? "fail" : "error";

    // "isManualException" marks this error as thoroughly understood and handled by the developer.
    // In production, only errors with this flag set to true will display their message to the user.
    this.isManualException = true;

    // Capture the stack trace where this error was instantiated, excluding the constructor call itself.
    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;
