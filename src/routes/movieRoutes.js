/* ============================================
   MOVIE ROUTES
   ============================================ */

import express from "express";
import {
  getAllMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
} from "../controllers/movieController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { requirePermission } from "../middlewares/rbacMiddleware.js";
import { validateRequest } from "../middlewares/validateRequest.js";
import {
  createMovieSchema,
  updateMovieSchema,
} from "../validators/movieValidator.js";

const router = express.Router();

// Public Routes
router.get("/", getAllMovies);
router.get("/:id", getMovieById);

// Protected Routes
router.post(
  "/",
  protect,
  requirePermission("create_movies"),
  validateRequest(createMovieSchema),
  createMovie
);
router.put(
  "/:id",
  protect,
  requirePermission("edit_movies"),
  validateRequest(updateMovieSchema),
  updateMovie
);
router.delete("/:id", protect, requirePermission("delete_movies"), deleteMovie);

export default router;
