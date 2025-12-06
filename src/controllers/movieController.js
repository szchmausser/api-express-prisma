import { prisma } from "../config/db.js";
import {
  successResponse,
  errorResponse,
  notFoundResponse,
  validationErrorResponse,
  serverErrorResponse,
} from "../utils/apiResponse.js";

/**
 * Retrieve all movies.
 *
 * @route GET /movies
 * @returns {Object} 200 - List of movies
 * @returns {Object} 500 - Server error
 */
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

/**
 * Retrieve a specific movie by ID.
 *
 * @route GET /movies/:id
 * @param {string} req.params.id - Movie ID
 * @returns {Object} 200 - Movie details
 * @returns {Object} 404 - Movie not found
 * @returns {Object} 500 - Server error
 */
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

/**
 * Create a new movie.
 *
 * @route POST /movies
 * @param {Object} req.body - Movie data
 * @param {string} req.body.title - Movie title
 * @param {string} req.body.overview - Movie overview
 * @param {number} req.body.releaseYear - Release year
 * @param {Array} req.body.genres - List of genres
 * @param {number} req.body.runtime - Runtime in minutes
 * @param {string} req.body.posterUrl - URL of the poster image
 * @returns {Object} 201 - Created movie
 * @returns {Object} 400 - Validation error
 * @returns {Object} 500 - Server error
 */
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

/**
 * Update an existing movie.
 *
 * @route PUT /movies/:id
 * @param {string} req.params.id - Movie ID
 * @param {Object} req.body - Fields to update
 * @returns {Object} 200 - Updated movie
 * @returns {Object} 404 - Movie not found
 * @returns {Object} 403 - Unauthorized (not owner)
 * @returns {Object} 500 - Server error
 */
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

/**
 * Delete a movie by ID.
 *
 * @route DELETE /movies/:id
 * @param {string} req.params.id - Movie ID
 * @returns {Object} 200 - Success message
 * @returns {Object} 404 - Movie not found
 * @returns {Object} 403 - Unauthorized (not owner)
 * @returns {Object} 500 - Server error
 */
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
