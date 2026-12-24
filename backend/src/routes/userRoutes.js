import express from "express";
import { requireAuth } from "../middleware/authMiddleware.js";
import { getMe, updateMe } from "../controllers/userController.js";

const router = express.Router();
router.get("/me", requireAuth, getMe);
router.patch("/me", requireAuth, updateMe);

export default router;
