import axios from "axios";

// Use environment variable if defined, otherwise use the production URL
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Create an axios instance with the base URL for the API
const API = axios.create({
  baseURL: BASE_URL + "/api", // Add /api prefix here
  timeout: 120000, // 120 seconds timeout for long operations like promotion
});

// Add a request interceptor to automatically add authentication token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add a response interceptor to handle errors globally
API.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle errors silently in production
    if (error.response) {
      // Handle session expiry or unauthorized errors (401)
      if (error.response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/"; // Redirect to login page
      }
    } else if (error.request) {
      // If using localhost and got connection refused, try the production URL as fallback
      if (API.defaults.baseURL === "http://localhost:3000") {
        API.defaults.baseURL = PROD_API_URL;
        // Recreate the request that just failed
        return API(error.config);
      }
    }

    return Promise.reject(error);
  }
);

export default API;
