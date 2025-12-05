import express from "express";
import configureHelmet from "./middlewares/securityMiddleware.js";
import { config } from "dotenv";
import "dotenv/config";
import { connectDB, disconnectDB } from "./config/db.js";
import movieRoutes from "./routes/movieRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import configureCors from "./middlewares/corsMiddleware.js";

config();
connectDB();

const app = express();
const PORT = process.env.PORT || 5001;

// 🚀 MIDDLEWARES DE SEGURIDAD
app.use(configureHelmet());
app.use(configureCors());

//Body parsing middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Problemas críticos que impedían que tu rate limiting funcionara (1):
// Trust proxy - Required if behind a proxy (nginx, load balancer, etc.). This ensures that rate limiting works correctly by detecting real client IPs
// Cuando estás en desarrollo local (especialmente con localhost o detrás de un proxy), Express necesita confiar en el proxy para detectar la IP real del cliente. Sin esto, todas las peticiones parecen venir de la misma IP (127.0.0.1), y el rate limiter cuenta todas las peticiones como si fueran de un mismo usuario.
app.set("trust proxy", 1);

//Routes
app.use("/movies", movieRoutes);
app.use("/auth", authRoutes);

// Problemas críticos que impedían que tu rate limiting funcionara (2):
// tenías app.listen() pero no estabas guardando la referencia en una variable llamada server. Esto es necesario para los handlers de shutdown y para que el rate limiting funcione correctamente.
const server = app.listen(PORT, () =>
  console.log(`Server running on port ${PORT}`)
);

// Handle unhandled promise rejections (e.g., database connection errors)
process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err);
  server.close(async () => {
    await disconnectDB();
    process.exit(1);
  });
});

// Handle uncaught exceptions
process.on("uncaughtException", async (err) => {
  console.error("Uncaught Exception:", err);
  await disconnectDB();
  process.exit(1);
});

// Graceful shutdown
process.on("SIGTERM", async () => {
  console.log("SIGTERM received, shutting down gracefully");
  server.close(async () => {
    await disconnectDB();
    process.exit(0);
  });
});
