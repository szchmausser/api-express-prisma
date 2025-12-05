// src/middlewares/errorMiddleware.js

const errorHandler = (err, req, res, next) => {
  // Por defecto, usamos 500 (Internal Server Error)
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  res.status(statusCode);

  // Enviamos una respuesta JSON clara
  res.json({
    message: err.message,
    // En entornos de desarrollo, incluimos el stack trace para debug
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
};

// Middleware para manejar rutas 404 (Not Found)
const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error); // Pasa el error al errorHandler
};

export { errorHandler, notFound };
