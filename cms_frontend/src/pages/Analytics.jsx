import React, { useState } from "react";

function Analytics() {
  const [data] = useState([
    { label: "Mon", value: 160, color: "#6366f1" },
    { label: "Tue", value: 240, color: "#10b981" },
    { label: "Wed", value: 190, color: "#f59e0b" },
    { label: "Thu", value: 300, color: "#06b6d4" },
    { label: "Fri", value: 220, color: "#a855f7" },
    { label: "Sat", value: 280, color: "#ec4899" },
  ]);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: "30px" }}>
      {/* Dynamic Patients Volume Chart */}
      <div className="premium-card">
        <h3 style={{ fontSize: "18px", fontWeight: "700", marginBottom: "30px" }}>
          Dynamic Patient Volume Throughput
        </h3>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            height: "300px",
            padding: "0 10px",
          }}
        >
          {data.map((item, idx) => (
            <div
              key={idx}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "10px",
              }}
            >
              <div
                style={{
                  width: "50px",
                  height: `${item.value}px`,
                  background: `linear-gradient(to top, ${item.color}, var(--bg-primary))`,
                  borderRadius: "12px",
                  transition: "var(--transition-smooth)",
                  position: "relative",
                }}
                className="animate-float"
              >
                <span
                  style={{
                    position: "absolute",
                    top: "-25px",
                    left: "50%",
                    transform: "translateX(-50%)",
                    fontSize: "11px",
                    fontWeight: "bold",
                    color: "var(--text-primary)",
                  }}
                >
                  {item.value}
                </span>
              </div>
              <span
                style={{
                  fontSize: "13px",
                  fontWeight: "600",
                  color: "var(--text-secondary)",
                }}
              >
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Case Ratios Conic Pie Graph */}
      <div
        className="premium-card"
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <h3 style={{ fontSize: "18px", fontWeight: "700", marginBottom: "15px" }}>
          Patient Case Distribution Ratios
        </h3>

        <div
          style={{
            width: "200px",
            height: "200px",
            borderRadius: "50%",
            background:
              "conic-gradient(#6366f1 0% 35%, #10b981 35% 60%, #f59e0b 60% 80%, #ef4444 80% 100%)",
            boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
          }}
        ></div>

        <div
          style={{
            width: "100%",
            display: "flex",
            justifyContent: "space-around",
            fontSize: "12px",
            color: "var(--text-secondary)",
            fontWeight: "600",
            marginTop: "20px",
          }}
        >
          <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "50%",
                backgroundColor: "#6366f1",
              }}
            ></span>
            Cardio
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "50%",
                backgroundColor: "#10b981",
              }}
            ></span>
            Neuro
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "50%",
                backgroundColor: "#f59e0b",
              }}
            ></span>
            Ortho
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "50%",
                backgroundColor: "#ef4444",
              }}
            ></span>
            General
          </span>
        </div>
      </div>
    </div>
  );
}

export default Analytics;
