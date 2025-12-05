/* ============================================
   AUTHENTICATION CONTROLLER
   ============================================ */

import { prisma } from "../config/db.js";
import bcrypt from "bcrypt";
import generateToken from "../utils/generateToken.js";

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
 */
const register = async (req, res) => {
  const { name, email, password } = req.body;

  // Validate required fields
  if (!name || !email || !password) {
    return res
      .status(400)
      .json({ message: "The fields: name, email, and password are required" });
  }

  // Check if user already exists
  const userExists = await prisma.user.findUnique({
    where: { email },
  });

  if (userExists) {
    return res.status(400).json({ error: "User already exists" });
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

  res.status(201).json({
    status: "success",
    data: { user: { id: user.id, name: user.name, email: user.email } },
  });
};

/**
 * Authenticate user and generate JWT token.
 *
 * @route POST /auth/login
 * @param {Object} req.body - Request body
 * @param {string} req.body.email - User's email
 * @param {string} req.body.password - User's password
 * @returns {Object} 200 - Login successful with JWT token
 * @returns {Object} 400 - Invalid credentials or missing fields
 */
const login = async (req, res) => {
  const { email, password } = req.body;

  // Validate required fields
  if (!email || !password) {
    return res
      .status(400)
      .json({ error: "The fields: email and password are required" });
  }

  // Find user by email
  const userExists = await prisma.user.findUnique({
    where: { email },
  });

  if (!userExists) {
    return res.status(400).json({ error: "User not found" });
  }

  // Verify password
  const isPasswordValid = await bcrypt.compare(password, userExists.password);

  if (!isPasswordValid) {
    return res.status(400).json({ error: "Invalid password" });
  }

  // Generate JWT and set HTTP-only cookie
  const token = generateToken(userExists.id, res);

  res.status(200).json({
    status: "success",
    data: {
      user: {
        id: userExists.id,
        email: userExists.email,
      },
      token,
    },
  });
};

/**
 * Logout user by clearing the authentication cookie.
 *
 * @route POST /auth/logout
 * @returns {Object} 200 - Logout successful
 */
const logout = async (req, res) => {
  // Clear the token cookie
  res.cookie("token", "", {
    httpOnly: true,
    expires: new Date(0),
  });

  res.status(200).json({ status: "success", message: "User logged out" });
};

export { register, login, logout };
