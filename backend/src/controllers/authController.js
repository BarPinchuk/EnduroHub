import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Sign a JWT containing the user's MongoDB _id
function generateToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

// Return a plain user object without the hashed password
function sanitizeUser(user) {
  const userObj = user.toObject();
  delete userObj.password;
  return userObj;
}

// POST /api/auth/register
export async function register(req, res) {
  try {
    const { idNumber, name, email, phone, birthDate, password, trainingZones } =
      req.body;
    const user = await User.create({
      idNumber,
      name,
      email,
      phone,
      birthDate,
      password,
      trainingZones,
    });
    const token = generateToken(user._id);

    res.status(201).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    // Duplicate unique field (email or idNumber)
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0] || "field";
      return res.status(409).json({
        message: `A user with this ${field} already exists`,
      });
    }

    // Mongoose schema validation error
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(", ") });
    }

    res.status(500).json({ message: "Server error during registration" });
  }
}

// POST /api/auth/login
export async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    res.status(500).json({ message: "Server error during login" });
  }
}
