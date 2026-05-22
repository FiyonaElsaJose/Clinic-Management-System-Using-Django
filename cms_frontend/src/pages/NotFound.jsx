import React from "react";
import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "50vh",
        textAlign: "center",
        gap: "20px",
      }}
    >
      <h1
        style={{
          fontSize: "80px",
          fontWeight: "900",
          margin: 0,
          background: "linear-gradient(135deg, #6366f1, #06b6d4)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
      >
        404
      </h1>
      <h2 style={{ fontSize: "24px", fontWeight: "700", color: "var(--text-primary)", margin: 0 }}>
        Authorized Desk Session Endpoint Not Found
      </h2>
      <p style={{ color: "var(--text-secondary)", maxWidth: "500px", fontSize: "16px", margin: 0 }}>
        The secure workspace panel you are looking for does not exist or has been relocated under safe token control.
      </p>
      <Link to="/" className="btn-primary" style={{ marginTop: "10px", textDecoration: "none" }}>
        Return to Dashboard
      </Link>
    </div>
  );
}

export default NotFound;
