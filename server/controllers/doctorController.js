
import Doctor from "../models/Doctor.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";

// Add a new doctor and create their login account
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
    } = req.body;

    if (
      !name ||
      !email ||
      !specialization ||
      !qualification ||
      experience === undefined ||
      consultationFee === undefined ||
      !availableTime ||
      !doctorPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required doctor details and a doctor password"
      });
    }

    if (doctorPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Doctor password must contain at least 8 characters"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingDoctor = await Doctor.findOne({
      email: normalizedEmail
    });

    if (existingDoctor) {
      return res.status(409).json({
        success: false,
        message: "Doctor with this email already exists"
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "A user account with this email already exists"
      });
    }

    // Create a secure doctor login account.
    const hashedPassword = await bcrypt.hash(doctorPassword, 10);

    createdUser = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role: "doctor"
    });

    // Link the doctor profile to the login account.
    const doctor = await Doctor.create({
      user: createdUser._id,
      name,
      email: normalizedEmail,
      specialization,
      qualification,
      experience,
      consultationFee,
      availableDays,
      availableTime,
      image,
      about
    });

    return res.status(201).json({
      success: true,
      message: "Doctor profile and login account created successfully",
      doctor
    });

  } catch (error) {
    // Clean up the login account if profile creation fails.
    if (createdUser) {
      await User.findByIdAndDelete(createdUser._id).catch(() => {});
    }

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get all doctors
export const getAllDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find({ isAvailable: true });

    res.status(200).json({
      success: true,
      count: doctors.length,
      doctors
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get doctor by ID
export const getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found"
      });
    }

    res.status(200).json({
      success: true,
      doctor
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Filter doctors by specialization
export const getDoctorsBySpecialization = async (req, res) => {
  try {
    const doctors = await Doctor.find({
      specialization: {
        $regex: req.params.specialization,
        $options: "i"
      },
      isAvailable: true
    });

    res.status(200).json({
      success: true,
      count: doctors.length,
      doctors
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
