import { prisma } from "../config/db.js";
import bcrypt from "bcrypt";

const register = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res
      .status(400)
      .json({ message: "The fields: name, email, and password are required" });
  }

  const userExists = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (userExists) {
    return res.status(400).json({ message: "User already exists" });
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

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

const login = (req, res) => {
  res.json({ message: "Hello World from login!" });
};

export { register, login };
