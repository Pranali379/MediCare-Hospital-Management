
import React, { useEffect, useMemo, useState } from "react";

import {
  HeartPulse,
  Search,
  MapPin,
  CalendarDays,
  Stethoscope,
  Brain,
  Heart,
  Baby,
  Eye,
  Bone,
  ShieldCheck,
  Clock,
  Star,
  ArrowRight,
  Menu,
  Phone,
  Activity
} from "lucide-react";

import { getAllDoctors } from "./services/doctorService";
import "./App.css";
import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import MyAppointments from "./pages/MyAppointments";
import { useAuth } from "./context/AuthContext";
import BookAppointment from "./pages/BookAppointment";
import DoctorDashboard from "./pages/DoctorDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import ManageDoctors from "./pages/ManageDoctors";
import { ToastProvider } from "./context/ToastContext";
import ToastContainer from "./components/ToastContainer";
import Skeleton from "./components/Skeleton";

import {
  getFromStorage,
  saveToStorage
} from "./utils/storage";

const specialties = [
  { name: "General Physician", icon: Stethoscope, doctors: "120+ Doctors" },
  { name: "Cardiology", icon: HeartPulse, doctors: "45+ Doctors" },
  { name: "Neurology", icon: Brain, doctors: "32+ Doctors" },
  { name: "Pediatrics", icon: Baby, doctors: "50+ Doctors" },
  { name: "Ophthalmology", icon: Eye, doctors: "28+ Doctors" },
  { name: "Orthopedics", icon: Bone, doctors: "35+ Doctors" }
];

