
import React, { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
  HeartPulse,
  CalendarDays,
  Clock,
  ArrowLeft,
  FileText
} from "lucide-react";

import { getDoctorById } from "../services/doctorService";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

import {
  getFromSession,
  saveToSession,
  removeFromSession
} from "../utils/storage";

import "./Auth.css";

function BookAppointment() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const storageKey = `medicare_booking_${id}`;

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Restore non-sensitive form inputs from SessionStorage
  const [formData, setFormData] = useState(() => {
    const saved = getFromSession(storageKey, {});

    return {
      appointmentDate:
        typeof saved?.appointmentDate === "string"
          ? saved.appointmentDate
          : "",
      appointmentTime:
        typeof saved?.appointmentTime === "string"
          ? saved.appointmentTime
          : "",
      reason: ""
    };
  });

  // Save date and time whenever they change
  useEffect(() => {
    saveToSession(storageKey, {
      appointmentDate: formData.appointmentDate,
      appointmentTime: formData.appointmentTime
    });
  }, [formData.appointmentDate, formData.appointmentTime, storageKey]);

  // Fetch doctor details
  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getDoctorById(id);
        setDoctor(data.doctor);
      } catch (err) {
        console.error("Error fetching doctor:", err);
        setError("Unable to load doctor details.");
        showToast("Unable to load doctor details.", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchDoctor();
  }, [id, showToast]);

  // Handle form input
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Submit appointment
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!isAuthenticated) {
      showToast("Please log in before booking an appointment.", "warning");
      navigate("/login");
      return;
    }

    // Basic input validation
    if (!formData.appointmentDate || !formData.appointmentTime || !formData.reason.trim()) {
      setError("Please complete all appointment details.");
      return;
    }

    if (formData.appointmentDate < new Date().toLocaleDateString("en-CA")) {
      setError("Please select a valid future date.");
      return;
    }

    try {
      setSubmitting(true);

      // Convert 24-hour time to backend format
      const [hours, minutes] = formData.appointmentTime
        .split(":")
        .map(Number);

      const period = hours >= 12 ? "PM" : "AM";
      const hours12 = hours % 12 || 12;

      const formattedTime =
        `${hours12}:${String(minutes).padStart(2, "0")} ${period}`;

      await API.post("/appointments/book", {
        doctorId: id,
        appointmentDate: formData.appointmentDate,
        appointmentTime: formattedTime,
        reason: formData.reason.trim()
      });

      const successMessage =
        "Your appointment has been booked successfully!";

      setSuccess(successMessage);
      showToast(successMessage, "success");

      // Clear temporary saved data after successful booking
      removeFromSession(storageKey);

      setFormData({
        appointmentDate: "",
        appointmentTime: "",
        reason: ""
      });

      setTimeout(() => navigate("/"), 2000);

    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        "Unable to book appointment. Please try again.";

      setError(errorMessage);
      showToast(errorMessage, "error");

    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="auth-page">Loading doctor details...</div>;
  }

  if (!doctor) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h2>Doctor not found</h2>
          <Link to="/">Return Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: "520px" }}>

        <Link to="/" className="auth-home-link">
          <ArrowLeft size={16} /> Back to Home
        </Link>

        <Link to="/" className="auth-logo">
          <HeartPulse size={30} />
          <span>Medi<span>Care</span></span>
        </Link>

        <div className="auth-heading">
          <h1>Book Appointment</h1>
          <p>Schedule your visit with our medical expert.</p>
        </div>

        <div style={{
          padding: "16px",
          background: "#eaf9f8",
          borderRadius: "10px",
          marginBottom: "24px"
        }}>
          <h3>{doctor.name}</h3>
          <p>{doctor.specialization}</p>
          <p>{doctor.qualification}</p>
          <p>{doctor.experience} years experience</p>
          <strong>Consultation Fee: ₹{doctor.consultationFee}</strong>
          <p>Available: {doctor.availableDays?.join(", ")}</p>
          <p>Timing: {doctor.availableTime}</p>
        </div>

        {error && <div className="auth-error">{error}</div>}

        {success && (
          <div style={{
            padding: "12px",
            background: "#e8f8ee",
            color: "#247a43",
            borderRadius: "8px",
            marginBottom: "20px"
          }}>
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <div className="auth-input-group">
            <label>
              <CalendarDays size={15} /> Appointment Date
            </label>

            <div className="auth-input">
              <input
                type="date"
                name="appointmentDate"
                value={formData.appointmentDate}
                onChange={handleChange}
                min={new Date().toLocaleDateString("en-CA")}
                required
              />
            </div>
          </div>

          <div className="auth-input-group">
            <label>
              <Clock size={15} /> Appointment Time
            </label>

            <div className="auth-input">
              <input
                type="time"
                name="appointmentTime"
                value={formData.appointmentTime}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="auth-input-group">
            <label>
              <FileText size={15} /> Reason for Consultation
            </label>

            <div className="auth-input">
              <input
                type="text"
                name="reason"
                placeholder="Briefly describe your concern"
                value={formData.reason}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={submitting}
          >
            {submitting ? "Booking..." : "Confirm Appointment"}
          </button>

        </form>
      </div>
    </div>
  );
}

export default BookAppointment;
