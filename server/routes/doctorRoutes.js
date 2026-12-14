
import express from "express";

import {
  addDoctor,
  getAllDoctors,
  getDoctorById,
  getDoctorsBySpecialization
} from "../controllers/doctorController.js";

import {
  protect,
  authorizeRoles
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Only authenticated admins can add doctors.
router.post("/", protect, authorizeRoles("admin"), addDoctor);

// Public doctor listing routes.
router.get("/", getAllDoctors);
router.get("/specialization/:specialization", getDoctorsBySpecialization);
router.get("/:id", getDoctorById);

export default router;
