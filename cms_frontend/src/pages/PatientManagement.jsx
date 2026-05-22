import React, { useState, useEffect } from "react";
import { patientAPI } from "../services/api";

function PatientManagement({ user }) {
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    date_of_birth: "",
    gender: "Male",
    address: "",
  });
  const [success, setSuccess] = useState("");

  const fetchPatients = async () => {
    try {
      const data = await patientAPI.getAll();
      setPatients(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleRegister = async (e) => {
    e.preventDefault();
    setSuccess("");
    try {
      await patientAPI.create(form);
      setSuccess("Patient card initialized successfully!");
      setForm({
        full_name: "",
        email: "",
        phone: "",
        date_of_birth: "",
        gender: "Male",
        address: "",
      });
      fetchPatients();
    } catch (err) {
      console.error(err);
    }
  };

  const isReceptionistOrAdmin =
    user.role === "receptionist" || user.role === "admin";

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: isReceptionistOrAdmin ? "1fr 360px" : "1fr",
        gap: "30px",
        alignItems: "start",
      }}
    >
      <div className="premium-card">
        <h2 style={{ fontSize: "20px", fontWeight: "700", marginBottom: "20px" }}>
          Registered Clinic Patient Records
        </h2>
        <div className="table-container">
          <table className="modern-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Full Name</th>
                <th>Birth Date</th>
                <th>Gender</th>
                <th>Phone</th>
                <th>Email</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((p) => (
                <tr key={p.id}>
                  <td>#{p.id}</td>
                  <td style={{ fontWeight: "600" }}>{p.full_name}</td>
                  <td>{p.date_of_birth}</td>
                  <td>
                    <span className="badge badge-primary">{p.gender}</span>
                  </td>
                  <td>{p.phone}</td>
                  <td>{p.email || "N/A"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isReceptionistOrAdmin && (
        <div className="premium-card">
          <h3 style={{ fontSize: "16px", fontWeight: "700", marginBottom: "20px" }}>
            Initialize Patient Registry
          </h3>
          {success && (
            <div style={{ color: "#34d399", fontSize: "14px", marginBottom: "15px" }}>
              {success}
            </div>
          )}
          <form
            onSubmit={handleRegister}
            style={{ display: "flex", flexDirection: "column", gap: "15px" }}
          >
            <input
              type="text"
              placeholder="Patient Full Name"
              className="modern-input"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              required
            />
            <input
              type="email"
              placeholder="Email (Optional)"
              className="modern-input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <input
              type="text"
              placeholder="Phone Number"
              className="modern-input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              required
            />

            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "12px",
                  color: "var(--text-secondary)",
                  marginBottom: "4px",
                }}
              >
                Date of Birth
              </label>
              <input
                type="date"
                className="modern-input"
                value={form.date_of_birth}
                onChange={(e) =>
                  setForm({ ...form, date_of_birth: e.target.value })
                }
                required
              />
            </div>

            <select
              className="modern-input"
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>

            <textarea
              placeholder="Physical Address"
              className="modern-input"
              style={{ minHeight: "80px" }}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            ></textarea>

            <button type="submit" className="btn-primary" style={{ width: "100%" }}>
              Create Patient Card
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default PatientManagement;
