import React, { useState, useEffect } from "react";
import { staffAPI } from "../services/api";

function DoctorManagement() {
  const [doctors, setDoctors] = useState([]);
  const [success, setSuccess] = useState("");

  const fetchDoctors = async () => {
    try {
      const data = await staffAPI.getAll();
      const onlyDocs = data.filter((s) => s.profile?.role === "doctor");
      setDoctors(onlyDocs);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleDeactivate = async (id) => {
    setSuccess("");
    try {
      await staffAPI.deactivateDoctor(id);
      setSuccess("Doctor deactivation executed.");
      fetchDoctors();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="premium-card">
      <h2 style={{ fontSize: "20px", fontWeight: "700", marginBottom: "20px" }}>
        Clinical Doctor Panel Management
      </h2>
      {success && (
        <div style={{ color: "#34d399", fontSize: "14px", marginBottom: "15px" }}>
          {success}
        </div>
      )}
      <div className="table-container">
        <table className="modern-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Full Name</th>
              <th>Email</th>
              <th>Specialization</th>
              <th>Phone</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {doctors.map((d) => (
              <tr key={d.id}>
                <td>#{d.id}</td>
                <td style={{ fontWeight: "600" }}>{d.profile?.full_name}</td>
                <td>{d.email}</td>
                <td>{d.doctor_profile?.specialization || "General Medicine"}</td>
                <td>{d.doctor_profile?.phone || "N/A"}</td>
                <td>
                  <span
                    className={`badge ${
                      d.profile?.status === "active"
                        ? "badge-success"
                        : "badge-danger"
                    }`}
                  >
                    {d.profile?.status}
                  </span>
                </td>
                <td>
                  {d.profile?.status === "active" ? (
                    <button
                      onClick={() => handleDeactivate(d.id)}
                      className="btn-secondary"
                      style={{
                        padding: "6px 12px",
                        fontSize: "12px",
                        borderColor: "rgba(239, 68, 68, 0.4)",
                        color: "#f87171",
                      }}
                    >
                      Deactivate
                    </button>
                  ) : (
                    <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                      Inactive
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DoctorManagement;