function HomePage() {
  const { user, isAuthenticated, logout } = useAuth();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorError, setDoctorError] = useState("");

  // Restore search and location from LocalStorage
  const [searchTerm, setSearchTerm] = useState(
    () => getFromStorage("medicare_search", "")
  );

  const [location, setLocation] = useState(
    () => getFromStorage("medicare_location", "")
  );

  // Restore doctor bookmarks
  const [bookmarks, setBookmarks] = useState(() => {
    const saved = getFromStorage("medicare_bookmarks", []);
    return Array.isArray(saved) ? saved : [];
  });

  // Persist search input
  useEffect(() => {
    saveToStorage("medicare_search", searchTerm);
  }, [searchTerm]);

  // Persist location input
  useEffect(() => {
    saveToStorage("medicare_location", location);
  }, [location]);

  // Persist bookmarks
  useEffect(() => {
    saveToStorage("medicare_bookmarks", bookmarks);
  }, [bookmarks]);

  // Add or remove doctor bookmarks
  const toggleBookmark = (doctorId) => {
    setBookmarks((previous) =>
      previous.includes(doctorId)
        ? previous.filter((id) => id !== doctorId)
        : [...previous, doctorId]
    );
  };

  // Fetch doctors from backend
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setLoadingDoctors(true);
        setDoctorError("");

        const data = await getAllDoctors();

        setDoctors(data.doctors || []);
      } catch (error) {
        console.error("Error fetching doctors:", error);

        setDoctorError(
          error.response?.data?.message ||
          "Unable to load doctors. Please try again."
        );
      } finally {
        setLoadingDoctors(false);
      }
    };

    fetchDoctors();
  }, []);

  // Filter doctors by name or specialization
  const filteredDoctors = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) {
      return doctors;
    }

    return doctors.filter((doctor) => {
      return (
        doctor.name?.toLowerCase().includes(search) ||
        doctor.specialization?.toLowerCase().includes(search)
      );
    });
  }, [doctors, searchTerm]);

  const handleSearch = () => {
    document.getElementById("doctors")?.scrollIntoView({
      behavior: "smooth"
    });
  };

  return (
    <div className="app">

      {/* Navbar */}
      <nav className="navbar">
        <a href="#home" className="logo">
          <span className="logo-icon">
            <HeartPulse size={27} />
          </span>
          <span>Medi<span>Care</span></span>
        </a>

        <div className="nav-links">
          <a href="#home" className="active">Home</a>
          <a href="#specialties">Specialties</a>
          <a href="#doctors">Find Doctors</a>
          <a href="#about">About Us</a>

          {isAuthenticated && user?.role === "patient" && (
            <a href="/my-appointments">My Appointments</a>
          )}
        </div>

        <div className="nav-actions">
          {isAuthenticated ? (
            <>
              <span className="welcome-user">
                Hi, {user?.name?.split(" ")[0]}
              </span>

              <button
                className="login-btn"
                onClick={() => {
                  logout();
                  window.location.reload();
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <a href="/login" className="login-btn">Login</a>
              <a href="/register" className="nav-book-btn">Sign Up</a>
            </>
          )}
        </div>

        <button className="mobile-menu" aria-label="Open menu">
          <Menu size={25} />
        </button>
      </nav>

      {/* Hero Section */}
      <section className="hero-section" id="home">
        <div className="hero-content">
          <div className="hero-tag">
            <ShieldCheck size={16} />
            Your Health, Our Priority
          </div>

          <h1>
            Quality Healthcare,
            <span> Made Simple.</span>
          </h1>

          <p className="hero-description">
            Find trusted doctors, book appointments and take control
            of your health journey. Quality care is just a click away.
          </p>

          <div className="hero-buttons">
            <a href="#doctors" className="primary-btn">
              Find a Doctor <ArrowRight size={18} />
            </a>

            <a href="#specialties" className="secondary-btn">
              Explore Services
            </a>
          </div>

          <div className="hero-stats">
            <div>
              <h3>{doctors.length}+</h3>
              <p>Registered Doctors</p>
            </div>
            <div>
              <h3>20K+</h3>
              <p>Happy Patients</p>
            </div>
            <div>
              <h3>50+</h3>
              <p>Specialties</p>
            </div>
          </div>
        </div>

        <div className="hero-image-area">
          <div className="hero-image">
            <img
              src="https://images.unsplash.com/photo-1551076805-e1869033e561?w=900"
              alt="Healthcare professional in a modern medical facility"
            />
          </div>

          <div className="floating-card doctor-card">
            <div className="floating-icon">
              <ShieldCheck size={23} />
            </div>
            <div>
              <h4>Trusted Healthcare</h4>
              <p>Professional medical care</p>
            </div>
          </div>

          <div className="floating-card appointment-card">
            <div className="appointment-icon">
              <CalendarDays size={22} />
            </div>
            <div>
              <h4>Easy Booking</h4>
              <p>Appointments made simple</p>
            </div>
          </div>
        </div>
      </section>

      {/* Search Section */}
      <section className="search-section">
        <div className="search-heading">
          <h2>Find the Right Doctor</h2>
          <p>Search for specialists and book your appointment.</p>
        </div>

        <div className="search-box">
          <div className="search-field">
            <Search size={21} />
            <div>
              <label>Doctor or Specialty</label>
              <input
                type="text"
                placeholder="Search doctors, specialties..."
                value={searchTerm}
                maxLength={100}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSearch();
                }}
              />
            </div>
          </div>

          <div className="search-field">
            <MapPin size={21} />
            <div>
              <label>Location</label>
              <input
                type="text"
                placeholder="Enter your city"
                value={location}
                maxLength={100}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
          </div>

          <button className="search-btn" onClick={handleSearch}>
            <Search size={18} /> Search
          </button>
        </div>
      </section>

      {/* Specialties */}
      <section className="specialties-section" id="specialties">
        <div className="section-heading">
          <div>
            <span className="section-tag">OUR SERVICES</span>
            <h2>Explore Medical Specialties</h2>
            <p>Expert care across a wide range of medical fields.</p>
          </div>

          <a href="#doctors" className="view-all">
            View All <ArrowRight size={17} />
          </a>
        </div>

        <div className="specialty-grid">
          {specialties.map((item, index) => {
            const Icon = item.icon;

            return (
              <div
                className="specialty-card"
                key={index}
                onClick={() => {
                  setSearchTerm(item.name);
                  handleSearch();
                }}
              >
                <div className="specialty-icon">
                  <Icon size={29} />
                </div>

                <h3>{item.name}</h3>
                <p>{item.doctors}</p>

                <a href="#doctors">
                  Explore <ArrowRight size={15} />
                </a>
              </div>
            );
          })}
        </div>
      </section>

      {/* Doctors */}
      <section className="doctors-section" id="doctors">
        <div className="section-heading">
          <div>
            <span className="section-tag">MEET OUR EXPERTS</span>
            <h2>Our Top Doctors</h2>
            <p>Meet experienced professionals dedicated to your health.</p>
          </div>
        </div>

        {loadingDoctors && (
          <div
            className="doctor-grid"
            aria-label="Loading doctors"
            aria-busy="true"
          >
            {Array.from({ length: 6 }).map((_, index) => (
              <div className="doctor-card" key={index}>
                <div className="doctor-image">
                  <Skeleton height="240px" radius="0" />
                </div>

                <div className="doctor-info">
                  <Skeleton width="130px" height="14px" />

                  <div style={{ marginTop: "18px" }}>
                    <Skeleton width="70%" height="19px" />
                  </div>

                  <div style={{ marginTop: "12px" }}>
                    <Skeleton width="55%" height="14px" />
                  </div>

                  <div style={{ marginTop: "18px" }}>
                    <Skeleton width="65%" height="14px" />
                  </div>

                  <div className="doctor-footer">
                    <div style={{ width: "45%" }}>
                      <Skeleton width="90%" height="12px" />
                      <div style={{ marginTop: "8px" }}>
                        <Skeleton width="65%" height="20px" />
                      </div>
                    </div>

                    <Skeleton width="100px" height="40px" radius="7px" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loadingDoctors && doctorError && (
          <div className="doctor-message">
            <p>{doctorError}</p>
            <button
              className="primary-btn"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        )}

        {!loadingDoctors && !doctorError && (
          <>
            {filteredDoctors.length === 0 ? (
              <div className="doctor-message">
                <p>
                  {doctors.length === 0
                    ? "No doctors are currently available."
                    : "No doctors found matching your search."}
                </p>
              </div>
            ) : (
              <div className="doctor-grid">
                {filteredDoctors.map((doctor) => (
                  <div className="doctor-card" key={doctor._id}>

                    <div className="doctor-image">
                      {doctor.image ? (
                        <img
                          src={doctor.image}
                          alt={doctor.name}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <div className="doctor-placeholder">
                          <Stethoscope size={42} />
                          <span>
                            {doctor.name
                              .replace(/^Dr\.?\s*/i, "")
                              .trim()
                              .split(" ")
                              .map((part) => part[0])
                              .join("")
                              .toUpperCase()}
                          </span>
                        </div>
                      )}

                      <span className="available-label">
                        {doctor.isAvailable ? "Available" : "Unavailable"}
                      </span>
                    </div>

                    <div className="doctor-info">
                      <div className="doctor-rating">
                        <Star size={15} fill="currentColor" />
                        MediCare Doctor
                      </div>

                      {/* Doctor name and bookmark */}
                      <div
                        className="doctor-name-row"
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "10px"
                        }}
                      >
                        <h3>{doctor.name}</h3>

                        <button
                          type="button"
                          onClick={() => toggleBookmark(doctor._id)}
                          aria-label={
                            bookmarks.includes(doctor._id)
                              ? "Remove bookmark"
                              : "Bookmark doctor"
                          }
                          aria-pressed={bookmarks.includes(doctor._id)}
                          title={
                            bookmarks.includes(doctor._id)
                              ? "Remove bookmark"
                              : "Bookmark doctor"
                          }
                          style={{
                            border: "none",
                            background: "transparent",
                            cursor: "pointer",
                            padding: "5px",
                            color: bookmarks.includes(doctor._id)
                              ? "#eab308"
                              : "inherit"
                          }}
                        >
                          <Star
                            size={20}
                            fill={
                              bookmarks.includes(doctor._id)
                                ? "currentColor"
                                : "none"
                            }
                          />
                        </button>
                      </div>

                      <p className="doctor-specialty">
                        {doctor.specialization}
                      </p>

                      <p className="doctor-experience">
                        <Clock size={15} />
                        {doctor.experience} years experience
                      </p>

                      <div className="doctor-footer">
                        <div>
                          <span>Consultation fee</span>
                          <h4>₹{doctor.consultationFee}</h4>
                        </div>

                        <a
                          href={`/book-appointment/${doctor._id}`}
                          className="book-btn"
                        >
                          Book Now
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </section>

      {/* About / CTA */}
      <section className="about-section" id="about">
        <div className="about-icon">
          <Activity size={35} />
        </div>

        <div className="about-content">
          <span>YOUR HEALTH MATTERS</span>
          <h2>Healthcare that puts you first.</h2>

          <p>
            From finding the right specialist to managing your
            appointments, MediCare makes healthcare more accessible
            and convenient.
          </p>
        </div>

        <a href="#doctors" className="about-btn">
          Book Your Visit <ArrowRight size={18} />
        </a>
      </section>

      {/* Footer */}
      <footer className="footer" id="contact">
        <div className="footer-main">
          <div className="footer-brand">
            <a href="#home" className="logo">
              <span className="logo-icon">
                <HeartPulse size={25} />
              </span>
              <span>Medi<span>Care</span></span>
            </a>

            <p>
              Making quality healthcare accessible, simple
              and convenient for everyone.
            </p>
          </div>

          <div className="footer-links">
            <h3>Quick Links</h3>
            <a href="#home">Home</a>
            <a href="#specialties">Specialties</a>
            <a href="#doctors">Find Doctors</a>
            <a href="#about">About Us</a>
          </div>

          <div className="footer-links">
            <h3>Contact Us</h3>
            <p><Phone size={15} /> +91 98765 43210</p>
            <p>support@medicare.example</p>
            <p>Mumbai, Maharashtra, India</p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 MediCare. All rights reserved.</p>
          <p>Designed with care for better healthcare.</p>
        </div>
      </footer>

    </div>
  );
}

function App() {
  return (
    <ToastProvider>
      <ToastContainer />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/book-appointment/:id"
          element={<BookAppointment />}
        />

        <Route
          path="/my-appointments"
          element={<MyAppointments />}
        />

        <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/manage-doctors" element={<ManageDoctors />} />
      </Routes>
    </ToastProvider>
  );
}

export default App;
