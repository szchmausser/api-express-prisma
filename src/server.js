/* ============================================
   IMPORTS
   ============================================ */

// Core
import express from "express";
import "dotenv/config"; // Must be imported FIRST to load .env variables
import { env } from "./config/env.js"; // Then validate them
import cookieParser from "cookie-parser";

// Database
import { connectDB, disconnectDB } from "./config/db.js";

// Middlewares
import configureHelmet from "./middlewares/securityMiddleware.js";
import configureCors from "./middlewares/corsMiddleware.js";
import { errorHandler, notFound } from "./middlewares/errorMiddleware.js";

// Routes
import movieRoutes from "./routes/movieRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import watchlistRoutes from "./routes/watchlistRoutes.js";
import userRoutes from "./routes/userRoutes.js";

// Configuration
import initializeProcessHandlers from "./config/processHandlers.js";

/* ============================================
   APP INITIALIZATION
   ============================================ */

const app = express();
const PORT = env.PORT;

connectDB();

// Enable trust proxy for accurate IP detection (required for rate limiting)
app.set("trust proxy", 1);

/* ============================================
   MIDDLEWARE PIPELINE (Order matters: Security → Parsing → Routes → Error Handling)
   ============================================ */

// Security headers
app.use(configureHelmet());
app.use(configureCors());

// Request body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// API Routes
app.use("/movies", movieRoutes);
app.use("/auth", authRoutes);
app.use("/watchlist", watchlistRoutes);
app.use("/users", userRoutes);

// Error handlers (must be registered AFTER all routes)
app.use(notFound); // 404 handler
app.use(errorHandler); // Global error handler

/* ============================================
   SERVER START & LIFECYCLE
   ============================================ */

const server = app.listen(PORT, () =>
  console.log(`Server running on port ${PORT}`)
);

// Register process event handlers for graceful shutdown
initializeProcessHandlers(server, disconnectDB);
