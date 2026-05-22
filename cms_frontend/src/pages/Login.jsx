import React, { useState } from "react";
import { authAPI } from "../services/api";

function Login({ onLoginSuccess, darkMode, setDarkMode, time }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      setError("Please fill in all credentials.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const data = await authAPI.login(username, password);
      onLoginSuccess(data.user, data.token);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          "Invalid username or password. Check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        background: "#030712",
        color: "#f8fafc",
        fontFamily: "'Outfit', sans-serif",
        overflow: "hidden",
      }}
    >
      {/* LEFT COLUMN: DIAGNOSTIC COCKPIT & CLINICAL MONITOR */}
      <div
        style={{
          flex: 1.2,
          backgroundColor: "#070a13",
          borderRight: "1px solid #1e293b",
          padding: "45px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Architectural Neon Grid lines (drawn manually with absolute elements for extreme high-end feel) */}
        <div
          style={{
            position: "absolute",
            top: "10%",
            left: "0",
            right: "0",
            height: "1px",
            background: "linear-gradient(90deg, transparent, rgba(99, 102, 241, 0.15), transparent)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "0",
            bottom: "0",
            left: "25%",
            width: "1px",
            background: "linear-gradient(180deg, transparent, rgba(6, 182, 212, 0.15), transparent)",
          }}
        />

        {/* Top Header - Brand */}
        <div style={{ display: "flex", alignItems: "center", gap: "15px", zIndex: 2 }}>
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "12px",
              background: "linear-gradient(135deg, #6366f1, #06b6d4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: "900",
              fontSize: "20px",
              color: "#ffffff",
              boxShadow: "0 0 20px rgba(99, 102, 241, 0.3)",
            }}
          >
            M
          </div>
          <div>
            <h2
              style={{
                fontSize: "20px",
                fontWeight: "800",
                letterSpacing: "0.5px",
                color: "#ffffff",
                margin: 0,
              }}
            >
              MEDISPHERE NEXUS
            </h2>
            <span
              style={{
                fontSize: "11px",
                color: "#6366f1",
                fontWeight: "700",
                letterSpacing: "1.5px",
                textTransform: "uppercase",
              }}
            >
              Clinical Control Workspace
            </span>
          </div>
        </div>

        {/* Diagnostic Cockpit Main Display */}
        <div style={{ zIndex: 2, margin: "40px 0" }}>
          <div
            style={{
              border: "1px solid #1e293b",
              borderRadius: "16px",
              backgroundColor: "#020617",
              padding: "30px",
              boxShadow: "0 20px 40px rgba(0, 0, 0, 0.4)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: "1px solid #1e293b",
                paddingBottom: "15px",
                marginBottom: "20px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span
                  style={{
                    width: "8px",
                    height: "8px",
                    borderRadius: "50%",
                    backgroundColor: "#10b981",
                    display: "inline-block",
                    boxShadow: "0 0 8px #10b981",
                  }}
                />
                <span style={{ fontSize: "12px", fontFamily: "monospace", color: "#10b981", fontWeight: "700" }}>
                  SYSTEM_INTEGRITY: SECURE
                </span>
              </div>
              <span style={{ fontSize: "11px", fontFamily: "monospace", color: "#64748b" }}>
                NODE: 127.0.0.1:8080
              </span>
            </div>

            {/* Diagnostic stats grid */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
              <div
                style={{
                  backgroundColor: "#0b0f19",
                  border: "1px solid #1e293b",
                  borderRadius: "10px",
                  padding: "15px",
                }}
              >
                <div style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase", fontWeight: "700" }}>
                  Security Interface
                </div>
                <div style={{ fontSize: "18px", fontWeight: "800", color: "#ffffff", marginTop: "5px" }}>
                  Token Decryption
                </div>
                <div style={{ fontSize: "11px", color: "#10b981", fontFamily: "monospace", marginTop: "5px" }}>
                  Active and listening
                </div>
              </div>

              <div
                style={{
                  backgroundColor: "#0b0f19",
                  border: "1px solid #1e293b",
                  borderRadius: "10px",
                  padding: "15px",
                }}
              >
                <div style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase", fontWeight: "700" }}>
                  Desks Deployed
                </div>
                <div style={{ fontSize: "18px", fontWeight: "800", color: "#ffffff", marginTop: "5px" }}>
                  5 Workspaces
                </div>
                <div style={{ fontSize: "11px", color: "#06b6d4", fontFamily: "monospace", marginTop: "5px" }}>
                  Admin, Doctor, Recep, Pharm, Lab
                </div>
              </div>
            </div>

            {/* Simulated server logs */}
            <div
              style={{
                marginTop: "20px",
                backgroundColor: "#030712",
                border: "1px solid #1e293b",
                borderRadius: "10px",
                padding: "15px",
                fontFamily: "monospace",
                fontSize: "11px",
                color: "#64748b",
                display: "flex",
                flexDirection: "column",
                gap: "6px",
              }}
            >
              <div style={{ color: "#34d399" }}>&gt; init_clinical_pipeline ... SUCCESS</div>
              <div>&gt; mapping endpoints ... OK</div>
              <div>&gt; session authorization ... STANDBY FOR SIGNIN</div>
            </div>
          </div>
        </div>

        {/* Footer info inside column */}
        <div
          style={{
            zIndex: 2,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "12px",
            color: "#475569",
            fontWeight: "600",
          }}
        >
          <span>Medisphere Clinic Network v4.8</span>
          <div style={{ display: "flex", gap: "15px" }}>
            <span>Privacy</span>
            <span>Security</span>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: PREMIUM MINIMALIST FORM */}
      <div
        style={{
          flex: 1,
          backgroundColor: "#020617",
          padding: "45px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          position: "relative",
        }}
      >
        <div style={{ width: "100%", maxWidth: "400px" }}>
          {/* Header */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "35px",
            }}
          >
            <div>
              <span
                style={{
                  fontSize: "11px",
                  color: "#06b6d4",
                  fontWeight: "800",
                  letterSpacing: "1.5px",
                  textTransform: "uppercase",
                }}
              >
                Access Control
              </span>
              <h1
                style={{
                  fontSize: "32px",
                  fontWeight: "800",
                  color: "#ffffff",
                  margin: "5px 0 0 0",
                  letterSpacing: "-0.5px",
                }}
              >
                Sign In
              </h1>
            </div>
            <button
              onClick={() => setDarkMode(!darkMode)}
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                border: "1px solid #1e293b",
                backgroundColor: "#0f172a",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#94a3b8",
                fontSize: "12px",
                fontWeight: "700",
                transition: "0.3s",
              }}
            >
              {darkMode ? "Light" : "Dark"}
            </button>
          </div>

          {error && (
            <div
              style={{
                backgroundColor: "rgba(239, 68, 68, 0.08)",
                border: "1px solid rgba(239, 68, 68, 0.2)",
                borderRadius: "12px",
                padding: "14px 18px",
                color: "#f87171",
                fontSize: "13px",
                marginBottom: "28px",
                lineHeight: "18px",
              }}
            >
              Authentication Error: {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            style={{ display: "flex", flexDirection: "column", gap: "22px" }}
          >
            <div>
              <label
                style={{
                  display: "block",
                  color: "#94a3b8",
                  fontSize: "12px",
                  fontWeight: "700",
                  marginBottom: "8px",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                System Username
              </label>
              <div style={{ position: "relative" }}>
                {/* Custom Inline User SVG Icon */}
                <span
                  style={{
                    position: "absolute",
                    left: "14px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    display: "flex",
                    alignItems: "center",
                    pointerEvents: "none",
                  }}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#475569"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </span>
                <input
                  type="text"
                  placeholder="doctor, receptionist, admin"
                  className="modern-input"
                  style={{
                    backgroundColor: "#070a13",
                    borderColor: "#1e293b",
                    color: "#ffffff",
                    width: "100%",
                    height: "50px",
                    paddingLeft: "45px",
                    borderRadius: "12px",
                    borderStyle: "solid",
                    borderWidth: "1px",
                    fontSize: "14px",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label
                style={{
                  display: "block",
                  color: "#94a3b8",
                  fontSize: "12px",
                  fontWeight: "700",
                  marginBottom: "8px",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                Secure Password
              </label>
              <div style={{ position: "relative" }}>
                {/* Custom Inline Lock SVG Icon */}
                <span
                  style={{
                    position: "absolute",
                    left: "14px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    display: "flex",
                    alignItems: "center",
                    pointerEvents: "none",
                  }}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#475569"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <input
                  type="password"
                  placeholder="••••••••"
                  className="modern-input"
                  style={{
                    backgroundColor: "#070a13",
                    borderColor: "#1e293b",
                    color: "#ffffff",
                    width: "100%",
                    height: "50px",
                    paddingLeft: "45px",
                    borderRadius: "12px",
                    borderStyle: "solid",
                    borderWidth: "1px",
                    fontSize: "14px",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn-primary"
              style={{
                marginTop: "10px",
                width: "100%",
                height: "50px",
                background: "linear-gradient(135deg, #6366f1, #06b6d4)",
                border: "none",
                borderRadius: "12px",
                color: "#ffffff",
                fontWeight: "700",
                fontSize: "15px",
                cursor: "pointer",
                boxShadow: "0 4px 15px rgba(99, 102, 241, 0.25)",
                transition: "0.2s",
              }}
              disabled={loading}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = "0.9";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = "1";
              }}
            >
              {loading ? "Verifying Keys..." : "Access Secure Desk"}
            </button>
          </form>

          <div
            style={{
              marginTop: "40px",
              borderTop: "1px solid #1e293b",
              paddingTop: "20px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: "12px",
              color: "#475569",
            }}
          >
            <span>Network Clock</span>
            <span style={{ fontFamily: "monospace", color: "#94a3b8", fontWeight: "700" }}>
              {time}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
