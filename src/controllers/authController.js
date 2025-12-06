/* ============================================
   AUTHENTICATION CONTROLLER
   ============================================ */

import { prisma } from "../config/db.js";
import bcrypt from "bcrypt";
import generateToken from "../utils/generateToken.js";
import {
  successResponse,
  errorResponse,
  notFoundResponse,
  validationErrorResponse,
  serverErrorResponse,
} from "../utils/apiResponse.js";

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
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      const errors = {};
      if (!name) errors.name = "Name is required";
      if (!email) errors.email = "Email is required";
      if (!password) errors.password = "Password is required";

      return validationErrorResponse(
        res,
        errors,
        "Please provide all required fields"
      );
    }

    // Check if user already exists
    const userExists = await prisma.user.findUnique({
      where: { email },
    });

    if (userExists) {
      return errorResponse(res, "A user with this email already exists", 400);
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
  } catch (error) {
    console.error("Registration error:", error);
    return serverErrorResponse(
      res,
      "An error occurred during registration. Please try again later."
    );
  }
};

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
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      const errors = {};
      if (!email) errors.email = "Email is required";
      if (!password) errors.password = "Password is required";

      return validationErrorResponse(
        res,
        errors,
        "Please provide all required fields"
      );
    }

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
      return notFoundResponse(res, "User not found");
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, userExists.password);

    if (!isPasswordValid) {
      return errorResponse(res, "Invalid password", 401);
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
  } catch (error) {
    console.error("Login error:", error);
    return serverErrorResponse(
      res,
      "An error occurred during login. Please try again later."
    );
  }
};

/**
 * Logout user by clearing the authentication cookie.
 *
 * @route POST /auth/logout
 * @returns {Object} 200 - Logout successful
 * @returns {Object} 500 - Server error
 */
const logout = async (req, res) => {
  try {
    // Clear the token cookie
    res.cookie("token", "", {
      httpOnly: true,
      expires: new Date(0),
    });

    return successResponse(res, null, "User logged out successfully");
  } catch (error) {
    console.error("Logout error:", error);
    return serverErrorResponse(
      res,
      "An error occurred during logout. Please try again later."
    );
  }
};

export { register, login, logout };
