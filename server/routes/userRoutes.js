
import express from "express";

import {
  getAllUsers,
  getDashboardStats
} from "../controllers/userController.js";

import {
  protect,
  authorizeRoles
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Admin-only routes
router.get(
  "/",
  protect,
  authorizeRoles("admin"),
  getAllUsers
);

router.get(
  "/stats",
  protect,
  authorizeRoles("admin"),
  getDashboardStats
);

export default router;
