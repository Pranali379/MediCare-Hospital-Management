
import React, { useEffect, useState } from "react";
import { CalendarDays, Clock, User, CheckCircle, XCircle, ClipboardList, RefreshCw } from "lucide-react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Auth.css";

const DoctorDashboard = () => {
  const { user, logout } = useAuth();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/appointments/doctor");
      setAppointments(response.data.appointments || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load appointments. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      setMessage("");
      setError("");

      await API.put(`/appointments/doctor/${id}/status`, { status });

      setMessage(`Appointment ${status} successfully.`);
      await fetchAppointments();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update appointment."
      );
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  };

  const pendingCount = appointments.filter(
    (a) => a.status === "pending"
  ).length;

  const confirmedCount = appointments.filter(
    (a) => a.status === "confirmed"
  ).length;

  const completedCount = appointments.filter(
    (a) => a.status === "completed"
  ).length;

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: "1050px", width: "95%" }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "15px",
          flexWrap: "wrap"
        }}>
          <div>
            <h2>Doctor Dashboard</h2>
            <p>Welcome, {user?.name?.startsWith("Dr.") ? user.name : `Dr. ${user?.name}`}! </p>
          </div>

          <button
            type="button"
            onClick={() => {
              logout();
              window.location.href = "/login";
            }}
            className="auth-button"
          >
            Logout
          </button>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
          gap: "15px",
          margin: "25px 0"
        }}>
          <div className="dashboard-stat">
            <ClipboardList size={25} />
            <h3>{appointments.length}</h3>
            <p>Total Appointments</p>
          </div>

          <div className="dashboard-stat">
            <Clock size={25} />
            <h3>{pendingCount}</h3>
            <p>Pending</p>
          </div>

          <div className="dashboard-stat">
            <CheckCircle size={25} />
            <h3>{confirmedCount}</h3>
            <p>Confirmed</p>
          </div>

          <div className="dashboard-stat">
            <CheckCircle size={25} />
            <h3>{completedCount}</h3>
            <p>Completed</p>
          </div>
        </div>

        {message && (
          <p style={{ color: "green" }}>{message}</p>
        )}

        {error && (
          <p style={{ color: "red" }}>{error}</p>
        )}

        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "10px"
        }}>
          <h3>Patient Appointments</h3>

          <button
            type="button"
            onClick={fetchAppointments}
            className="auth-button"
          >
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        {loading ? (
          <p>Loading appointments...</p>
        ) : appointments.length === 0 ? (
          <p style={{ textAlign: "center", padding: "30px" }}>
            No appointments received yet.
          </p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            {appointments.map((appointment) => (
              <div
                key={appointment._id}
                style={{
                  border: "1px solid #e2e8f0",
                  borderRadius: "12px",
                  padding: "20px",
                  margin: "15px 0",
                  textAlign: "left"
                }}
              >
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "10px"
                }}>
                  <h3>{appointment.patient?.name || "Patient"}</h3>

                  <strong>
                    {appointment.status?.toUpperCase()}
                  </strong>
                </div>

                <p>
                  <User size={16} style={{ verticalAlign: "middle" }} />
                  {" "}{appointment.patient?.email || "Email unavailable"}
                </p>

                <p>
                  <CalendarDays size={16} style={{ verticalAlign: "middle" }} />
                  {" "}{formatDate(appointment.appointmentDate)}
                </p>

                <p>
                  <Clock size={16} style={{ verticalAlign: "middle" }} />
                  {" "}{appointment.appointmentTime}
                </p>

                <p>
                  <strong>Reason:</strong>{" "}
                  {appointment.reason || "Not specified"}
                </p>

                {appointment.status === "pending" && (
                  <div style={{
                    display: "flex",
                    gap: "10px",
                    flexWrap: "wrap",
                    marginTop: "15px"
                  }}>
                    <button
                      type="button"
                      className="auth-button"
                      onClick={() => updateStatus(appointment._id, "confirmed")}
                    >
                      <CheckCircle size={16} /> Confirm
                    </button>

                    <button
                      type="button"
                      className="auth-button"
                      onClick={() => updateStatus(appointment._id, "cancelled")}
                      style={{ background: "#dc2626" }}
                    >
                      <XCircle size={16} /> Cancel
                    </button>
                  </div>
                )}

                {appointment.status === "confirmed" && (
                  <button
                    type="button"
                    className="auth-button"
                    style={{ marginTop: "15px" }}
                    onClick={() => updateStatus(appointment._id, "completed")}
                  >
                    <CheckCircle size={16} /> Mark Completed
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorDashboard;
