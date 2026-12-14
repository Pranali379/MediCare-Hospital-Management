
/* ==========================================
   MediCare - Day 9 Vanilla JS Dashboard
   No external libraries or frameworks
========================================== */

// Change this URL if your backend uses another port.
const API_BASE_URL =
  window.MEDICARE_API_BASE_URL || "http://localhost:5000/api";

const APPOINTMENTS_API = `${API_BASE_URL}/appointments/admin/all`;

const MAX_SEARCH_LENGTH = 100;

// DOM elements
const totalCount = document.getElementById("totalCount");
const pendingCount = document.getElementById("pendingCount");
const confirmedCount = document.getElementById("confirmedCount");
const completedCount = document.getElementById("completedCount");

const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const doctorFilter = document.getElementById("doctorFilter");

const refreshBtn = document.getElementById("refreshBtn");
const clearFiltersBtn = document.getElementById("clearFilters");

const appointmentTableBody = document.getElementById(
  "appointmentTableBody"
);

const resultCount = document.getElementById("resultCount");
const performanceInfo = document.getElementById("performanceInfo");

// Optional status-message elements.
// These are used if they exist in your HTML.
const loadingMessage = document.getElementById("loadingMessage");
const errorMessage = document.getElementById("errorMessage");
const emptyMessage = document.getElementById("emptyMessage");

// Dashboard data
let appointments = [];
let requestNumber = 0;

// ==========================================
// Utility functions
// ==========================================

function getElementText(value, fallback = "N/A") {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }

  return String(value);
}

function normalizeStatus(status) {
  return String(status || "").trim().toLowerCase();
}

function formatDate(dateValue) {
  if (!dateValue) return "N/A";

  const datePart = String(dateValue).split("T")[0];
  const parts = datePart.split("-");

  if (parts.length !== 3) {
    return getElementText(dateValue);
  }

  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function createCell(value, className = "") {
  const cell = document.createElement("td");

  cell.textContent = getElementText(value);

  if (className) {
    cell.className = className;
  }

  return cell;
}

function showMessage(element, message) {
  if (!element) return;

  element.textContent = message;
  element.hidden = false;
}

function hideMessage(element) {
  if (!element) return;

  element.hidden = true;
}

function setLoading(isLoading) {
  if (refreshBtn) {
    refreshBtn.disabled = isLoading;
    refreshBtn.textContent = isLoading ? "Loading..." : "↻ Refresh";
  }

  if (loadingMessage) {
    loadingMessage.hidden = !isLoading;
  }
}

// ==========================================
// Fetch appointments from backend
// ==========================================

async function fetchAppointments() {
  const currentRequest = ++requestNumber;

  const token = localStorage.getItem("medicare_token");
  const savedUser = localStorage.getItem("medicare_user");

  if (!token) {
    showMessage(
      errorMessage,
      "Please log in as an admin through the MediCare application first."
    );

    appointmentTableBody.replaceChildren();
    return;
  }

  // Verify the logged-in user's role.
  try {
    const user = savedUser ? JSON.parse(savedUser) : null;

    if (!user || user.role !== "admin") {
      showMessage(
        errorMessage,
        "Admin access is required to view all appointments."
      );

      appointmentTableBody.replaceChildren();
      return;
    }
  } catch {
    showMessage(
      errorMessage,
      "Unable to verify your login session. Please log in again."
    );

    appointmentTableBody.replaceChildren();
    return;
  }

  hideMessage(errorMessage);
  hideMessage(emptyMessage);
  setLoading(true);

  try {
    const response = await fetch(APPOINTMENTS_API, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      }
    });

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        throw new Error(
          "Your session is invalid or you do not have admin permission. Please log in again."
        );
      }

      throw new Error(
        `Unable to fetch appointments. Server returned ${response.status}.`
      );
    }

    const data = await response.json();

    if (!data.success || !Array.isArray(data.appointments)) {
      throw new Error("The server returned an unexpected response.");
    }

    // Ignore outdated requests.
    if (currentRequest !== requestNumber) return;

    appointments = data.appointments;

    populateDoctorFilter();
    updateDashboard();

  } catch (error) {
    if (currentRequest !== requestNumber) return;

    appointments = [];

    updateDashboard();

    showMessage(
      errorMessage,
      error.message || "Something went wrong while loading appointments."
    );

    console.error("Dashboard error:", error);

  } finally {
    if (currentRequest === requestNumber) {
      setLoading(false);
    }
  }
}

// ==========================================
// Populate doctor dropdown dynamically
// ==========================================

function populateDoctorFilter() {
  if (!doctorFilter) return;

  const selectedDoctor = doctorFilter.value;

  const doctors = [
    ...new Set(
      appointments
        .map((appointment) => appointment.doctor?.name)
        .filter(Boolean)
    )
  ];

  doctorFilter.replaceChildren();

  const allOption = document.createElement("option");
  allOption.value = "all";
  allOption.textContent = "All Doctors";

  doctorFilter.appendChild(allOption);

  doctors.sort().forEach((doctorName) => {
    const option = document.createElement("option");

    option.value = doctorName;
    option.textContent = doctorName;

    doctorFilter.appendChild(option);
  });

  doctorFilter.value = doctors.includes(selectedDoctor)
    ? selectedDoctor
    : "all";
}

