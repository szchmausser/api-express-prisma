import express from "express";
import {
  addMovieToWatchlist,
  getWatchlist,
  updateWatchlistItem,
  removeMovieFromWatchlist,
} from "../controllers/watchlistController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/", protect, addMovieToWatchlist);
router.get("/", protect, getWatchlist);
router.put("/", protect, updateWatchlistItem);
router.delete("/", protect, removeMovieFromWatchlist);

export default router;
