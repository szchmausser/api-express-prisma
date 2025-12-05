/* ============================================
   AUTHENTICATION ROUTES
   ============================================ */

import express from "express";
import { register, login, logout } from "../controllers/authController.js";
import loginLimiter from "../middlewares/loginLimiterMiddleware.js";

const router = express.Router();

// POST /auth/register - Create new user account
router.post("/register", register);

// POST /auth/login - Authenticate user (rate-limited to prevent brute-force)
router.post("/login", loginLimiter, login);

// POST /auth/logout - Clear authentication cookie
router.post("/logout", logout);

export default router;
