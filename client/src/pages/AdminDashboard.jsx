
import React, { useEffect, useState } from "react";

import {
  Users,
  UserRound,
  Stethoscope,
  CalendarDays,
  RefreshCw,
  LogOut,
  LayoutDashboard,
  ClipboardList,
  UserPlus
} from "lucide-react";

import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Auth.css";

const AdminDashboard = () => {
  const { user, logout } = useAuth();

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPatients: 0,
    totalDoctors: 0,
    totalAdmins: 0
  });

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [statsResponse, appointmentsResponse] = await Promise.all([
        API.get("/users/stats"),
        API.get("/appointments/admin/all")
      ]);

      setStats(statsResponse.data.stats);
      setAppointments(appointmentsResponse.data.appointments || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load admin dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  const statCards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: Users
    },
    {
      title: "Patients",
      value: stats.totalPatients,
      icon: UserRound
    },
    {
      title: "Doctors",
      value: stats.totalDoctors,
      icon: Stethoscope
    },
    {
      title: "Appointments",
      value: appointments.length,
      icon: CalendarDays
    }
  ];

  return (
    <div className="auth-page">
      <div
        className="auth-card"
        style={{ maxWidth: "1150px", width: "95%" }}
      >
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "15px"
        }}>
            <div style={{
  display: "flex",
  gap: "12px",
  flexWrap: "wrap",
  marginBottom: "25px"
}}>
  <button
    type="button"
    className="auth-button"
    onClick={() => {
      window.location.href = "/manage-doctors";
    }}
  >
    <UserPlus size={17} /> Manage Doctors
  </button>
</div>
          <div>
            <h2>
              <LayoutDashboard size={25} /> Admin Dashboard
            </h2>
            <p>Welcome, {user?.name || "Administrator"}!</p>
          </div>

          <button
            type="button"
            className="auth-button"
            onClick={() => {
              logout();
              window.location.href = "/login";
            }}
          >
            <LogOut size={16} /> Logout
          </button>
        </div>

        {error && (
          <p style={{ color: "red", marginTop: "20px" }}>
            {error}
          </p>
        )}

        {loading ? (
          <p style={{ padding: "30px" }}>
            Loading dashboard...
          </p>
        ) : (
          <>
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
              gap: "15px",
              margin: "30px 0"
            }}>
              {statCards.map((card) => {
                const Icon = card.icon;

                return (
                  <div
                    key={card.title}
                    className="dashboard-stat"
                  >
                    <Icon size={28} />
                    <h3>{card.value}</h3>
                    <p>{card.title}</p>
                  </div>
                );
              })}
            </div>

            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "12px"
            }}>
              <h3>
                <ClipboardList size={20} /> All Appointments
              </h3>

              <button
                type="button"
                className="auth-button"
                onClick={fetchDashboardData}
              >
                <RefreshCw size={16} /> Refresh
              </button>
            </div>

            {appointments.length === 0 ? (
              <p style={{ padding: "25px" }}>
                No appointments found.
              </p>
            ) : (
              <div style={{ overflowX: "auto", marginTop: "20px" }}>
                <table style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  minWidth: "700px",
                  textAlign: "left"
                }}>
                  <thead>
                    <tr style={{ background: "#e6f5f3" }}>
                      <th style={{ padding: "12px" }}>Patient</th>
                      <th style={{ padding: "12px" }}>Doctor</th>
                      <th style={{ padding: "12px" }}>Date</th>
                      <th style={{ padding: "12px" }}>Time</th>
                      <th style={{ padding: "12px" }}>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {appointments.map((appointment) => (
                      <tr key={appointment._id}>
                        <td style={{ padding: "12px" }}>
                          {appointment.patient?.name || "Unknown"}
                        </td>

                        <td style={{ padding: "12px" }}>
                          {appointment.doctor?.name || "Unknown"}
                        </td>

                        <td style={{ padding: "12px" }}>
                          {formatDate(appointment.appointmentDate)}
                        </td>

                        <td style={{ padding: "12px" }}>
                          {appointment.appointmentTime}
                        </td>

                        <td style={{ padding: "12px" }}>
                          {appointment.status?.toUpperCase()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
