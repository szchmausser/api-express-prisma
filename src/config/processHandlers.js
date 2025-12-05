// src/config/processHandlers.js

/**
 * Registra los manejadores de eventos para errores de proceso y cierre elegante.
 * @param {object} server - La instancia del servidor HTTP (resultado de app.listen()).
 * @param {function} disconnectDB - Función para cerrar la conexión a la base de datos.
 */
const initializeProcessHandlers = (server, disconnectDB) => {
  // Manejo de promesas rechazadas no controladas
  process.on("unhandledRejection", (err) => {
    console.error("❌ Unhandled Rejection:", err);
    server.close(async () => {
      await disconnectDB();
      // Salida con código de error (1)
      process.exit(1);
    });
  });

  // Manejo de excepciones síncronas críticas
  process.on("uncaughtException", async (err) => {
    console.error("❌ Uncaught Exception:", err);
    // Para uncaughtException, es más seguro desconectar y salir inmediatamente
    await disconnectDB();
    process.exit(1);
  });

  // Cierre elegante (Graceful Shutdown) ante señal de terminación (SIGTERM)
  process.on("SIGTERM", async () => {
    console.log("🛑 SIGTERM received. Shutting down gracefully...");
    // Cerramos el servidor para dejar de aceptar nuevas peticiones
    server.close(async () => {
      await disconnectDB();
      console.log("👋 Process terminated.");
      // Salida exitosa (0)
      process.exit(0);
    });
  });
};

export default initializeProcessHandlers;
