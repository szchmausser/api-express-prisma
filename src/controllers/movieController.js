import { prisma } from "../config/db.js";
import {
  successResponse,
  errorResponse,
  notFoundResponse,
  validationErrorResponse,
  serverErrorResponse,
} from "../utils/apiResponse.js";

// @route GET /movies
const getAllMovies = async (req, res) => {
  try {
    const movies = await prisma.movie.findMany({
      include: {
        user: {
          select: { id: true, name: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return successResponse(res, movies, "Movies retrieved successfully");
  } catch (error) {
    console.error("Error fetching movies:", error);
    return serverErrorResponse(res);
  }
};

// @route GET /movies/:id
const getMovieById = async (req, res) => {
  try {
    const { id } = req.params;
    const movie = await prisma.movie.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true } },
      },
    });

    if (!movie) return notFoundResponse(res, "Movie not found");

    return successResponse(res, movie, "Movie retrieved successfully");
  } catch (error) {
    console.error("Error fetching movie:", error);
    return serverErrorResponse(res);
  }
};

// @route POST /movies
const createMovie = async (req, res) => {
  try {
    const { title, overview, releaseYear, genres, runtime, posterUrl } =
      req.body;
    const userId = req.user.id; // Assumes authMiddleware populates req.user

    if (!title || !releaseYear || !userId) {
      return validationErrorResponse(
        res,
        {
          title: !title ? "Required" : undefined,
          releaseYear: !releaseYear ? "Required" : undefined,
        },
        "Missing required fields"
      );
    }

    // Basic type conversion/validation if needed
    // releaseYear and runtime should be ints
    const yearInt = parseInt(releaseYear);
    const runtimeInt = runtime ? parseInt(runtime) : null;

    if (isNaN(yearInt))
      return validationErrorResponse(res, { releaseYear: "Must be a number" });
    if (runtime && isNaN(runtimeInt))
      return validationErrorResponse(res, { runtime: "Must be a number" });

    const newMovie = await prisma.movie.create({
      data: {
        title,
        overview,
        releaseYear: yearInt,
        genres: genres || [], // Ensure it's passed as JSON compatible (array/object)
        runtime: runtimeInt,
        posterUrl,
        userId,
      },
    });

    return successResponse(res, newMovie, "Movie created successfully", 201);
  } catch (error) {
    console.error("Error creating movie:", error);
    return serverErrorResponse(res);
  }
};

// @route PUT /movies/:id
const updateMovie = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, overview, releaseYear, genres, runtime, posterUrl } =
      req.body;
    const userId = req.user.id; // Ensure ownership?

    const movie = await prisma.movie.findUnique({ where: { id } });
    if (!movie) return notFoundResponse(res, "Movie not found");

    // Optional: Check ownership.
    // If requirement is just CRUD, maybe admin can edit all?
    // Or only owner? Let's restrict to owner for now for safety.
    if (movie.userId !== userId) {
      return errorResponse(
        res,
        "You are not authorized to update this movie",
        403
      );
    }

    const updateData = {};
    if (title) updateData.title = title;
    if (overview !== undefined) updateData.overview = overview;
    if (releaseYear) updateData.releaseYear = parseInt(releaseYear);
    if (genres) updateData.genres = genres;
    if (runtime) updateData.runtime = parseInt(runtime);
    if (posterUrl !== undefined) updateData.posterUrl = posterUrl;

    const updatedMovie = await prisma.movie.update({
      where: { id },
      data: updateData,
    });

    return successResponse(res, updatedMovie, "Movie updated successfully");
  } catch (error) {
    console.error("Error updating movie:", error);
    return serverErrorResponse(res);
  }
};

// @route DELETE /movies/:id
const deleteMovie = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const movie = await prisma.movie.findUnique({ where: { id } });
    if (!movie) return notFoundResponse(res, "Movie not found");

    if (movie.userId !== userId) {
      return errorResponse(
        res,
        "You are not authorized to delete this movie",
        403
      );
    }

    await prisma.movie.delete({ where: { id } });

    return successResponse(res, null, "Movie deleted successfully");
  } catch (error) {
    console.error("Error deleting movie:", error);
    return serverErrorResponse(res);
  }
};

export { getAllMovies, getMovieById, createMovie, updateMovie, deleteMovie };
