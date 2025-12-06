import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { prisma } from "../config/db.js";
import { unauthorizedResponse } from "../utils/apiResponse.js";

export const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return unauthorizedResponse(res, "Not authorized. Please login.");
    }

    const decoded = jwt.verify(token, env.JWT_SECRET);

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true, name: true, email: true, createdAt: true },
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
