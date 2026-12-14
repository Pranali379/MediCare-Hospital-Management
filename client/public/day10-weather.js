
// ========================================
// MediCare Day 10 - Weather Dashboard
// External API integration using Fetch API
// ========================================

const form = document.getElementById("weather-form");
const cityInput = document.getElementById("city-input");
const searchButton = document.getElementById("search-button");
const refreshButton = document.getElementById("refresh-button");

const locationName = document.getElementById("location-name");
const locationDetails = document.getElementById("location-details");
const statusMessage = document.getElementById("status-message");
const weatherCards = document.getElementById("weather-cards");

const apiTimeElement = document.getElementById("api-time");
const renderTimeElement = document.getElementById("render-time");
const totalTimeElement = document.getElementById("total-time");

// API settings
const CONFIG = window.MEDICARE_DAY10_CONFIG || {};

const GEOCODING_API =
  CONFIG.geocodingApi ||
  "https://geocoding-api.open-meteo.com/v1/search";

const FORECAST_API =
  CONFIG.forecastApi ||
  "https://api.open-meteo.com/v1/forecast";

const REQUEST_TIMEOUT = Number(CONFIG.requestTimeout) || 15000;

let lastSearchedCity = "";
let activeController = null;
let requestId = 0;

// Weather code descriptions from Open-Meteo
function getWeatherInfo(code) {
  const weatherCodes = {
    0: { description: "Clear Sky", icon: "☀️" },
    1: { description: "Mainly Clear", icon: "🌤️" },
    2: { description: "Partly Cloudy", icon: "⛅" },
    3: { description: "Overcast", icon: "☁️" },
    45: { description: "Foggy", icon: "🌫️" },
    48: { description: "Rime Fog", icon: "🌫️" },
    51: { description: "Light Drizzle", icon: "🌦️" },
    53: { description: "Moderate Drizzle", icon: "🌦️" },
    55: { description: "Dense Drizzle", icon: "🌧️" },
    61: { description: "Slight Rain", icon: "🌧️" },
    63: { description: "Moderate Rain", icon: "🌧️" },
    65: { description: "Heavy Rain", icon: "⛈️" },
    71: { description: "Slight Snow", icon: "🌨️" },
    73: { description: "Moderate Snow", icon: "❄️" },
    75: { description: "Heavy Snow", icon: "❄️" },
    80: { description: "Rain Showers", icon: "🌦️" },
    81: { description: "Moderate Showers", icon: "🌧️" },
    82: { description: "Violent Showers", icon: "⛈️" },
    95: { description: "Thunderstorm", icon: "⛈️" },
    96: { description: "Thunderstorm with Hail", icon: "⛈️" },
    99: { description: "Heavy Thunderstorm", icon: "⛈️" }
  };

  return weatherCodes[code] || {
    description: "Weather Unavailable",
    icon: "🌡️"
  };
}

// Display status messages safely
function showStatus(message, type = "info") {
  statusMessage.textContent = message;
  statusMessage.className = "status-message";

  if (type === "error") {
    statusMessage.classList.add("error");
  } else if (type === "success") {
    statusMessage.classList.add("success");
  }
}

// Reset performance measurements
function resetPerformance() {
  apiTimeElement.textContent = "--";
  renderTimeElement.textContent = "--";
  totalTimeElement.textContent = "--";
}

// Fetch JSON with error checking
async function fetchJson(url, signal) {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`API request failed (HTTP ${response.status}).`);
  }

  return await response.json();
}

// Find city coordinates
async function getCityCoordinates(city, signal) {
  const url =
    `${GEOCODING_API}?name=${encodeURIComponent(city)}` +
    "&count=1&language=en&format=json";

  const data = await fetchJson(url, signal);

  if (!data.results || data.results.length === 0) {
    throw new Error("City not found. Please enter a valid city name.");
  }

  const result = data.results[0];

  if (
    typeof result.latitude !== "number" ||
    typeof result.longitude !== "number"
  ) {
    throw new Error("Location coordinates are unavailable.");
  }

  return result;
}

// Get seven-day forecast
async function getWeatherForecast(latitude, longitude, signal) {
  const url =
    `${FORECAST_API}?latitude=${latitude}` +
    `&longitude=${longitude}` +
    "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max" +
    "&timezone=auto&forecast_days=7";

  const data = await fetchJson(url, signal);

  if (
    !data.daily ||
    !Array.isArray(data.daily.time) ||
    data.daily.time.length === 0
  ) {
    throw new Error("No weather forecast data is available.");
  }

  return data;
}

// Format date for weather cards
function formatDate(dateString) {
  const date = new Date(`${dateString}T12:00:00`);

  return date.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short"
  });
}

