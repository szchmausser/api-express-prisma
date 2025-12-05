/* ============================================
   CORS MIDDLEWARE
   ============================================ */

import cors from "cors";

/**
 * Configures CORS (Cross-Origin Resource Sharing) middleware.
 *
 * Enables the frontend to make requests from a different origin
 * and allows sending credentials (cookies) in cross-origin requests.
 *
 * @returns {Function} Express middleware
 */
const configureCors = () => {
  const corsOptions = {
    // Allowed origin (where the frontend is hosted)
    origin: "http://localhost:3000",

    // Enable sending cookies in cross-origin requests (required for HTTP-only cookies)
    credentials: true,

    // Allowed HTTP methods
    methods: ["GET", "POST", "PUT", "DELETE"],

    // Allowed request headers
    allowedHeaders: ["Content-Type", "Authorization"],
  };

  return cors(corsOptions);
};

export default configureCors;
