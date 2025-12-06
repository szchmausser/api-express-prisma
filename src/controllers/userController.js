import { prisma } from "../config/db.js";
import bcrypt from "bcrypt";
import {
  successResponse,
  errorResponse,
  notFoundResponse,
  validationErrorResponse,
  serverErrorResponse,
} from "../utils/apiResponse.js";

/**
 * Retrieve all users.
 *
 * @route GET /users
 * @returns {Object} 200 - List of users
 * @returns {Object} 500 - Server error
 */
const getAllUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });
    return successResponse(res, users, "Users retrieved successfully");
  } catch (error) {
    console.error("Error fetching users:", error);
    return serverErrorResponse(res);
  }
};

/**
 * Retrieve a specific user by ID.
 *
 * @route GET /users/:id
 * @param {string} req.params.id - User ID
 * @returns {Object} 200 - User details
 * @returns {Object} 404 - User not found
 * @returns {Object} 500 - Server error
 */
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        movies: true, // Optionally include movies
      },
    });

    if (!user) return notFoundResponse(res, "User not found");

    return successResponse(res, user, "User retrieved successfully");
  } catch (error) {
    console.error("Error fetching user:", error);
    return serverErrorResponse(res);
  }
};

/**
 * Create a new user (Admin function or implementation dependent).
 *
 * @route POST /users
 * @param {Object} req.body - Request body
 * @param {string} req.body.name - User's name
 * @param {string} req.body.email - User's email
 * @param {string} req.body.password - User's password
 * @returns {Object} 201 - Created user
 * @returns {Object} 400 - Validation error
 * @returns {Object} 500 - Server error
 */
const createUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return validationErrorResponse(
        res,
        {
          name: !name ? "Required" : undefined,
          email: !email ? "Required" : undefined,
          password: !password ? "Required" : undefined,
        },
        "Missing required fields"
      );
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return errorResponse(res, "Email already in use", 400);
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    return successResponse(res, newUser, "User created successfully", 201);
  } catch (error) {
    console.error("Error creating user:", error);
    return serverErrorResponse(res);
  }
};

/**
 * Update an existing user.
 *
 * @route PUT /users/:id
 * @param {string} req.params.id - User ID
 * @param {Object} req.body - Fields to update (name, email, password)
 * @returns {Object} 200 - Updated user
 * @returns {Object} 404 - User not found
 * @returns {Object} 400 - Email already in use
 * @returns {Object} 500 - Server error
 */
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return notFoundResponse(res, "User not found");

    const updateData = {};
    if (name) updateData.name = name;
    if (email) {
      // Check if new email is taken by another user
      if (email !== user.email) {
        const emailTaken = await prisma.user.findUnique({ where: { email } });
        if (emailTaken) return errorResponse(res, "Email already in use", 400);
      }
      updateData.email = email;
    }
    if (password) {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(password, salt);
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    return successResponse(res, updatedUser, "User updated successfully");
  } catch (error) {
    console.error("Error updating user:", error);
    return serverErrorResponse(res);
  }
};

/**
 * Delete a user by ID.
 *
 * @route DELETE /users/:id
 * @param {string} req.params.id - User ID
 * @returns {Object} 200 - Success message
 * @returns {Object} 404 - User not found
 * @returns {Object} 500 - Server error
 */
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return notFoundResponse(res, "User not found");

    await prisma.user.delete({ where: { id } });

    return successResponse(res, null, "User deleted successfully");
  } catch (error) {
    console.error("Error deleting user:", error);
    return serverErrorResponse(res);
  }
};

export { getAllUsers, getUserById, createUser, updateUser, deleteUser };
