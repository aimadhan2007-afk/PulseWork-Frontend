// One Axios instance used by the whole app.
// withCredentials: true makes the browser send the HttpOnly JWT cookie.
import axios from "axios";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const api = axios.create({
  baseURL: `${API_URL}/api`,
  withCredentials: true,
});

// If the session expired (401) on a normal request, tell the app to log the user out.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || "";
    if (error.response?.status === 401 && !url.startsWith("/auth/")) {
      window.dispatchEvent(new Event("auth:expired"));
    }
    return Promise.reject(error);
  }
);

// Turns any error into a message we can show on screen
export const getErrorMessage = (error) =>
  error.response?.data?.message || (error.request ? "Cannot reach the server" : "Something went wrong");

export default api;