// ==========================================
// Filter appointments in real time
// ==========================================

function getFilteredAppointments() {
  const searchTerm = searchInput
    ? searchInput.value.trim().toLowerCase().slice(0, MAX_SEARCH_LENGTH)
    : "";

  const selectedStatus = statusFilter
    ? statusFilter.value.toLowerCase()
    : "all";

  const selectedDoctor = doctorFilter
    ? doctorFilter.value
    : "all";

  return appointments.filter((appointment) => {
    const patientName = String(
      appointment.patient?.name || ""
    ).toLowerCase();

    const doctorName = String(
      appointment.doctor?.name || ""
    ).toLowerCase();

    const matchesSearch =
      !searchTerm ||
      patientName.includes(searchTerm) ||
      doctorName.includes(searchTerm);

    const matchesStatus =
      selectedStatus === "all" ||
      normalizeStatus(appointment.status) === selectedStatus;

    const matchesDoctor =
      selectedDoctor === "all" ||
      appointment.doctor?.name === selectedDoctor;

    return matchesSearch && matchesStatus && matchesDoctor;
  });
}

// ==========================================
// Update dashboard statistics
// ==========================================

function updateStatistics() {
  const total = appointments.length;

  const pending = appointments.filter(
    (item) => normalizeStatus(item.status) === "pending"
  ).length;

  const confirmed = appointments.filter(
    (item) => normalizeStatus(item.status) === "confirmed"
  ).length;

  const completed = appointments.filter(
    (item) => normalizeStatus(item.status) === "completed"
  ).length;

  if (totalCount) totalCount.textContent = total;
  if (pendingCount) pendingCount.textContent = pending;
  if (confirmedCount) confirmedCount.textContent = confirmed;
  if (completedCount) completedCount.textContent = completed;
}

// ==========================================
// Render appointment table safely
// ==========================================

function renderAppointments(filteredAppointments) {
  const fragment = document.createDocumentFragment();

  filteredAppointments.forEach((appointment) => {
    const row = document.createElement("tr");

    const patientName = appointment.patient?.name;
    const patientEmail = appointment.patient?.email;

    const doctorName = appointment.doctor?.name;
    const specialization = appointment.doctor?.specialization;

    const date = formatDate(appointment.appointmentDate);
    const time = appointment.appointmentTime;

    const status = getElementText(appointment.status, "Unknown");
    const statusClass = normalizeStatus(appointment.status);

    row.appendChild(createCell(patientName));
    row.appendChild(createCell(patientEmail));
    row.appendChild(createCell(doctorName));
    row.appendChild(createCell(specialization));
    row.appendChild(createCell(date));
    row.appendChild(createCell(time));

    const statusCell = document.createElement("td");
    const statusBadge = document.createElement("span");

    statusBadge.textContent = status;
    statusBadge.className = `status-badge ${statusClass}`;

    statusCell.appendChild(statusBadge);
    row.appendChild(statusCell);

    fragment.appendChild(row);
  });

  appointmentTableBody.replaceChildren(fragment);

  if (resultCount) {
    resultCount.textContent =
      `Showing ${filteredAppointments.length} of ${appointments.length} appointments`;
  }

  if (filteredAppointments.length === 0 && appointments.length > 0) {
    showMessage(emptyMessage, "No appointments match your filters.");
  } else if (appointments.length === 0) {
    showMessage(emptyMessage, "No appointments available.");
  } else {
    hideMessage(emptyMessage);
  }
}

// ==========================================
// Main dashboard update
// ==========================================

function updateDashboard() {
  const startTime = performance.now();

  updateStatistics();

  const filteredAppointments = getFilteredAppointments();

  renderAppointments(filteredAppointments);

  const endTime = performance.now();
  const duration = (endTime - startTime).toFixed(2);

  if (performanceInfo) {
    performanceInfo.textContent =
      `Filtering and rendering completed in ${duration} ms`;
  }
}

// ==========================================
// Clear all filters
// ==========================================

function clearAllFilters() {
  if (searchInput) searchInput.value = "";

  if (statusFilter) statusFilter.value = "all";

  if (doctorFilter) doctorFilter.value = "all";

  updateDashboard();
}

// ==========================================
// Event listeners
// ==========================================

// Live search with input validation.
if (searchInput) {
  searchInput.addEventListener("input", () => {
    if (searchInput.value.length > MAX_SEARCH_LENGTH) {
      searchInput.value = searchInput.value.slice(
        0,
        MAX_SEARCH_LENGTH
      );
    }

    updateDashboard();
  });
}

if (statusFilter) {
  statusFilter.addEventListener("change", updateDashboard);
}

if (doctorFilter) {
  doctorFilter.addEventListener("change", updateDashboard);
}

if (refreshBtn) {
  refreshBtn.addEventListener("click", fetchAppointments);
}

if (clearFiltersBtn) {
  clearFiltersBtn.addEventListener("click", clearAllFilters);
}

// ==========================================
// Start dashboard
// ==========================================

fetchAppointments();
