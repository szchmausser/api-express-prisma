import express from "express";
import {
  addMovieToWatchlist,
  getWatchlist,
  updateWatchlistItem,
  removeMovieFromWatchlist,
} from "../controllers/watchlistController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { validateRequest } from "../middlewares/validateRequest.js";
import {
  addToWatchlistSchema,
  updateWatchlistSchema,
  removeFromWatchlistSchema,
} from "../validators/watchlistValidator.js";

const router = express.Router();

router.post(
  "/",
  protect,
  validateRequest(addToWatchlistSchema),
  addMovieToWatchlist
);
router.get("/", protect, getWatchlist);
router.put(
  "/",
  protect,
  validateRequest(updateWatchlistSchema),
  updateWatchlistItem
);
router.delete(
  "/",
  protect,
  validateRequest(removeFromWatchlistSchema),
  removeMovieFromWatchlist
);

export default router;
