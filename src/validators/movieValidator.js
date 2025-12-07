import { z } from "zod";

export const createMovieSchema = z.object({
  title: z.string().min(1, "Title is required"),
  overview: z.string().optional(),
  releaseYear: z
    .union([z.string(), z.number()])
    .transform((val) => parseInt(val, 10))
    .refine((val) => !isNaN(val) && val > 1888, {
      message: "Invalid release year",
    }),
  genres: z
    .union([z.string(), z.array(z.string())])
    .optional()
    .default([]), // Normalize genres
  runtime: z
    .union([z.string(), z.number()])
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : null)),
  posterUrl: z.string().url().optional(),
});

export const updateMovieSchema = z.object({
  title: z.string().min(1, "Title is required").optional(),
  overview: z.string().optional(),
  releaseYear: z
    .union([z.string(), z.number()])
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : undefined)),
  genres: z.union([z.string(), z.array(z.string())]).optional(),
  runtime: z
    .union([z.string(), z.number()])
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : undefined)),
  posterUrl: z.string().url().optional(),
});
