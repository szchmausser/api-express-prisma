/* ============================================
   SECURITY MIDDLEWARE (Helmet)
   ============================================ */

import helmet from "helmet";

/**
 * Configures Helmet middleware with default security settings.
 *
 * Helmet automatically sets various HTTP headers to protect against:
 * - Cross-Site Scripting (XSS)
 * - Clickjacking
 * - MIME type sniffing
 * - And other common web vulnerabilities
 *
 * @returns {Function} Express middleware
 */
const configureHelmet = () => {
  return helmet();
};

export default configureHelmet;
