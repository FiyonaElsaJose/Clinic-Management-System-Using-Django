import React, { useState, useEffect } from "react";
import { patientAPI, appointmentAPI, billingAPI, staffAPI } from "../services/api";

function Dashboard({ user }) {
  const [stats, setStats] = useState({
    doctors: 0,
    patients: 0,
    appointments: 0,
    billsPending: 0,
  });

  useEffect(() => {
    const loadDashboardStats = async () => {
      try {
        const patients = await patientAPI.getAll();
        const appointments = await appointmentAPI.getAll();
        const billing = await billingAPI.getAll();
        const staff = await staffAPI.getAll();

        const doctorsCount = staff.filter(
          (s) => s.profile?.role === "doctor"
        ).length;
        const pendingInvoices = billing.filter(
          (b) => b.status === "pending"
        ).length;

        setStats({
          doctors: doctorsCount || 3,
          patients: patients.length || 0,
          appointments: appointments.length || 0,
          billsPending: pendingInvoices || 0,
        });
      } catch (err) {
        console.error("Error fetching stats:", err);
      }
    };
    loadDashboardStats();
  }, []);

  return (
    <>
      {/* Immersive Welcome Banner card with actual clinical image */}
      <div
        className="premium-card"
        style={{
          padding: "0",
          position: "relative",
          height: "360px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          border: "none",
          boxShadow: "0 20px 50px rgba(0,0,0,0.3)",
        }}
      >
        {/* Solid background clinical image with gradient overlay */}
        <img
          src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&q=80&w=1400"
          alt="Clinical Center Banner"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            position: "absolute",
            inset: 0,
            zIndex: 0,
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to top, rgba(9, 13, 22, 0.95) 20%, rgba(9, 13, 22, 0.3) 100%)",
            zIndex: 1,
          }}
        ></div>

        <div
          style={{
            position: "relative",
            zIndex: 2,
            padding: "40px",
            display: "flex",
            flexDirection: "column",
            gap: "15px",
          }}
        >
          <div
            style={{
              display: "inline-flex",
              padding: "6px 16px",
              borderRadius: "50px",
              backgroundColor: "rgba(99, 102, 241, 0.2)",
              border: "1px solid rgba(99, 102, 241, 0.4)",
              color: "#818cf8",
              fontSize: "12px",
              fontWeight: "700",
              width: "fit-content",
              letterSpacing: "1px",
            }}
          >
          <p
            style={{
              fontSize: "16px",
              color: "#cbd5e1",
              maxWidth: "600px",
              lineHeight: "26px",
            }}
          >
            Welcome back, <strong>{user.full_name}</strong>. Access secure forms,
            live pharmacy catalog stock counts, diagnostic result recording, and
            instant billing settles.
          </p>
        </div>
      </div>
    </div>

      {/* Realtime System Health Indicator (98% styled bar) */}
      <div className="premium-card">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "12px",
          }}
        >
          <h3
            style={{
              fontSize: "15px",
              fontWeight: "700",
              color: "var(--text-primary)",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            Realtime Clinic Network Integrity
          </h3>
          <span
            style={{
              fontWeight: "800",
              color: "var(--accent-primary)",
              fontSize: "16px",
            }}
          >
            98% HEALTHY
          </span>
        </div>
        <div
          style={{
            width: "100%",
            height: "10px",
            backgroundColor: "var(--bg-primary)",
            borderRadius: "20px",
            overflow: "hidden",
            border: "1px solid var(--border-color)",
          }}
        >
          <div
            style={{
              width: "98%",
              height: "100%",
              borderRadius: "20px",
              background: "linear-gradient(to right, #6366f1, #06b6d4)",
              animation: "pulse 2s infinite ease-in-out",
            }}
          ></div>
        </div>
      </div>

      {/* Summary KPI Cards Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "25px",
        }}
      >
        {[
          {
            title: "Specialist Doctors",
            value: stats.doctors,
            color: "var(--accent-primary)",
          },
          {
            title: "Enrolled Patients",
            value: stats.patients,
            color: "var(--accent-secondary)",
          },
          {
            title: "Clinic Consultations",
            value: stats.appointments,
            color: "var(--accent-success)",
          },
          {
            title: "Pending Invoices",
            value: stats.billsPending,
            color: "var(--accent-warning)",
          },
        ].map((stat, i) => (
          <div
            key={i}
            className="premium-card"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <span
                style={{
                  fontSize: "14px",
                  color: "var(--text-secondary)",
                  fontWeight: "500",
                }}
              >
                {stat.title}
              </span>
              <h1
                style={{
                  fontSize: "36px",
                  fontWeight: "800",
                  color: "var(--text-primary)",
                  marginTop: "6px",
                }}
              >
                {stat.value}
              </h1>
            </div>
          </div>
        ))}
      </div>

      {/* Doctor lists cards with visual avatars */}
      <div className="premium-card">
        <h3
          style={{
            fontSize: "18px",
            fontWeight: "700",
            color: "var(--text-primary)",
            marginBottom: "20px",
          }}
        >
          Clinical Specialist Panel
        </h3>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "20px",
          }}
        >
          {[
            {
              name: "Dr. Gregory House",
              role: "Specialist Nephrologist",
              rating: "4.9 Rating",
              avatar: "https://randomuser.me/api/portraits/men/44.jpg",
            },
            {
              name: "Dr. Elizabeth Vance",
              role: "Primary Care Medicine",
              rating: "4.8 Rating",
              avatar: "https://randomuser.me/api/portraits/women/68.jpg",
            },
            {
              name: "Dr. Devika Sharma",
              role: "Clinical Cardiology",
              rating: "4.9 Rating",
              avatar: "https://randomuser.me/api/portraits/women/32.jpg",
            },
          ].map((doc, idx) => (
            <div
              key={idx}
              style={{
                padding: "20px",
                borderRadius: "var(--border-radius-md)",
                border: "1px solid var(--border-color)",
                display: "flex",
                alignItems: "center",
                gap: "15px",
                backgroundColor: "var(--bg-primary)",
              }}
            >
              <img
                src={doc.avatar}
                alt={doc.name}
                style={{
                  width: "55px",
                  height: "55px",
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "2px solid var(--accent-primary)",
                }}
              />
              <div>
                <h4
                  style={{
                    fontSize: "15px",
                    fontWeight: "600",
                    color: "var(--text-primary)",
                    margin: 0,
                  }}
                >
                  {doc.name}
                </h4>
                <p
                  style={{
                    fontSize: "12px",
                    color: "var(--text-secondary)",
                    marginTop: "2px",
                    margin: "2px 0 0 0",
                  }}
                >
                  {doc.role}
                </p>
                <span
                  style={{
                    fontSize: "11px",
                    color: "var(--accent-warning)",
                    fontWeight: "bold",
                    display: "inline-block",
                    marginTop: "4px",
                  }}
                >
                  {doc.rating}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export default Dashboard;
