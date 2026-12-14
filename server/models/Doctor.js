
import mongoose from "mongoose";

const doctorSchema = new mongoose.Schema(
  {
    // Link this doctor profile to a User login account.
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      unique: true,
      sparse: true
    },

    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    specialization: {
      type: String,
      required: true
    },
    qualification: {
      type: String,
      required: true
    },
    experience: {
      type: Number,
      required: true,
      min: 0
    },
    consultationFee: {
      type: Number,
      required: true,
      min: 0
    },
    availableDays: [{
      type: String
    }],
    availableTime: {
      type: String,
      required: true
    },
    image: {
      type: String,
      default: ""
    },
    about: {
      type: String,
      default: ""
    },
    isAvailable: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

const Doctor = mongoose.model("Doctor", doctorSchema);

export default Doctor;
