import { prisma } from "../lib/db.js";
import { successResponse } from "../utils/apiResponse.js";
import {
  getPaginationParams,
  getPaginationResult,
} from "../utils/pagination.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";

/**
 * Retrieve all movies.
 *
 * @route GET /movies
 * @returns {Object} 200 - List of movies
 * @returns {Object} 500 - Server error
 */
const getAllMovies = asyncHandler(async (req, res, next) => {
  const { skip, take, page, limit } = getPaginationParams(req);

  const [movies, total] = await Promise.all([
    prisma.movie.findMany({
      skip,
      take,
      include: {
        user: {
          select: { id: true, name: true },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.movie.count(),
  ]);

  return successResponse(
    res,
    getPaginationResult(movies, total, page, limit),
    "Movies retrieved successfully"
  );
});

/**
 * Retrieve a specific movie by ID.
 *
 * @route GET /movies/:id
 * @param {string} req.params.id - Movie ID
 * @returns {Object} 200 - Movie details
 * @returns {Object} 404 - Movie not found
 * @returns {Object} 500 - Server error
 */
const getMovieById = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const movie = await prisma.movie.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true } },
    },
  });

  if (!movie) {
    throw new AppError("Movie not found", 404);
  }

  return successResponse(res, movie, "Movie retrieved successfully");
});

/**
 * Create a new movie.
 *
 * @route POST /movies
 * @param {Object} req.body - Movie data
 * @returns {Object} 201 - Created movie
 * @returns {Object} 400 - Validation error
 * @returns {Object} 500 - Server error
 */
const createMovie = asyncHandler(async (req, res, next) => {
  // req.body is already validated and typed by the middleware
  const { title, overview, releaseYear, genres, runtime, posterUrl } = req.body;
  const userId = req.user.id;

  const newMovie = await prisma.movie.create({
    data: {
      title,
      overview,
      releaseYear,
      genres,
      runtime,
      posterUrl,
      userId,
    },
  });

  return successResponse(res, newMovie, "Movie created successfully", 201);
});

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
const updateMovie = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  // req.body is already validated and typed by the middleware
  const updateData = req.body;
  const userId = req.user.id;

  const movie = await prisma.movie.findUnique({ where: { id } });

  if (!movie) {
    throw new AppError("Movie not found", 404);
  }

  if (movie.userId !== userId) {
    throw new AppError("You are not authorized to update this movie", 403);
  }

  const updatedMovie = await prisma.movie.update({
    where: { id },
    data: updateData,
  });

  return successResponse(res, updatedMovie, "Movie updated successfully");
});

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
const deleteMovie = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;

  const movie = await prisma.movie.findUnique({ where: { id } });
  if (!movie) {
    throw new AppError("Movie not found", 404);
  }

  if (movie.userId !== userId) {
    throw new AppError("You are not authorized to delete this movie", 403);
  }

  await prisma.movie.delete({ where: { id } });

  return successResponse(res, null, "Movie deleted successfully");
});

export { getAllMovies, getMovieById, createMovie, updateMovie, deleteMovie };
