/**
 * Higher-order function to wrap async route handlers.
 * Catch errors and pass them to the global error handler middleware.
 * Removes the need for try/catch blocks in controllers.
 *
 * @param {Function} fn - Async function (req, res, next)
 * @returns {Function} Express middleware
 */
export const asyncHandler = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};
