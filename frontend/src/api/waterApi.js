import axios from "axios";

// Create an Axios instance
const API = axios.create({
  baseURL: "http://127.0.0.1:8000", // Backend URL
  headers: {
    "Content-Type": "application/json",
  },
});

// Get the latest water reading
export const getLiveReading = async () => {
  try {
    const response = await API.get("/readings/latest");
    return response.data; // Return the JSON data directly
  } catch (error) {
    console.error("Error fetching live reading:", error);
    throw error;
  }
};