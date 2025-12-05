// src/middlewares/loginLimiterMiddleware.js

// 👈 Importamos ambas funciones desde express-rate-limit
import rateLimit from "express-rate-limit";

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos de ventana
  max: 5, // Permitir solo 5 intentos por IP (para pruebas)
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 429,
    message:
      "Demasiados intentos de inicio de sesión desde esta IP, por favor intente de nuevo después de 15 minutos.",
  },

  // Debugging: Custom key generator to log the IP
  // keyGenerator: (req) => {
  //   console.log("Rate Limit Check - IP:", req.ip);
  //   return req.ip;
  // },
});

export default loginLimiter;
