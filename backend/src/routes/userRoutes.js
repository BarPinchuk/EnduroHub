import express from "express";
import { requireAuth } from "../middleware/authMiddleware.js";
import { getMe, updateMe, deleteMe } from "../controllers/userController.js";

const router = express.Router();
router.get("/me", requireAuth, getMe);
router.patch("/me", requireAuth, updateMe);
router.delete("/me", requireAuth, deleteMe);

export default router;
