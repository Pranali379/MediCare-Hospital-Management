
import express from "express";

import {
  bookAppointment,
  getPatientAppointments,
  cancelAppointment,
  getDoctorAppointments,
  updateAppointmentStatus,
  getAllAppointments
} from "../controllers/appointmentController.js";

import {
  protect,
  authorizeRoles
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Admin route
router.get(
  "/admin/all",
  protect,
  authorizeRoles("admin"),
  getAllAppointments
);

// Patient routes
router.post(
  "/book",
  protect,
  authorizeRoles("patient"),
  bookAppointment
);

router.get(
  "/patient",
  protect,
  authorizeRoles("patient"),
  getPatientAppointments
);

router.put(
  "/cancel/:id",
  protect,
  authorizeRoles("patient"),
  cancelAppointment
);

// Doctor route
router.get(
  "/doctor",
  protect,
  authorizeRoles("doctor"),
  getDoctorAppointments
);

router.put(
  "/doctor/:id/status",
  protect,
  authorizeRoles("doctor"),
  updateAppointmentStatus
);

export default router;
