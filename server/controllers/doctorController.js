
import mongoose from "mongoose";
import Doctor from "../models/Doctor.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";

const sendServerError = (res, error, message) => {
  console.error(message, error);

  return res.status(500).json({
    success: false,
    message: "Something went wrong. Please try again later."
  });
};

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Add a new doctor and create their login account.
export const addDoctor = async (req, res) => {
  let createdUser = null;

  try {
    const {
      name,
      email,
      specialization,
      qualification,
      experience,
      consultationFee,
      availableDays,
      availableTime,
      image,
      about,
      doctorPassword
    } = req.body || {};

    // Validate required fields.
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof specialization !== "string" ||
      typeof qualification !== "string" ||
      typeof availableTime !== "string" ||
      typeof doctorPassword !== "string" ||
      experience === undefined ||
      consultationFee === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required doctor details."
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanSpecialization = specialization.trim();
    const cleanQualification = qualification.trim();
    const cleanAvailableTime = availableTime.trim();

    // Validate text fields.
    if (
      cleanName.length < 2 ||
      cleanName.length > 100 ||
      cleanEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) ||
      cleanSpecialization.length < 2 ||
      cleanSpecialization.length > 100 ||
      cleanQualification.length < 2 ||
      cleanQualification.length > 150 ||
      cleanAvailableTime.length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid doctor details."
      });
    }

    // Validate password length for bcrypt.
    if (doctorPassword.length < 8 || doctorPassword.length > 72) {
      return res.status(400).json({
        success: false,
        message: "Doctor password must contain 8 to 72 characters."
      });
    }

    // Validate numeric fields.
    const cleanExperience = Number(experience);
    const cleanFee = Number(consultationFee);

    if (
      (typeof experience === "string" && !experience.trim()) ||
      (typeof consultationFee === "string" && !consultationFee.trim()) ||
      !Number.isFinite(cleanExperience) ||
      !Number.isFinite(cleanFee) ||
      cleanExperience < 0 ||
      cleanExperience > 70 ||
      cleanFee < 0 ||
      cleanFee > 1000000
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid experience and consultation fee values."
      });
    }

    // Validate available days.
    const validDays = [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday"
    ];

    if (
      availableDays !== undefined &&
      (!Array.isArray(availableDays) ||
        !availableDays.every(
          (day) => typeof day === "string" && validDays.includes(day)
        ))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid available days."
      });
    }

    // Validate optional fields.
    if (
      (image !== undefined && typeof image !== "string") ||
      (about !== undefined && typeof about !== "string") ||
      (typeof image === "string" && image.length > 2048) ||
      (typeof about === "string" && about.length > 1000)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid image or about information."
      });
    }

    // Check for existing accounts.
    const existingDoctor = await Doctor.findOne({
      email: cleanEmail
    });

    if (existingDoctor) {
      return res.status(409).json({
        success: false,
        message: "Doctor with this email already exists."
      });
    }

    const existingUser = await User.findOne({
      email: cleanEmail
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "A user account with this email already exists."
      });
    }

    // Hash the doctor's password.
    const hashedPassword = await bcrypt.hash(doctorPassword, 10);

    // Create the doctor login account.
    createdUser = await User.create({
      name: cleanName,
      email: cleanEmail,
      password: hashedPassword,
      role: "doctor"
    });

    // Create the linked doctor profile.
    const doctor = await Doctor.create({
      user: createdUser._id,
      name: cleanName,
      email: cleanEmail,
      specialization: cleanSpecialization,
      qualification: cleanQualification,
      experience: cleanExperience,
      consultationFee: cleanFee,
      availableDays: availableDays || [],
      availableTime: cleanAvailableTime,
      image: image?.trim() || "",
      about: about?.trim() || ""
    });

    return res.status(201).json({
      success: true,
      message: "Doctor profile and login account created successfully.",
      doctor
    });
  } catch (error) {
    // Remove the login account if profile creation fails.
    if (createdUser) {
      try {
        await User.findByIdAndDelete(createdUser._id);
      } catch (cleanupError) {
        console.error("Doctor account cleanup failed:", cleanupError);
      }
    }

    // Handle duplicate records caused by concurrent requests.
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A doctor or user with this email already exists."
      });
    }

    return sendServerError(res, error, "Add doctor error:");
  }
};

// Get all available doctors.
export const getAllDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find({
      isAvailable: true
    });

    return res.status(200).json({
      success: true,
      count: doctors.length,
      doctors
    });
  } catch (error) {
    return sendServerError(res, error, "Get doctors error:");
  }
};

// Get doctor by ID.
export const getDoctorById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid doctor ID."
      });
    }

    const doctor = await Doctor.findById(id);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found."
      });
    }

    return res.status(200).json({
      success: true,
      doctor
    });
  } catch (error) {
    return sendServerError(res, error, "Get doctor error:");
  }
};

// Filter available doctors by specialization.
export const getDoctorsBySpecialization = async (req, res) => {
  try {
    const specialization = req.params.specialization?.trim();

    if (
      !specialization ||
      specialization.length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid specialization."
      });
    }

    const safeSpecialization = escapeRegex(specialization);

    const doctors = await Doctor.find({
      specialization: {
        $regex: safeSpecialization,
        $options: "i"
      },
      isAvailable: true
    });

    return res.status(200).json({
      success: true,
      count: doctors.length,
      doctors
    });
  } catch (error) {
    return sendServerError(
      res,
      error,
      "Filter doctors error:"
    );
  }
};
