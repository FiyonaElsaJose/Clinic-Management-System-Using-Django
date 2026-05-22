import React, { useState, useEffect } from "react";
import { staffAPI } from "../services/api";

function Staff() {
  const [staff, setStaff] = useState([]);
  const [form, setForm] = useState({
    username: "",
    password: "",
    full_name: "",
    email: "",
    role: "doctor",
    specialization: "General Medicine",
    phone: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchStaff = async () => {
    try {
      const data = await staffAPI.getAll();
      setStaff(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const handleEnroll = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await staffAPI.create(form);
      setSuccess("New clinical staff registered successfully!");
      setForm({
        username: "",
        password: "",
        full_name: "",
        email: "",
        role: "doctor",
        specialization: "General Medicine",
        phone: "",
      });
      fetchStaff();
    } catch (err) {
      setError(
        err.response?.data?.error ||
          "Registration failed. Verify username is unique."
      );
    }
  };

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 360px",
        gap: "30px",
        alignItems: "start",
      }}
    >
      <div className="premium-card">
        <h2 style={{ fontSize: "20px", fontWeight: "700", marginBottom: "20px" }}>
          Authorized Clinic Staff Directory
        </h2>
        <div className="table-container">
          <table className="modern-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Full Name</th>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {staff.map((s) => (
                <tr key={s.id}>
                  <td>#{s.id}</td>
                  <td style={{ fontWeight: "600" }}>{s.profile?.full_name}</td>
                  <td>{s.username}</td>
                  <td>{s.email}</td>
                  <td>
                    <span className="badge badge-primary">
                      {s.profile?.role.replace("_", " ")}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        s.profile?.status === "active"
                          ? "badge-success"
                          : "badge-danger"
                      }`}
                    >
                      {s.profile?.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="premium-card">
        <h3 style={{ fontSize: "16px", fontWeight: "700", marginBottom: "20px" }}>
          Enroll New Clinical Staff
        </h3>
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

        <form
          onSubmit={handleEnroll}
          style={{ display: "flex", flexDirection: "column", gap: "15px" }}
        >
          <input
            type="text"
            placeholder="Full Name"
            className="modern-input"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Username"
            className="modern-input"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            required
          />
          <input
            type="password"
            placeholder="Password"
            className="modern-input"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
          <input
            type="email"
            placeholder="Email Address"
            className="modern-input"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />

          <select
            className="modern-input"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          >
            <option value="doctor">Doctor</option>
            <option value="receptionist">Receptionist</option>
            <option value="admin">Administrator</option>
            <option value="pharmacist">Pharmacist</option>
            <option value="lab_tech">Lab Technician</option>
          </select>

          {form.role === "doctor" && (
            <>
              <input
                type="text"
                placeholder="Doctor Specialization"
                className="modern-input"
                value={form.specialization}
                onChange={(e) =>
                  setForm({ ...form, specialization: e.target.value })
                }
                required
              />
              <input
                type="text"
                placeholder="Phone Number"
                className="modern-input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                required
              />
            </>
          )}

          <button type="submit" className="btn-primary" style={{ width: "100%" }}>
            Register Staff Card
          </button>
        </form>
      </div>
    </div>
  );
}

export default Staff;
