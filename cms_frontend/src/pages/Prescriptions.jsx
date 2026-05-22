import React, { useState, useEffect } from "react";
import { prescriptionAPI } from "../services/api";

function Prescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const fetchPrescriptions = async () => {
    try {
      const data = await prescriptionAPI.getPending();
      setPrescriptions(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const handleDispense = async (id) => {
    setError("");
    setSuccess("");
    try {
      await prescriptionAPI.dispense(id);
      setSuccess("Prescription filled successfully. Inventory stocks deducted.");
      fetchPrescriptions();
    } catch (err) {
      setError(err.response?.data?.error || "Error dispensing medications.");
    }
  };

  return (
    <div className="premium-card">
      <h2 style={{ fontSize: "20px", fontWeight: "700", marginBottom: "20px" }}>
        Pharmaceutical Prescriptions Fill Queue
      </h2>
      {success && (
        <div style={{ color: "#34d399", fontSize: "14px", marginBottom: "15px" }}>
          {success}
        </div>
      )}
      {error && (
        <div style={{ color: "#f87171", fontSize: "14px", marginBottom: "15px" }}>
          {error}
        </div>
      )}

      <div className="table-container">
        <table className="modern-table">
          <thead>
            <tr>
              <th>Prescription ID</th>
              <th>Patient</th>
              <th>Doctor</th>
              <th>Meds Ordered</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {prescriptions.map((p) => (
              <tr key={p.id}>
                <td>#PRES-{p.id}</td>
                <td style={{ fontWeight: "600" }}>{p.patient_name}</td>
                <td>Dr. {p.doctor_name}</td>
                <td>
                  <ul style={{ paddingLeft: "15px", margin: 0, fontSize: "13px" }}>
                    {p.medicines?.map((m, idx) => (
                      <li key={idx}>
                        <strong>{m.medicine_name}</strong> - {m.dosage} ({m.duration})
                      </li>
                    ))}
                  </ul>
                </td>
                <td>
                  <span className={`badge badge-pending`}>{p.status}</span>
                </td>
                <td>
                  <button
                    onClick={() => handleDispense(p.id)}
                    className="btn-primary"
                    style={{ padding: "6px 12px", fontSize: "12px" }}
                  >
                    Fill & Dispense Stock
                  </button>
                </td>
              </tr>
            ))}
            {prescriptions.length === 0 && (
              <tr>
                <td
                  colSpan="6"
                  style={{
                    textAlign: "center",
                    color: "var(--text-secondary)",
                    padding: "30px",
                  }}
                >
                  No pending prescriptions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Prescriptions;
