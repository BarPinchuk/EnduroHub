import express from "express";
import authRoutes from "./authRoutes.js";
import userRoutes from "./userRoutes.js";
import { authLimiter } from "../middleware/rateLimitMiddleware.js";

const router = express.Router();

router.use("/auth", authLimiter, authRoutes);
router.use("/users", userRoutes);

export default router;
