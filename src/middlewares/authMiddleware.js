import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { prisma } from "../lib/db.js";
import AppError from "../utils/AppError.js";

/**
 * Protects routes by verifying the JWT token within the 'token' cookie or Authorization header.
 * If valid, it attaches the user object to `req.user`, including their roles and permissions.
 *
 * STRATEGY:
 * 1. Try to read token from HttpOnly Cookie (Best for Web).
 * 2. Fallback to Bearer Token in Header (Best for Mobile/External Clients).
 *
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @param {Function} next - Express next middleware
 */
export const protect = async (req, res, next) => {
  try {
    let token = req.cookies?.token;

    // Check header if no cookie
    if (!token && req.headers.authorization?.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      // 401 Unauthorized: Client did not provide valid credentials.
      return next(new AppError("Not authorized. Please login.", 401));
    }

    const decoded = jwt.verify(token, env.JWT_SECRET);

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        roles: {
          include: {
            permissions: true,
          },
        },
        permissions: true, // direct permissions
      },
    });

    if (!user) {
      return next(new AppError("User not found.", 401));
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Auth error:", error.message);
    if (error.name === "TokenExpiredError") {
      return next(new AppError("Session expired. Please login again.", 401));
    }
    return next(new AppError("Invalid token.", 401));
  }
};
