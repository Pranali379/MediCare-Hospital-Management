
import React, { useEffect, useState } from "react";
import { UserPlus, Stethoscope, ArrowLeft, RefreshCw } from "lucide-react";
import API from "../services/api";
import "./Auth.css";

const initialForm = {
  name: "",
  email: "",
  doctorPassword: "",
  specialization: "",
  qualification: "",
  experience: "",
  consultationFee: "",
  availableDays: [],
  availableTime: "",
  about: "",
  image: ""
};

const ManageDoctors = () => {
  const [formData, setFormData] = useState(initialForm);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday"
  ];

  const fetchDoctors = async () => {
    try {
      setFetching(true);
      const response = await API.get("/doctors");
      setDoctors(response.data.doctors || []);
    } catch (err) {
      setError("Unable to load doctors.");
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDayChange = (day) => {
    setFormData((prev) => ({
      ...prev,
      availableDays: prev.availableDays.includes(day)
        ? prev.availableDays.filter((item) => item !== day)
        : [...prev.availableDays, day]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage("");
      setError("");

      await API.post("/doctors", {
        ...formData,
        experience: Number(formData.experience),
        consultationFee: Number(formData.consultationFee)
      });

      setMessage("Doctor and login account created successfully!");
      setFormData(initialForm);
      await fetchDoctors();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to add doctor."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: "1000px", width: "95%" }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px"
        }}>
          <div>
            <h2><Stethoscope size={25} /> Manage Doctors</h2>
            <p>Add doctors and create their login accounts.</p>
          </div>

          <button
            type="button"
            className="auth-button"
            onClick={() => window.location.href = "/admin-dashboard"}
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </button>
        </div>

        {message && <p style={{ color: "green" }}>{message}</p>}
        {error && <p style={{ color: "red" }}>{error}</p>}

        <form onSubmit={handleSubmit}>
          <h3>Doctor Information</h3>

          <input
            name="name"
            placeholder="Doctor full name (e.g. Dr. Amit Shah)"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <input
            name="email"
            type="email"
            placeholder="Doctor email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <input
            name="doctorPassword"
            type="password"
            placeholder="Doctor login password (minimum 8 characters)"
            value={formData.doctorPassword}
            onChange={handleChange}
            minLength={8}
            required
          />

          <input
            name="specialization"
            placeholder="Specialization (e.g. Cardiology)"
            value={formData.specialization}
            onChange={handleChange}
            required
          />

          <input
            name="qualification"
            placeholder="Qualification (e.g. MBBS, MD)"
            value={formData.qualification}
            onChange={handleChange}
            required
          />

          <input
            name="experience"
            type="number"
            min="0"
            placeholder="Years of experience"
            value={formData.experience}
            onChange={handleChange}
            required
          />

          <input
            name="consultationFee"
            type="number"
            min="0"
            placeholder="Consultation fee (₹)"
            value={formData.consultationFee}
            onChange={handleChange}
            required
          />

          <input
            name="availableTime"
            placeholder="Available time (e.g. 9:00 AM - 5:00 PM)"
            value={formData.availableTime}
            onChange={handleChange}
            required
          />

          <input
            name="image"
            placeholder="Doctor image URL (optional)"
            value={formData.image}
            onChange={handleChange}
          />

          <textarea
            name="about"
            placeholder="About the doctor"
            value={formData.about}
            onChange={handleChange}
            rows={3}
          />

          <h3>Available Days</h3>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
            gap: "10px",
            margin: "15px 0"
          }}>
            {days.map((day) => (
              <label key={day} style={{ display: "flex", gap: "7px" }}>
                <input
                  type="checkbox"
                  checked={formData.availableDays.includes(day)}
                  onChange={() => handleDayChange(day)}
                />
                {day}
              </label>
            ))}
          </div>

          <button
            type="submit"
            className="auth-button"
            disabled={loading}
          >
            <UserPlus size={17} />
            {loading ? "Adding Doctor..." : "Add Doctor"}
          </button>
        </form>

        <hr style={{ margin: "30px 0" }} />

        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "10px"
        }}>
          <h3>Registered Doctors ({doctors.length})</h3>

          <button
            type="button"
            className="auth-button"
            onClick={fetchDoctors}
          >
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        {fetching ? (
          <p>Loading doctors...</p>
        ) : (
          doctors.map((doctor) => (
            <div
              key={doctor._id}
              style={{
                border: "1px solid #e2e8f0",
                borderRadius: "10px",
                padding: "15px",
                margin: "12px 0",
                textAlign: "left"
              }}
            >
              <h4>{doctor.name}</h4>
              <p>{doctor.specialization} | {doctor.qualification}</p>
              <p>{doctor.experience} years experience</p>
              <p>Consultation fee: ₹{doctor.consultationFee}</p>
              <p>Available: {doctor.availableDays?.join(", ")}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ManageDoctors;
