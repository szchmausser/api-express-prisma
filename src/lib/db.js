/* ============================================
   DATABASE INFRASTRUCTURE
   ============================================ */

import { PrismaClient } from "../generated/prisma/client.ts";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { env } from "../config/env.js";

// SQLite adapter for Prisma (better performance with better-sqlite3 driver)
const adapter = new PrismaBetterSqlite3({
  url: env.DATABASE_URL,
});

/**
 * Establishes connection to the database via Prisma.
 * Exits the process if connection fails.
 */
const connectDB = async () => {
  try {
    await prisma.$connect();
    console.log("DB Connected via Prisma");
  } catch (error) {
    console.error(`Database connection error: ${error.message}`);
    process.exit(1);
  }
};

/**
 * Gracefully disconnects from the database.
 * Used during server shutdown to clean up resources.
 */
const disconnectDB = async () => {
  await prisma.$disconnect();
};

// Export Prisma client instance (used throughout the app)
export const prisma = new PrismaClient({ adapter });

// Export connection utilities
export { connectDB, disconnectDB };