// Create one weather card safely
function createWeatherCard(daily, index) {
  const card = document.createElement("article");
  card.className = "weather-card";

  const date = daily.time[index];
  const weather = getWeatherInfo(daily.weather_code[index]);

  const maxTemp = daily.temperature_2m_max[index];
  const minTemp = daily.temperature_2m_min[index];
  const rainChance = daily.precipitation_probability_max?.[index];

  const heading = document.createElement("h4");
  heading.textContent = formatDate(date);

  const icon = document.createElement("div");
  icon.className = "weather-icon";
  icon.textContent = weather.icon;

  const description = document.createElement("p");
  description.className = "weather-description";
  description.textContent = weather.description;

  const temperature = document.createElement("p");
  temperature.className = "temperature";
  temperature.textContent =
    typeof maxTemp === "number" ? `${Math.round(maxTemp)}°C` : "--";

  const range = document.createElement("p");
  range.className = "temperature-range";
  range.textContent =
    typeof minTemp === "number" ? `Low: ${Math.round(minTemp)}°C` : "Low: --";

  const rain = document.createElement("p");
  rain.className = "rain-chance";
  rain.textContent =
    typeof rainChance === "number"
      ? `Rain chance: ${rainChance}%`
      : "Rain chance: --";

  card.append(
    heading,
    icon,
    description,
    temperature,
    range,
    rain
  );

  return card;
}

// Render all weather cards
function renderWeatherCards(data) {
  const renderStart = performance.now();

  weatherCards.replaceChildren();

  const daily = data.daily;

  const availableDays = Math.min(
    daily.time.length,
    daily.weather_code?.length || 0,
    daily.temperature_2m_max?.length || 0,
    daily.temperature_2m_min?.length || 0
  );

  if (availableDays === 0) {
    throw new Error("Forecast data is incomplete.");
  }

  for (let index = 0; index < availableDays; index++) {
    const card = createWeatherCard(daily, index);
    weatherCards.appendChild(card);
  }

  const renderEnd = performance.now();

  renderTimeElement.textContent =
    `${(renderEnd - renderStart).toFixed(2)} ms`;
}

// Main asynchronous weather operation
async function searchWeather(city) {
  const cleanCity = city.trim();

  if (!cleanCity) {
    showStatus("Please enter a city name.", "error");
    return;
  }

  if (cleanCity.length > 60) {
    showStatus("City name cannot exceed 60 characters.", "error");
    return;
  }

  if (!/^[\p{L}\p{M} .'-]+$/u.test(cleanCity)) {
    showStatus("Please enter a valid city name.", "error");
    return;
  }

  // Cancel an earlier request if the user searches again
  if (activeController) {
    activeController.abort();
  }

  const controller = new AbortController();
  activeController = controller;

  const currentRequestId = ++requestId;

  const timeoutId = setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT
  );

  const operationStart = performance.now();

  searchButton.disabled = true;
  refreshButton.disabled = true;

  resetPerformance();
  weatherCards.replaceChildren();

  showStatus("Loading weather information... Please wait.");

  try {
    const apiStart = performance.now();

    // Step 1: Get city coordinates
    const cityData = await getCityCoordinates(
      cleanCity,
      controller.signal
    );

    // Step 2: Get weather forecast
    const forecast = await getWeatherForecast(
      cityData.latitude,
      cityData.longitude,
      controller.signal
    );

    const apiEnd = performance.now();

    if (currentRequestId !== requestId) return;

    apiTimeElement.textContent =
      `${(apiEnd - apiStart).toFixed(2)} ms`;

    // Step 3: Display location information
    locationName.textContent =
      `${cityData.name}, ${cityData.country || ""}`;

    locationDetails.textContent = [
      cityData.admin1,
      cityData.country
    ].filter(Boolean).join(", ");

    // Step 4: Render forecast cards
    renderWeatherCards(forecast);

    const operationEnd = performance.now();

    totalTimeElement.textContent =
      `${(operationEnd - operationStart).toFixed(2)} ms`;

    lastSearchedCity = cleanCity;

    showStatus(
      `Successfully loaded the 7-day forecast for ${cityData.name}.`,
      "success"
    );

  } catch (error) {
    if (currentRequestId !== requestId) return;

    weatherCards.replaceChildren();

    if (error.name === "AbortError") {
      showStatus(
        "The request timed out or was cancelled. Please try again.",
        "error"
      );
    } else {
      showStatus(error.message || "Unable to load weather data.", "error");
    }

  } finally {
    clearTimeout(timeoutId);

    if (currentRequestId === requestId) {
      searchButton.disabled = false;
      refreshButton.disabled = false;
      activeController = null;
    }
  }
}

// Search form submission
form.addEventListener("submit", (event) => {
  event.preventDefault();
  searchWeather(cityInput.value);
});

// Refresh the previous city's forecast
refreshButton.addEventListener("click", () => {
  if (lastSearchedCity) {
    searchWeather(lastSearchedCity);
  } else if (cityInput.value.trim()) {
    searchWeather(cityInput.value);
  } else {
    showStatus("Please search for a city first.", "error");
  }
});

// Initial page message
showStatus("Enter a city to get the latest 7-day forecast.");

console.log("MediCare Day 10 Weather Dashboard initialized.");
