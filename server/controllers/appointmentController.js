
import mongoose from "mongoose";
import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";

// Parse time into minutes.
const parseTime = (time) => {
  if (typeof time !== "string") return null;

  const match = time.trim().match(
    /^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i
  );

  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2] || 0);
  const period = match[3].toUpperCase();

  if (hours < 1 || hours > 12 || minutes > 59) {
    return null;
  }

  if (period === "AM" && hours === 12) hours = 0;
  if (period === "PM" && hours !== 12) hours += 12;

  return hours * 60 + minutes;
};

// Format time consistently.
const formatTime = (totalMinutes) => {
  const hours24 = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const period = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 || 12;

  return `${hours12}:${String(minutes).padStart(2, "0")} ${period}`;
};

// Parse doctor's available time range.
const parseAvailableRange = (availableTime) => {
  if (typeof availableTime !== "string") return null;

  const match = availableTime.match(
    /^\s*(.+?)\s*(?:-|–|—|\bto\b)\s*(.+?)\s*$/i
  );

  if (!match) return null;

  const start = parseTime(match[1]);
  const end = parseTime(match[2]);

  if (start === null || end === null || start >= end) {
    return null;
  }

  return { start, end };
};

// Check doctor's available day.
const isAvailableDay = (date, availableDays) => {
  const weekdays = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday"
  ];

  const selectedDay = weekdays[date.getDay()].toLowerCase();

  return availableDays.some((day) => {
    if (typeof day !== "string") return false;

    const normalizedDay = day.trim().toLowerCase();

    return (
      normalizedDay === selectedDay ||
      normalizedDay === selectedDay.slice(0, 3)
    );
  });
};

// Parse date without timezone shifting.
const parseAppointmentDate = (dateString) => {
  if (typeof dateString !== "string") return null;

  const match = dateString.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
};

// Handle common server errors safely.
const handleServerError = (res, error, operation) => {
  console.error(`${operation}:`, error.message);

  return res.status(500).json({
    success: false,
    message: `${operation} failed. Please try again.`
  });
};

// Book appointment.
export const bookAppointment = async (req, res) => {
  try {
    const {
      doctorId,
      appointmentDate,
      appointmentTime,
      reason
    } = req.body || {};

    if (
      typeof doctorId !== "string" ||
      typeof appointmentDate !== "string" ||
      typeof appointmentTime !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid doctor, date and time."
      });
    }

    if (
      reason !== undefined &&
      (typeof reason !== "string" || reason.trim().length > 500)
    ) {
      return res.status(400).json({
        success: false,
        message: "Appointment reason must be 500 characters or fewer."
      });
    }

    if (!mongoose.isValidObjectId(doctorId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid doctor ID."
      });
    }

    const doctor = await Doctor.findById(doctorId);

    if (!doctor || !doctor.isAvailable) {
      return res.status(404).json({
        success: false,
        message: "Doctor is unavailable."
      });
    }

    const selectedDate = parseAppointmentDate(appointmentDate);

    if (!selectedDate) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment date. Use YYYY-MM-DD format."
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate <= today) {
      return res.status(400).json({
        success: false,
        message: "Please select a future date."
      });
    }

    if (!isAvailableDay(selectedDate, doctor.availableDays || [])) {
      return res.status(400).json({
        success: false,
        message: "Doctor is not available on the selected day."
      });
    }

    const availableRange = parseAvailableRange(
      doctor.availableTime || ""
    );

    if (!availableRange) {
      return res.status(400).json({
        success: false,
        message: "Doctor's available time is not configured correctly."
      });
    }

    const selectedTime = parseTime(appointmentTime);

    if (selectedTime === null) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment time. Use a format like 10:00 AM."
      });
    }

    if (
      selectedTime < availableRange.start ||
      selectedTime >= availableRange.end
    ) {
      return res.status(400).json({
        success: false,
        message: "Selected time is outside the doctor's available hours."
      });
    }

    const normalizedTime = formatTime(selectedTime);

    const existingAppointment = await Appointment.findOne({
      doctor: doctorId,
      appointmentDate: selectedDate,
      appointmentTime: normalizedTime,
      status: { $in: ["pending", "confirmed"] }
    });

    if (existingAppointment) {
      return res.status(409).json({
        success: false,
        message: "This appointment slot is already booked."
      });
    }

    const appointment = await Appointment.create({
      patient: req.user.id,
      doctor: doctorId,
      appointmentDate: selectedDate,
      appointmentTime: normalizedTime,
      reason: reason?.trim() || ""
    });

    return res.status(201).json({
      success: true,
      message: "Appointment booked successfully.",
      appointment
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This appointment slot is already booked."
      });
    }

    return handleServerError(res, error, "Appointment booking");
  }
};

// Get logged-in patient's appointments.
export const getPatientAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({
      patient: req.user.id
    })
      .populate("doctor", "name specialization consultationFee image")
      .sort({ appointmentDate: -1 });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments
    });

  } catch (error) {
    return handleServerError(res, error, "Fetching patient appointments");
  }
};

// Get logged-in doctor's appointments.
export const getDoctorAppointments = async (req, res) => {
  try {
    const doctorProfile = await Doctor.findOne({
      user: req.user.id
    });

    if (!doctorProfile) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found."
      });
    }

    const appointments = await Appointment.find({
      doctor: doctorProfile._id
    })
      .populate("patient", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments
    });

  } catch (error) {
    return handleServerError(res, error, "Fetching doctor appointments");
  }
};

// Cancel patient's own appointment.
export const cancelAppointment = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID."
      });
    }

    const appointment = await Appointment.findOne({
      _id: req.params.id,
      patient: req.user.id
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found."
      });
    }

    if (["completed", "cancelled"].includes(appointment.status)) {
      return res.status(400).json({
        success: false,
        message: "This appointment can no longer be cancelled."
      });
    }

    appointment.status = "cancelled";
    await appointment.save();

    return res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully.",
      appointment
    });

  } catch (error) {
    return handleServerError(res, error, "Appointment cancellation");
  }
};

// Update appointment status by assigned doctor.
export const updateAppointmentStatus = async (req, res) => {
  try {
    const status = req.body?.status;

    const allowedStatuses = ["confirmed", "cancelled", "completed"];

    if (
      typeof status !== "string" ||
      !allowedStatuses.includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment status."
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID."
      });
    }

    const doctorProfile = await Doctor.findOne({
      user: req.user.id
    });

    if (!doctorProfile) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found."
      });
    }

    const appointment = await Appointment.findOne({
      _id: req.params.id,
      doctor: doctorProfile._id
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found."
      });
    }

    // Only pending appointments can be confirmed or cancelled.
    if (
      appointment.status === "cancelled" ||
      appointment.status === "completed"
    ) {
      return res.status(400).json({
        success: false,
        message: "This appointment can no longer be updated."
      });
    }

    // Completion is allowed only after confirmation.
    if (
      status === "completed" &&
      appointment.status !== "confirmed"
    ) {
      return res.status(400).json({
        success: false,
        message: "Only confirmed appointments can be completed."
      });
    }

    appointment.status = status;
    await appointment.save();

    return res.status(200).json({
      success: true,
      message: `Appointment ${status} successfully.`,
      appointment
    });

  } catch (error) {
    return handleServerError(res, error, "Appointment status update");
  }
};

// Get all appointments (Admin only).
export const getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate("patient", "name email")
      .populate("doctor", "name specialization consultationFee")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments
    });

  } catch (error) {
    return handleServerError(res, error, "Fetching all appointments");
  }
};
