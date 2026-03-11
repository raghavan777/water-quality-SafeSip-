import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// Global CSS
import "./index.css"; // Tailwind base


// Main App
import App from "./App.jsx";

// Create root container
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
