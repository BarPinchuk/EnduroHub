import express from "express";
import { rateLimit } from "express-rate-limit";
import { register, login } from "../controllers/authController.js";

const router = express.Router();

// Limit auth attempts per IP to prevent brute-force attacks
const authLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 20, // max 20 requests per window per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many auth attempts, please try again later" },
});

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);

export default router;
