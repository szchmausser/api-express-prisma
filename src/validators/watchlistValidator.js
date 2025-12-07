import { z } from "zod";

const statusEnum = ["PLANNED", "WATCHING", "COMPLETED", "DROPPED"];

export const addToWatchlistSchema = z.object({
  movieId: z.string().min(1, "Movie ID is required"),
  status: z.enum(statusEnum).optional(),
  rating: z.number().min(1).max(10).optional(),
  notes: z.string().optional(),
});

export const updateWatchlistSchema = z.object({
  movieId: z.string().min(1, "Movie ID is required"), // Needed to identify the item
  status: z.enum(statusEnum).optional(),
  rating: z.number().min(1).max(10).nullable().optional(), // rating can be nullified
  notes: z.string().nullable().optional(),
});

export const removeFromWatchlistSchema = z.object({
  movieId: z.string().min(1, "Movie ID is required"),
});
