// client/src/utils/storage.js

// Save data in LocalStorage
export const saveToStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error("LocalStorage save failed:", error);
    return false;
  }
};

// Read data from LocalStorage
export const getFromStorage = (key, fallback = null) => {
  try {
    const value = localStorage.getItem(key);

    if (value === null) return fallback;

    return JSON.parse(value);
  } catch (error) {
    console.error("LocalStorage read failed:", error);
    return fallback;
  }
};

// Save temporary data in SessionStorage
export const saveToSession = (key, value) => {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error("SessionStorage save failed:", error);
    return false;
  }
};

// Read temporary data from SessionStorage
export const getFromSession = (key, fallback = null) => {
  try {
    const value = sessionStorage.getItem(key);

    if (value === null) return fallback;

    return JSON.parse(value);
  } catch (error) {
    console.error("SessionStorage read failed:", error);
    return fallback;
  }
};

// Remove stored data
export const removeFromStorage = (key) => {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error("LocalStorage remove failed:", error);
  }
};

export const removeFromSession = (key) => {
  try {
    sessionStorage.removeItem(key);
  } catch (error) {
    console.error("SessionStorage remove failed:", error);
  }
};