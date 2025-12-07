/* ============================================
   AUTHENTICATION CONTROLLER
   ============================================ */

import { prisma } from "../lib/db.js";
import bcrypt from "bcrypt";
import generateToken from "../utils/generateToken.js";
import { successResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";

/**
 * Register a new user account.
 *
 * @route POST /auth/register
 * @param {Object} req.body - Request body
 * @param {string} req.body.name - User's name
 * @param {string} req.body.email - User's email
 * @param {string} req.body.password - User's password (will be hashed)
 * @returns {Object} 201 - User created successfully
 * @returns {Object} 400 - Validation error or user already exists
 * @returns {Object} 500 - Server error
 */
const register = asyncHandler(async (req, res, next) => {
  const { name, email, password } = req.body;

  // Validate required fields - Handled by middleware

  // Check if user already exists
  const userExists = await prisma.user.findUnique({
    where: { email },
  });

  if (userExists) {
    throw new AppError("A user with this email already exists", 400);
  }

  // Hash password before storing
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  // Create new user
  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
    },
  });

  return successResponse(
    res,
    { user: { id: user.id, name: user.name, email: user.email } },
    "User registered successfully",
    201
  );
});

/**
 * Authenticate user and generate JWT token.
 *
 * @route POST /auth/login
 * @param {Object} req.body - Request body
 * @param {string} req.body.email - User's email
 * @param {string} req.body.password - User's password
 * @returns {Object} 200 - Login successful with JWT token
 * @returns {Object} 400 - Validation error
 * @returns {Object} 401 - Invalid credentials
 * @returns {Object} 404 - User not found
 * @returns {Object} 500 - Server error
 */
const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  // Validate required fields - Handled by middleware

  // Find user by email
  const userExists = await prisma.user.findUnique({
    where: { email },
    include: {
      roles: {
        include: {
          permissions: true,
        },
      },
      permissions: true,
    },
  });

  if (!userExists) {
    throw new AppError("User not found", 404);
  }

  // Verify password
  const isPasswordValid = await bcrypt.compare(password, userExists.password);

  if (!isPasswordValid) {
    throw new AppError("Invalid password", 401);
  }

  // Flatten permissions for frontend
  const permissions = new Set();

  if (userExists.roles) {
    userExists.roles.forEach((role) => {
      if (role.permissions) {
        role.permissions.forEach((p) => permissions.add(p.name));
      }
    });
  }

  if (userExists.permissions) {
    userExists.permissions.forEach((p) => permissions.add(p.name));
  }

  // Generate JWT and set HTTP-only cookie
  const token = generateToken(userExists.id, res);

  return successResponse(
    res,
    {
      user: {
        id: userExists.id,
        name: userExists.name,
        email: userExists.email,
      },
      permissions: Array.from(permissions),
      token,
    },
    "Login successful"
  );
});

/**
 * Logout user by clearing the authentication cookie.
 *
 * @route POST /auth/logout
 * @returns {Object} 200 - Logout successful
 * @returns {Object} 500 - Server error
 */
const logout = asyncHandler(async (req, res, next) => {
  // Clear the token cookie
  res.cookie("token", "", {
    httpOnly: true,
    expires: new Date(0),
  });

  return successResponse(res, null, "User logged out successfully");
});

export { register, login, logout };
