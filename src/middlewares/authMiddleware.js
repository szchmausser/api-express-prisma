import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { prisma } from "../config/db.js";
import { unauthorizedResponse } from "../utils/apiResponse.js";

/**
 * Protects routes by verifying the JWT token within the 'token' cookie.
 * If valid, it attaches the user object to `req.user`, including their roles and permissions.
 *
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @param {Function} next - Express next middleware
 */
export const protect = async (req, res, next) => {
  try {
    let token = req.cookies?.token;

    if (!token && req.headers.authorization?.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return unauthorizedResponse(res, "Not authorized. Please login.");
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
      return unauthorizedResponse(res, "User not found.");
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Auth error:", error.message);
    if (error.name === "TokenExpiredError") {
      return unauthorizedResponse(res, "Session expired. Please login again.");
    }
    return unauthorizedResponse(res, "Invalid token.");
  }
};
