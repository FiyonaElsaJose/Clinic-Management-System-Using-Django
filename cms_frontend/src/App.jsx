import React, { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import { authAPI } from "./services/api";

import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import Footer from "./components/Footer";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Staff from "./pages/Staff";
import Doctors from "./pages/Doctors";
import Patients from "./pages/Patients";
import Appointments from "./pages/Appointments";
import Billing from "./pages/Billing";
import Medicine from "./pages/Medicine";
import Prescriptions from "./pages/Prescriptions";
import LabTests from "./pages/LabTests";
import Analytics from "./pages/Analytics";

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");
  const [darkMode, setDarkMode] = useState(true);
  const [time, setTime] = useState(new Date().toLocaleTimeString());

  // Check for active session on load
  useEffect(() => {
    const savedToken = localStorage.getItem("novacare_token");
    const savedUser = localStorage.getItem("novacare_user");
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }

    const handleLogout = () => {
      setUser(null);
      setToken("");
    };

    window.addEventListener("auth-logout", handleLogout);
    return () => window.removeEventListener("auth-logout", handleLogout);
  }, []);

  // Sync dark/light theme
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  // Digital clock
  useEffect(() => {
    const interval = setInterval(() => {
      setTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleLoginSuccess = (userData, userToken) => {
    setUser(userData);
    setToken(userToken);
  };

  const handleLogout = () => {
    authAPI.logout();
    setUser(null);
    setToken("");
  };

  if (!user) {
    return (
      <Login
        onLoginSuccess={handleLoginSuccess}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        time={time}
      />
    );
  }

  return (
    <div className="app-layout">
      {/* Glow Bubbles underneath panels */}
      <div className="glow-bubble glow-blue"></div>
      <div className="glow-bubble glow-cyan"></div>

      {/* Sidebar Navigation */}
      <Sidebar user={user} onLogout={handleLogout} />

      {/* Main Content Workspace */}
      <div
        style={{
          flex: 1,
          padding: "30px",
          display: "flex",
          flexDirection: "column",
          gap: "25px",
          minWidth: 0,
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Modern Topbar */}
        <Topbar
          user={user}
          time={time}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
        />

        {/* Content routing based on workspace panels */}
        <div
          className="fade-in"
          style={{ display: "flex", flexDirection: "column", gap: "30px" }}
        >
          <Routes>
            <Route path="/" element={<Dashboard user={user} />} />
            {user.role === "admin" && (
              <>
                <Route path="/staff" element={<Staff />} />
                <Route path="/doctor-management" element={<Doctors />} />
                <Route path="/medicine" element={<Medicine />} />
              </>
            )}
            {(user.role === "receptionist" ||
              user.role === "admin" ||
              user.role === "doctor") && (
              <>
                <Route path="/patients" element={<Patients user={user} />} />
                <Route
                  path="/appointments"
                  element={<Appointments user={user} />}
                />
              </>
            )}
            {(user.role === "receptionist" || user.role === "admin") && (
              <Route path="/billing" element={<Billing />} />
            )}
            {user.role === "pharmacist" && (
              <>
                <Route path="/medicine" element={<Medicine />} />
                <Route path="/prescriptions" element={<Prescriptions />} />
              </>
            )}
            {user.role === "lab_tech" && (
              <Route path="/lab-tests" element={<LabTests />} />
            )}
            <Route path="/analytics" element={<Analytics />} />
            <Route path="*" element={<Dashboard user={user} />} />
          </Routes>
        </div>

        {/* Global Footer */}
        <Footer />
      </div>
    </div>
  );
}

export default App;
