/* =========================================
   1. IMPORTACIONES & CONFIGURACIÓN PREVIA
   ========================================= */
// Librerías externas
import express from "express";
import "dotenv/config";

// Configuración de Base de Datos
import { connectDB, disconnectDB } from "./config/db.js";

// Middlewares de Seguridad y Configuración
import configureHelmet from "./middlewares/securityMiddleware.js";
import configureCors from "./middlewares/corsMiddleware.js";
import { errorHandler, notFound } from "./middlewares/errorMiddleware.js";

// Rutas de la API (Asegúrate de que estas existan)
import movieRoutes from "./routes/movieRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import initializeProcessHandlers from "./config/processHandlers.js";

/* =========================================
   2. INICIALIZACIÓN DE LA APP & DB
   ========================================= */
const app = express();
const PORT = process.env.PORT || 5001;

// Iniciamos la conexión a la base de datos
connectDB();

/* =========================================
   3. AJUSTES DEL MOTOR EXPRESS (SETTINGS)
   ========================================= */
/**
 * Configuración: Trust Proxy
 * Permite a Express detectar la IP real del cliente detrás de proxies.
 */
app.set("trust proxy", 1);

/* =========================================
   4. MIDDLEWARES GLOBALES (PIPELINE)
   ========================================= */
// 4.1. Seguridad (Prioridad Alta)
app.use(configureHelmet());
app.use(configureCors());

// 4.2. Procesamiento de Datos
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* =========================================
   5. DEFINICIÓN DE RUTAS (ENDPOINTS)
   ========================================= */
app.use("/movies", movieRoutes);
app.use("/auth", authRoutes);

// ===============================================
// 6. MANEJO DE ERRORES EN EL CICLO DE PETICIÓN
// ⚠️ ESTOS DEBEN IR DESPUÉS DE TODAS LAS RUTAS ⚠️
// ===============================================

// 6.1. Manejador de Rutas No Encontradas (404)
app.use(notFound);

// 6.2. Manejador de Errores Global (Captura errores lanzados por rutas o middlewares)
app.use(errorHandler);

/* =========================================
   7. ARRANQUE DEL SERVIDOR
   ========================================= */
/**
 * Servidor HTTP
 * Guardamos la instancia para el cierre seguro (Graceful Shutdown).
 */

const server = app.listen(PORT, () =>
  console.log(`Server running on port ${PORT}`)
);

/* =========================================
   8. GESTIÓN DE PROCESOS (LIFECYCLE)
   ========================================= */
/**
 * Manejo de promesas rechazadas no controladas. Inicializamos los manejadores de cierre seguro.
 * Les pasamos las referencias a 'server' y 'disconnectDB'.
 */
initializeProcessHandlers(server, disconnectDB);
