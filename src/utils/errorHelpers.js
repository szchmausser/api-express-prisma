/**
 * Formats and sends the error response in development environment.
 * GOAL: Debugging Speed.
 * - We include the 'stack' trace to know exactly where the code failed.
 * - We prioritize visibility of all error properties.
 *
 * @param {Error} err - The error object
 * @param {Object} res - Express response object
 */
export const sendErrorDev = (err, res) => {
  res.status(err.statusCode).json({
    status: err.status,
    message: err.message,
    errors: err.errors, // Validation errors if any
    stack: err.stack,
  });
};

/**
 * Formats and sends the error response in production environment.
 * GOAL: User Experience & Security.
 * - We NEVER leak stack traces or internal system paths.
 * - We only show the message if it's a "Manual Exception" (isManualException === true).
 *   This means the developer explicitly said "This error message is for the user".
 * - If it's a bug (isManualException === false/undefined), we give a generic 500 message.
 *
 * @param {Error} err - The error object
 * @param {Object} res - Express response object
 */
export const sendErrorProd = (err, res) => {
  // Operational, trusted error: send message to client
  if (err.isManualException) {
    res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
      errors: err.errors,
    });
  } else {
    // Programming or other unknown error: don't leak details
    console.error("ERROR 💥:", err);
    res.status(500).json({
      status: "error",
      message: "Something went wrong! Please try again later.",
    });
  }
};
