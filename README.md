## Day 9 – Interactive Hospital Appointment Dashboard (Vanilla JavaScript)

### Project Overview

An interactive hospital appointment dashboard built using pure HTML, CSS, and Vanilla JavaScript. It retrieves real appointment data from the MediCare backend and allows administrators to search, filter, and monitor appointments dynamically.

### Features

- Fetches real appointment records from the backend API.
- Displays total, pending, confirmed, and completed appointment statistics.
- Real-time search by patient or doctor name.
- Filters appointments by status and doctor.
- Dynamically populates the doctor filter.
- Clear Filters and Refresh functionality.
- Loading, error, and empty-result handling.
- Input validation with a maximum search length of 100 characters.
- Safe DOM rendering using `textContent` and DOM methods.
- Uses the existing MediCare admin authentication session.
- Measures filtering and rendering performance using `performance.now()`.

### Technologies Used

- HTML5
- CSS3
- Vanilla JavaScript
- Fetch API
- Express.js
- MongoDB
- Browser Local Storage

No external JavaScript libraries or frameworks are used in the Day 9 dashboard.

### Project Location

```text
client/
└── public/
    ├── day9-dashboard.html
    ├── day9-dashboard.css
    └── day9-dashboard.js
```

### How to Run

1. Start the MediCare backend:

```bash
cd server
npm run dev
```

2. Start the frontend:

```bash
cd client
npm run dev
```

3. Log in to the MediCare application using an administrator account.

4. Open the dashboard:

```text
http://localhost:5173/day9-dashboard.html
```

The backend API endpoint used is:

```text
GET /api/appointments/admin/all
```

The dashboard uses the existing `medicare_token` stored in browser Local Storage. Never commit authentication tokens or secret keys to GitHub.

### Testing

| Test Case | Expected Result | Result |
|---|---|---|
| Load appointments | Display appointment records | Passed |
| Search patient name | Matching records displayed | Passed |
| Search doctor name | Matching records displayed | Passed |
| Filter by status | Matching status displayed | Passed |
| Filter by doctor | Matching doctor's records displayed | Passed |
| Clear filters | All records displayed | Passed |
| Refresh dashboard | Fetch latest records | Passed |
| Search with no matches | Empty-result message | Passed |
| Empty search | All records displayed | Passed |
| Search over 100 characters | Input limited to 100 | Passed |
| Backend unavailable | Error message displayed | Passed |

### Sample Dashboard Data

The dashboard was tested with three appointment records.

| Metric | Observed Value |
|---|---:|
| Total appointments | 3 |
| Pending | 1 |
| Confirmed | 0 |
| Completed | 1 |
| Cancelled | 1 |

### Performance Measurement

Performance is measured using the browser's `performance.now()` API.

- Sample filtering and rendering time: **0.90 ms**
- Measurement includes dashboard statistics, filtering, and table rendering.
- Actual timings may vary depending on device performance and dataset size.

### Design Notes

- Used a separate HTML page to satisfy the Vanilla JavaScript requirement without modifying the existing React application.
- Used event listeners for real-time interactions.
- Used array filtering for dynamic data processing.
- Used DOM creation methods and `textContent` to safely display API data.
- Reused existing backend authentication and authorization.
- Kept the dashboard responsive and simple to navigate.

### Future Improvements

- Add pagination for large appointment datasets.
- Add an appointment status summary chart.
- Add export functionality for appointment records.
- Improve accessibility and keyboard navigation.


---

# Day 10 - Asynchronous Fetch Operations

## Project: MediCare Weather Forecast Dashboard

### Overview
Integrated a real-time weather forecast dashboard into the MediCare Hospital Appointment Booking System using the free Open-Meteo public API.

The dashboard helps users check weather conditions before planning a hospital visit.

### Features
- Integrated Open-Meteo Geocoding API to retrieve city coordinates.
- Integrated Open-Meteo Forecast API to retrieve a 7-day forecast.
- Used JavaScript async/await and Fetch API.
- Dynamic weather cards displaying:
  - Date and day
  - Weather conditions
  - Maximum and minimum temperatures
  - Rain probability
- City search with input validation.
- Refresh forecast functionality.
- Loading, success, and error messages.
- Request cancellation and timeout handling.
- Safe DOM rendering using createElement and textContent.
- Performance measurement using performance.now().
- Responsive design for mobile and desktop.

### Performance Measurements

Observed during local testing:

| Metric | Measured Time |
|---|---:|
| API response time | 550.70 ms |
| Card rendering time | 1.70 ms |
| Total operation time | 553.00 ms |

Note: These are sample measurements from one local test run. Actual timings vary depending on network conditions and API response time.

### Technologies Used
- HTML5
- CSS3
- JavaScript (ES6+)
- Fetch API
- Open-Meteo Geocoding API
- Open-Meteo Weather Forecast API

### Design Notes
- Used async/await for readable asynchronous operations.
- Separated geocoding, forecast fetching, and rendering into functions.
- Used AbortController to cancel outdated requests and handle timeouts.
- Used safe DOM methods to avoid inserting untrusted API content as HTML.
- Kept API endpoint settings configurable outside the main JavaScript logic.

### Testing Checklist
- [ ] Valid city search
- [ ] Different city search
- [ ] Invalid city handling
- [ ] Empty input validation
- [ ] Special character validation
- [ ] Refresh forecast
- [ ] Network/API failure handling
- [ ] Request timeout handling
- [ ] Responsive layout
- [ ] Performance measurements recorded

### Running the Dashboard
Start the existing Vite development server and visit:

http://localhost:5173/day10-weather.html

Weather API documentation:
- https://open-meteo.com/
- https://open-meteo.com/en/docs
- https://open-meteo.com/en/docs/geocoding-api

Security: Backend dependency audit completed with zero reported vulnerabilities. Mongoose and MongoDB driver dependencies were updated and application functionality was retested.