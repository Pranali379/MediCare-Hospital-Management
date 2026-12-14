
import express from "express";
import {
  registerUser,
  loginUser
} from "../controllers/authController.js";

const router = express.Router();

// POST: Register a new user
router.post("/register", registerUser);

// POST: Login an existing user
router.post("/login", loginUser);

export default router;

