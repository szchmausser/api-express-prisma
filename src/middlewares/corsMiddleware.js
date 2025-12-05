// src/middlewares/corsMiddleware.js

import cors from "cors";

/**
 * Configura y devuelve el middleware de CORS.
 * Es crucial para permitir que el frontend envíe cookies (credenciales)
 * cuando está en un origen diferente.
 */
const configureCors = () => {
  const corsOptions = {
    // 🚨 Configuración de Origen (Origin):
    // Define el único dominio/puerto permitido para hacer peticiones.
    origin: "http://localhost:3000",

    // 🔑 Credenciales:
    // 'true' es NECESARIO para que el navegador incluya tu cookie HTTP-only
    // en las peticiones cross-origin a tu API.
    credentials: true,

    // Opcional: Define los métodos HTTP permitidos (GET, POST, etc.)
    methods: ["GET", "POST", "PUT", "DELETE"],

    // Opcional: Define los encabezados permitidos
    allowedHeaders: ["Content-Type", "Authorization"],
  };

  return cors(corsOptions);
};

export default configureCors;
