/* ============================================
   AUTHENTICATION ROUTES
   ============================================ */

import express from "express";
import { register, login, logout } from "../controllers/authController.js";
import loginLimiter from "../middlewares/limiterMiddleware.js";
import { validateRequest } from "../middlewares/validateRequest.js";
import { registerSchema, loginSchema } from "../validators/authValidator.js";

const router = express.Router();

// POST /auth/register - Create new user account
router.post("/register", validateRequest(registerSchema), register);

// POST /auth/login - Authenticate user (rate-limited to prevent brute-force)
router.post("/login", loginLimiter, validateRequest(loginSchema), login);

// POST /auth/logout - Clear authentication cookie
router.post("/logout", logout);

export default router;
