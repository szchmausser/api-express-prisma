// src/middlewares/securityMiddleware.js

import helmet from "helmet";

/**
 * Configura y devuelve el middleware de Helmet con la configuración por defecto.
 */
const configureHelmet = () => {
  return helmet();
};

export default configureHelmet;
