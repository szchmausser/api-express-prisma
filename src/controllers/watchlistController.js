import { prisma } from "../config/db.js";
import {
  successResponse,
  serverErrorResponse,
  errorResponse,
  notFoundResponse,
  validationErrorResponse,
} from "../utils/apiResponse.js";

const addMovieToWatchlist = async (req, res) => {
  try {
    const { movieId, status, rating, notes } = req.body;
    const userId = req.user.id;

    if (!movieId)
      return validationErrorResponse(res, { movieId: "Movie ID is required" });

    const movieExists = await prisma.movie.findUnique({
      where: { id: movieId },
    });
    if (!movieExists) return notFoundResponse(res, "Movie not found");

    const existingItem = await prisma.watchlistItem.findUnique({
      where: { userId_movieId: { userId, movieId } },
    });
    if (existingItem)
      return errorResponse(res, "Movie already in watchlist", 409);

    const validStatuses = ["PLANNED", "WATCHING", "COMPLETED", "DROPPED"];
    if (status && !validStatuses.includes(status)) {
      return validationErrorResponse(res, {
        status: `Must be: ${validStatuses.join(", ")}`,
      });
    }

    if (rating !== undefined && rating !== null) {
      const ratingNum = parseInt(rating);
      if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 10) {
        return validationErrorResponse(res, { rating: "Must be 1-10" });
      }
    }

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
  } catch (error) {
    console.error("Error:", error);
    return serverErrorResponse(res);
  }
};

const getWatchlist = async (req, res) => {
  try {
    const data = await prisma.watchlistItem.findMany({
      where: { userId: req.user.id },
      include: { movie: true },
      orderBy: { createdAt: "desc" },
    });

    return successResponse(res, data, `Found ${data.length} items`);
  } catch (error) {
    console.error("Error:", error);
    return serverErrorResponse(res);
  }
};

const updateWatchlistItem = async (req, res) => {
  try {
    const { movieId, status, rating, notes } = req.body;
    const userId = req.user.id;

    if (!movieId)
      return validationErrorResponse(res, { movieId: "Movie ID required" });

    const existingItem = await prisma.watchlistItem.findUnique({
      where: { userId_movieId: { userId, movieId } },
    });
    if (!existingItem) return notFoundResponse(res, "Not in watchlist");

    const updateData = {};

    if (status !== undefined) {
      const validStatuses = ["PLANNED", "WATCHING", "COMPLETED", "DROPPED"];
      if (!validStatuses.includes(status)) {
        return validationErrorResponse(res, {
          status: `Must be: ${validStatuses.join(", ")}`,
        });
      }
      updateData.status = status;
    }

    if (rating !== undefined) {
      if (rating === null) {
        updateData.rating = null;
      } else {
        const ratingNum = parseInt(rating);
        if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 10) {
          return validationErrorResponse(res, { rating: "Must be 1-10" });
        }
        updateData.rating = ratingNum;
      }
    }

    if (notes !== undefined) updateData.notes = notes || null;

    if (Object.keys(updateData).length === 0) {
      return validationErrorResponse(res, {
        message: "Provide at least one field",
      });
    }

    const data = await prisma.watchlistItem.update({
      where: { userId_movieId: { userId, movieId } },
      data: updateData,
      include: { movie: true },
    });

    return successResponse(res, data, "Updated");
  } catch (error) {
    console.error("Error:", error);
    return serverErrorResponse(res);
  }
};

const removeMovieFromWatchlist = async (req, res) => {
  try {
    const { movieId } = req.body;
    const userId = req.user.id;

    if (!movieId)
      return validationErrorResponse(res, { movieId: "Movie ID required" });

    const existingItem = await prisma.watchlistItem.findUnique({
      where: { userId_movieId: { userId, movieId } },
    });
    if (!existingItem) return notFoundResponse(res, "Not in watchlist");

    const data = await prisma.watchlistItem.delete({
      where: { userId_movieId: { userId, movieId } },
    });

    return successResponse(res, data, "Removed");
  } catch (error) {
    console.error("Error:", error);
    return serverErrorResponse(res);
  }
};

export {
  addMovieToWatchlist,
  getWatchlist,
  updateWatchlistItem,
  removeMovieFromWatchlist,
};
