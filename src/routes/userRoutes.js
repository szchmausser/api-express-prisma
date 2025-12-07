/* ============================================
   USER ROUTES
   ============================================ */

import express from "express";
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} from "../controllers/userController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { validateRequest } from "../middlewares/validateRequest.js";
import {
  createUserSchema,
  updateUserSchema,
} from "../validators/userValidator.js";

const router = express.Router();

// Public routes (or protected depending on requirements, here keeping public for easier testing/admin access, or could be protected)
// Decisions: createUser is public (like register). update/delete usually protected.
// For now, I will protect Read/Update/Delete to ensure only auth users can access user data,
// EXCEPT createUser which acts like an admin signup or similar if not using auth/register.
// However, since we already have /auth/register, this /users POST might be for admin use or redundant.
// I will just protect everything for now except maybe creation if it serves a specific purpose, but standard CRUD usually implies admin or self-management.
// Let's protect everything for safety, assuming this is an admin-like interface or restricted.

// Actually, let's keep it simple.
// GET /users -> Protected
// GET /users/:id -> Protected
// POST /users -> Public (Alternative User Creation) or Protected? The prompt didn't specify. I'll make it Public for ease but it's basically Register.
// PUT /users/:id -> Protected
// DELETE /users/:id -> Protected

router.get("/", protect, getAllUsers);
router.get("/:id", protect, getUserById);
router.post("/", validateRequest(createUserSchema), createUser); // Allow public creation for now
router.put("/:id", protect, validateRequest(updateUserSchema), updateUser);
router.delete("/:id", protect, deleteUser);

export default router;
