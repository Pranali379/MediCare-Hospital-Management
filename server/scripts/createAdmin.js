
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";

dotenv.config();

const createAdmin = async () => {
  try {
    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

    if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error("Admin details are missing from .env");
    }

    if (ADMIN_PASSWORD.length < 16) {
      throw new Error("Admin password must be at least 16 characters.");
    }

    await mongoose.connect(process.env.MONGO_URI);

    const email = ADMIN_EMAIL.toLowerCase();
    let admin = await User.findOne({ email });

    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

    if (admin) {
      if (admin.role !== "admin") {
        throw new Error("This email belongs to a non-admin account.");
      }

      admin.name = ADMIN_NAME;
      admin.password = hashedPassword;
      await admin.save();

      console.log("Existing admin password updated successfully!");
    } else {
      admin = await User.create({
        name: ADMIN_NAME,
        email,
        password: hashedPassword,
        role: "admin"
      });

      console.log("Admin account created successfully!");
    }

    console.log("Admin email:", admin.email);
    console.log("Admin role:", admin.role);
  } catch (error) {
    console.error("Admin setup failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
