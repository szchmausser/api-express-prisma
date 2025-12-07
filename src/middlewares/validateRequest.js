import AppError from "../utils/AppError.js";

/**
 * Middleware factory to validate request data against a Zod schema.
 * Replaces manual validation in controllers.
 *
 * @param {Object} schema - Zod schema to validate against
 * @param {string} source - 'body' | 'query' | 'params' (default: 'body')
 */
export const validateRequest = (schema, source = "body") => {
  return (req, res, next) => {
    try {
      const parsedData = schema.parse(req[source]);
      // Replace req[source] with parsed/typed data (e.g. string -> number coercion)
      req[source] = parsedData;
      next();
    } catch (error) {
      if (error.name === "ZodError") {
        const issues = error.errors || error.issues; // Fallback just in case
        if (!issues) {
          return next(error); // Should not happen for ZodError
        }

        // Format Zod errors into a readable object
        // Laravel style: { field: ["Error 1", "Error 2"] }
        const formattedErrors = issues.reduce((acc, curr) => {
          const key = curr.path.join(".");
          // If key doesn't exist, init array
          if (!acc[key]) {
            acc[key] = [];
          }
          acc[key].push(curr.message);
          return acc;
        }, {});

        // Pass simple string message but attach errors object
        const appError = new AppError("Validation failed", 400);
        appError.errors = formattedErrors;
        return next(appError);
      }
      next(error);
    }
  };
};
