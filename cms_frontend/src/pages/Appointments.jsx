import React, { useState, useEffect } from "react";
import {
  appointmentAPI,
  patientAPI,
  staffAPI,
  consultationAPI,
  prescriptionAPI,
} from "../services/api";

function Appointments({ user }) {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({
    patient_id: "",
    doctor_id: "",
    appointment_date: "",
    reason: "",
  });
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // Consultation state (for Doctor)
  const [activeAppt, setActiveAppt] = useState(null);
  const [symptoms, setSymptoms] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [notes, setNotes] = useState("");

  // Doctor prescription additions
  const [medsList, setMedsList] = useState([]);
  const [singleMed, setSingleMed] = useState({
    medicine_name: "Paracetamol 500mg",
    dosage: "500mg",
    frequency: "Twice daily",
    duration: "5 Days",
    instructions: "Take after food",
  });
  const [labTestName, setLabTestName] = useState("");

  const fetchData = async () => {
    try {
      const appts = await appointmentAPI.getAll();
      setAppointments(appts);

      if (user.role === "receptionist" || user.role === "admin") {
        const pats = await patientAPI.getAll();
        setPatients(pats);

        const staff = await staffAPI.getAll();
        const activeDocs = staff.filter(
          (s) => s.profile?.role === "doctor" && s.profile?.status === "active"
        );
        setDoctors(activeDocs);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleBook = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      // Re-format appointment_date to ISO String
      const data = {
        ...form,
        appointment_date: new Date(form.appointment_date).toISOString(),
      };
      await appointmentAPI.create(data);
      setSuccess("Consultation booked. Outstanding consult invoice initialized.");
      setForm({ patient_id: "", doctor_id: "", appointment_date: "", reason: "" });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.error || "Error scheduling appointment.");
    }
  };

  const handleConsultSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      // 1. Submit consultation
      const consultRes = await consultationAPI.create({
        appointment_id: activeAppt.id,
        symptoms,
        diagnosis,
        notes,
      });
      const consultId = consultRes.consultation.id;

      // 2. Submit medicines prescription if any added
      if (medsList.length > 0) {
        await prescriptionAPI.prescribeMedicine({
          consultation_id: consultId,
          medicines: medsList,
        });
      }

      // 3. Submit lab test order if specified
      if (labTestName) {
        await prescriptionAPI.prescribeLab({
          consultation_id: consultId,
          test_name: labTestName,
        });
      }

      setSuccess("Consultation files recorded. Appointment closed successfully.");
      setActiveAppt(null);
      setSymptoms("");
      setDiagnosis("");
      setNotes("");
      setMedsList([]);
      setLabTestName("");
      fetchData();
    } catch (err) {
      setError("Failed to record consultation. Check fields.");
    }
  };

  const addMedToList = () => {
    if (!singleMed.medicine_name) return;
    setMedsList([...medsList, singleMed]);
    setSingleMed({
      medicine_name: "",
      dosage: "",
      frequency: "",
      duration: "",
      instructions: "",
    });
  };

  const isReceptionistOrAdmin =
    user.role === "receptionist" || user.role === "admin";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "30px" }}>
      {success && (
        <div className="premium-card" style={{ color: "#34d399", padding: "15px 25px" }}>
          {success}
        </div>
      )}
      {error && (
        <div className="premium-card" style={{ color: "#f87171", padding: "15px 25px" }}>
          {error}
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: isReceptionistOrAdmin ? "1fr 360px" : "1fr",
          gap: "30px",
          alignItems: "start",
        }}
      >
        {/* Appointments Table */}
        <div className="premium-card">
          <h2 style={{ fontSize: "20px", fontWeight: "700", marginBottom: "20px" }}>
            {user.role === "doctor"
              ? "My Scheduled Consultation Queue"
              : "Active Clinic Consultations Queue"}
          </h2>
          <div className="table-container">
            <table className="modern-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Scheduled Date</th>
                  <th>Reason</th>
                  <th>Status</th>
                  {user.role === "doctor" && <th>Action</th>}
                </tr>
              </thead>
              <tbody>
                {appointments.map((appt) => (
                  <tr key={appt.id}>
                    <td>#{appt.id}</td>
                    <td style={{ fontWeight: "600" }}>{appt.patient_name}</td>
                    <td>Dr. {appt.doctor_name}</td>
                    <td>{new Date(appt.appointment_date).toLocaleString()}</td>
                    <td
                      style={{
                        maxWidth: "200px",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {appt.reason}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          appt.status === "scheduled"
                            ? "badge-pending"
                            : appt.status === "completed"
                            ? "badge-success"
                            : "badge-danger"
                        }`}
                      >
                        {appt.status}
                      </span>
                    </td>
                    {user.role === "doctor" && (
                      <td>
                        {appt.status === "scheduled" ? (
                          <button
                            onClick={() => setActiveAppt(appt)}
                            className="btn-primary"
                            style={{ padding: "6px 12px", fontSize: "12px" }}
                          >
                            Examine Patient
                          </button>
                        ) : (
                          <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                            Logged
                          </span>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Book Appointment Form (Receptionist/Admin) */}
        {isReceptionistOrAdmin && (
          <div className="premium-card">
            <h3 style={{ fontSize: "16px", fontWeight: "700", marginBottom: "20px" }}>
              Schedule New Consultation
            </h3>
            <form
              onSubmit={handleBook}
              style={{ display: "flex", flexDirection: "column", gap: "15px" }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "12px",
                    color: "var(--text-secondary)",
                    marginBottom: "4px",
                  }}
                >
                  Select Patient
                </label>
                <select
                  className="modern-input"
                  value={form.patient_id}
                  onChange={(e) => setForm({ ...form, patient_id: e.target.value })}
                  required
                >
                  <option value="">-- Choose Patient --</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.full_name} (#{p.id})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "12px",
                    color: "var(--text-secondary)",
                    marginBottom: "4px",
                  }}
                >
                  Select Doctor
                </label>
                <select
                  className="modern-input"
                  value={form.doctor_id}
                  onChange={(e) => setForm({ ...form, doctor_id: e.target.value })}
                  required
                >
                  <option value="">-- Choose Specialist --</option>
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      Dr. {d.profile?.full_name} ({d.doctor_profile?.specialization})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "12px",
                    color: "var(--text-secondary)",
                    marginBottom: "4px",
                  }}
                >
                  Appointment Date/Time
                </label>
                <input
                  type="datetime-local"
                  className="modern-input"
                  value={form.appointment_date}
                  onChange={(e) =>
                    setForm({ ...form, appointment_date: e.target.value })
                  }
                  required
                />
              </div>

              <textarea
                placeholder="Clinical Reason"
                className="modern-input"
                style={{ minHeight: "80px" }}
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                required
              ></textarea>

              <button type="submit" className="btn-primary" style={{ width: "100%" }}>
                Book Consultation Slot
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Examine Patient Modal Form (Doctor Role) */}
      {user.role === "doctor" && activeAppt && (
        <div
          className="premium-card"
          style={{
            border: "2px solid var(--accent-primary)",
            padding: "30px",
            marginTop: "20px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "25px",
              borderBottom: "1px solid var(--border-color)",
              paddingBottom: "15px",
            }}
          >
            <div>
              <span
                style={{
                  fontSize: "12px",
                  color: "var(--text-secondary)",
                  textTransform: "uppercase",
                  fontWeight: "700",
                }}
              >
                Currently Examining
              </span>
              <h2 style={{ fontSize: "22px", fontWeight: "800", color: "var(--text-primary)" }}>
                {activeAppt.patient_name}
              </h2>
            </div>
            <button
              onClick={() => setActiveAppt(null)}
              className="btn-secondary"
              style={{ padding: "6px 12px" }}
            >
              Cancel Examination
            </button>
          </div>

          <form
            onSubmit={handleConsultSubmit}
            style={{ display: "flex", flexDirection: "column", gap: "20px" }}
          >
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "8px" }}>
                  Patient Symptoms
                </label>
                <textarea
                  placeholder="Record detailed patient symptoms..."
                  className="modern-input"
                  style={{ minHeight: "120px" }}
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  required
                ></textarea>
              </div>
              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "8px" }}>
                  Clinical Diagnosis
                </label>
                <textarea
                  placeholder="Record clinical diagnoses and symptoms..."
                  className="modern-input"
                  style={{ minHeight: "120px" }}
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  required
                ></textarea>
              </div>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "8px" }}>
                General Notes (Optional)
              </label>
              <textarea
                placeholder="Internal clinical notes..."
                className="modern-input"
                style={{ minHeight: "80px" }}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              ></textarea>
            </div>

            {/* PRESCRIBE MEDICATIONS ACCORDION */}
            <div
              style={{
                border: "1px solid var(--border-color)",
                borderRadius: "var(--border-radius-md)",
                padding: "20px",
                backgroundColor: "var(--bg-primary)",
              }}
            >
              <h3 style={{ fontSize: "15px", fontWeight: "700", marginBottom: "15px" }}>
                Prescribe Pharmaceutical Medications
              </h3>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 80px 120px 100px",
                  gap: "10px",
                  marginBottom: "15px",
                }}
              >
                <input
                  type="text"
                  placeholder="Drug (e.g. Paracetamol 500mg)"
                  className="modern-input"
                  value={singleMed.medicine_name}
                  onChange={(e) =>
                    setSingleMed({ ...singleMed, medicine_name: e.target.value })
                  }
                />
                <input
                  type="text"
                  placeholder="Dosage"
                  className="modern-input"
                  value={singleMed.dosage}
                  onChange={(e) => setSingleMed({ ...singleMed, dosage: e.target.value })}
                />
                <input
                  type="text"
                  placeholder="Frequency"
                  className="modern-input"
                  value={singleMed.frequency}
                  onChange={(e) =>
                    setSingleMed({ ...singleMed, frequency: e.target.value })
                  }
                />
                <input
                  type="text"
                  placeholder="Duration"
                  className="modern-input"
                  value={singleMed.duration}
                  onChange={(e) =>
                    setSingleMed({ ...singleMed, duration: e.target.value })
                  }
                />
              </div>
              <input
                type="text"
                placeholder="Special Instructions"
                className="modern-input"
                value={singleMed.instructions}
                onChange={(e) =>
                  setSingleMed({ ...singleMed, instructions: e.target.value })
                }
                style={{ marginBottom: "15px" }}
              />
              <button
                type="button"
                onClick={addMedToList}
                className="btn-secondary"
                style={{ padding: "8px 16px", fontSize: "13px" }}
              >
                + Add Drug
              </button>

              {medsList.length > 0 && (
                <div style={{ marginTop: "15px" }}>
                  <h4 style={{ fontSize: "13px", color: "var(--text-secondary)", marginBottom: "8px" }}>
                    Prescription List:
                  </h4>
                  <ul
                    style={{
                      listStyle: "none",
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                      padding: 0,
                    }}
                  >
                    {medsList.map((m, idx) => (
                      <li
                        key={idx}
                        style={{
                          padding: "8px 12px",
                          borderRadius: "8px",
                          border: "1px solid var(--border-color)",
                          backgroundColor: "var(--bg-secondary)",
                          fontSize: "13px",
                          display: "flex",
                          justifyContent: "space-between",
                        }}
                      >
                        <span>
                          <strong>{m.medicine_name}</strong> - {m.dosage} ({m.frequency} x{" "}
                          {m.duration})
                        </span>
                        <span style={{ color: "var(--text-secondary)" }}>{m.instructions}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* ORDER LAB TEST */}
            <div
              style={{
                border: "1px solid var(--border-color)",
                borderRadius: "var(--border-radius-md)",
                padding: "20px",
                backgroundColor: "var(--bg-primary)",
              }}
            >
              <h3 style={{ fontSize: "15px", fontWeight: "700", marginBottom: "15px" }}>
                Request Diagnostic Lab Panel
              </h3>
              <input
                type="text"
                placeholder="Test Name (e.g. Serum Lipids Profile)"
                className="modern-input"
                value={labTestName}
                onChange={(e) => setLabTestName(e.target.value)}
              />
            </div>

            <button type="submit" className="btn-primary">
              File Consult, Sign Prescriptions & Close Appt
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default Appointments;
