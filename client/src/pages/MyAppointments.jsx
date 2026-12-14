
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  HeartPulse,
  CalendarDays,
  Clock,
  User,
  MapPin,
  XCircle,
  RefreshCw
} from "lucide-react";
import API from "../services/api";
import "./Auth.css";

function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/appointments/patient");
      setAppointments(response.data.appointments || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your appointments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleCancel = async (appointmentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(appointmentId);

      await API.put(`/appointments/cancel/${appointmentId}`);

      await fetchAppointments();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to cancel appointment."
      );
    } finally {
      setCancellingId(null);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  };

  return (
    <div className="auth-page">
      <div style={{ width: "100%", maxWidth: "850px" }}>
        <div className="auth-card" style={{ maxWidth: "850px" }}>

          <Link to="/" className="auth-logo">
            <HeartPulse size={30} />
            <span>Medi<span>Care</span></span>
          </Link>

          <div className="auth-heading">
            <h1>My Appointments</h1>
            <p>View and manage your healthcare appointments.</p>
          </div>

          {loading && (
            <p style={{ textAlign: "center" }}>
              Loading your appointments...
            </p>
          )}

          {error && (
            <div className="auth-error">{error}</div>
          )}

          {!loading && !error && appointments.length === 0 && (
            <div style={{ textAlign: "center", padding: "30px 10px" }}>
              <CalendarDays size={45} color="#079b9b" />
              <h3>No appointments yet</h3>
              <p>You haven't booked any appointments.</p>
              <Link to="/" className="auth-submit-btn"
                style={{ textDecoration: "none", marginTop: "20px" }}>
                Find a Doctor
              </Link>
            </div>
          )}

          {!loading && appointments.map((appointment) => (
            <div
              key={appointment._id}
              style={{
                border: "1px solid #e1eeee",
                borderRadius: "12px",
                padding: "22px",
                marginBottom: "20px"
              }}
            >
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "12px",
                flexWrap: "wrap"
              }}>
                <div>
                  <h3 style={{ color: "#163b4b" }}>
                    Dr. {appointment.doctor?.name || "Doctor"}
                  </h3>
                  <p style={{ color: "#079b9b" }}>
                    {appointment.doctor?.specialization || "Specialist"}
                  </p>
                </div>

                <span style={{
                  background:
                    appointment.status === "confirmed" ? "#e8f8ee" :
                    appointment.status === "cancelled" ? "#fff0f0" :
                    "#fff6df",
                  color:
                    appointment.status === "confirmed" ? "#247a43" :
                    appointment.status === "cancelled" ? "#c0392b" :
                    "#946b13",
                  padding: "7px 12px",
                  borderRadius: "20px",
                  height: "fit-content",
                  fontSize: "13px",
                  fontWeight: "700",
                  textTransform: "capitalize"
                }}>
                  {appointment.status}
                </span>
              </div>

              <div style={{
                display: "grid",
                gap: "12px",
                marginTop: "18px",
                color: "#607780"
              }}>
                <p>
                  <CalendarDays size={17} style={{ verticalAlign: "middle" }} />
                  {" "}{formatDate(appointment.appointmentDate)}
                </p>

                <p>
                  <Clock size={17} style={{ verticalAlign: "middle" }} />
                  {" "}{appointment.appointmentTime}
                </p>

                <p>
                  <User size={17} style={{ verticalAlign: "middle" }} />
                  {" "}Reason: {appointment.reason || "Not specified"}
                </p>

                <p>
                  <MapPin size={17} style={{ verticalAlign: "middle" }} />
                  {" "}Consultation Fee: ₹
                  {appointment.doctor?.consultationFee ?? "See doctor details"}
                </p>
              </div>

              {appointment.status !== "cancelled" &&
                appointment.status !== "completed" && (
                  <button
                    onClick={() => handleCancel(appointment._id)}
                    disabled={cancellingId === appointment._id}
                    style={{
                      marginTop: "20px",
                      padding: "11px 18px",
                      border: "none",
                      borderRadius: "8px",
                      background: "#fff0f0",
                      color: "#c0392b",
                      fontWeight: "700",
                      cursor: "pointer"
                    }}
                  >
                    <XCircle size={16} style={{ verticalAlign: "middle" }} />
                    {" "}
                    {cancellingId === appointment._id
                      ? "Cancelling..."
                      : "Cancel Appointment"}
                  </button>
                )}
            </div>
          ))}

          <div style={{ textAlign: "center", marginTop: "20px" }}>
            <Link to="/" className="auth-home-link">
              <RefreshCw size={14} style={{ verticalAlign: "middle" }} />
              {" "}Back to Home
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}

export default MyAppointments;
