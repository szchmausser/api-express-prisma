import { prisma } from "../lib/db.js";
import { successResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";

const addMovieToWatchlist = asyncHandler(async (req, res, next) => {
  const { movieId, status, rating, notes } = req.body;
  const userId = req.user.id;

  const movieExists = await prisma.movie.findUnique({
    where: { id: movieId },
  });
  if (!movieExists) {
    throw new AppError("Movie not found", 404);
  }

  const existingItem = await prisma.watchlistItem.findUnique({
    where: { userId_movieId: { userId, movieId } },
  });
  if (existingItem) {
    throw new AppError("Movie already in watchlist", 409);
  }

  // Status validation handled by middleware

  // Rating validation handled by middleware

  const data = await prisma.watchlistItem.create({
    data: {
      movieId,
      userId,
      status: status || "PLANNED",
      rating: rating ? parseInt(rating) : null,
      notes: notes || null,
    },
    include: { movie: true },
  });

  return successResponse(res, data, "Movie added", 201);
});

const getWatchlist = asyncHandler(async (req, res, next) => {
  const data = await prisma.watchlistItem.findMany({
    where: { userId: req.user.id },
    include: { movie: true },
    orderBy: { createdAt: "desc" },
  });

  return successResponse(res, data, `Found ${data.length} items`);
});

const updateWatchlistItem = asyncHandler(async (req, res, next) => {
  const { movieId, status, rating, notes } = req.body;
  const userId = req.user.id;

  if (!movieId) {
    throw new AppError("Movie ID required", 400);
  }

  const existingItem = await prisma.watchlistItem.findUnique({
    where: { userId_movieId: { userId, movieId } },
  });
  if (!existingItem) {
    throw new AppError("Not in watchlist", 404);
  }

  const updateData = {};

  // Status validation handled by middleware

  // Rating validation handled by middleware
  if (rating !== undefined) {
    updateData.rating = rating; // Validated by middleware as number or null
  }

  if (notes !== undefined) updateData.notes = notes || null;

  if (Object.keys(updateData).length === 0) {
    throw new AppError("Provide at least one field", 400);
  }

  const data = await prisma.watchlistItem.update({
    where: { userId_movieId: { userId, movieId } },
    data: updateData,
    include: { movie: true },
  });

  return successResponse(res, data, "Updated");
});

const removeMovieFromWatchlist = asyncHandler(async (req, res, next) => {
  const { movieId } = req.body; // Usually DELETE uses params but code uses body. Keeping consistent.
  const userId = req.user.id;

  if (!movieId) {
    throw new AppError("Movie ID required", 400);
  }

  const existingItem = await prisma.watchlistItem.findUnique({
    where: { userId_movieId: { userId, movieId } },
  });
  if (!existingItem) {
    throw new AppError("Not in watchlist", 404);
  }

  const data = await prisma.watchlistItem.delete({
    where: { userId_movieId: { userId, movieId } },
  });

  return successResponse(res, data, "Removed");
});

export {
  addMovieToWatchlist,
  getWatchlist,
  updateWatchlistItem,
  removeMovieFromWatchlist,
};
