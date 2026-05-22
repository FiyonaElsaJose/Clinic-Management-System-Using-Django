import React, { useState, useEffect } from "react";
import { labAPI } from "../services/api";

function LabTests() {
  const [labTests, setLabTests] = useState([]);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // Examination result text state
  const [activeTestId, setActiveTestId] = useState(null);
  const [resultsText, setResultsText] = useState("");

  const fetchLabTests = async () => {
    try {
      const data = await labAPI.getPending();
      setLabTests(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchLabTests();
  }, []);

  const handleSubmitResults = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await labAPI.recordResults(activeTestId, resultsText);
      setSuccess(
        "Laboratory diagnostics committed successfully. Flat ₹75 lab fee attached to invoice."
      );
      setActiveTestId(null);
      setResultsText("");
      fetchLabTests();
    } catch (err) {
      setError("Failed to record diagnostic results.");
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "30px" }}>
      {success && (
        <div
          className="premium-card"
          style={{ color: "#34d399", padding: "15px 25px" }}
        >
          {success}
        </div>
      )}
      {error && (
        <div
          className="premium-card"
          style={{ color: "#f87171", padding: "15px 25px" }}
        >
          {error}
        </div>
      )}

      <div className="premium-card">
        <h2 style={{ fontSize: "20px", fontWeight: "700", marginBottom: "20px" }}>
          Laboratory Diagnostics Orders Deck
        </h2>
        <div className="table-container">
          <table className="modern-table">
            <thead>
              <tr>
                <th>Lab ID</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Test Panel Name</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {labTests.map((t) => (
                <tr key={t.id}>
                  <td>#LAB-{t.id}</td>
                  <td style={{ fontWeight: "600" }}>{t.patient_name}</td>
                  <td>Dr. {t.doctor_name}</td>
                  <td>
                    <strong>{t.test_name}</strong>
                  </td>
                  <td>
                    <span className={`badge badge-pending`}>{t.status}</span>
                  </td>
                  <td>
                    <button
                      onClick={() => {
                        setActiveTestId(t.id);
                        setResultsText(
                          "Total Cholesterol: 220 mg/dL (Borderline High), Triglycerides: 140 mg/dL (Normal)."
                        );
                      }}
                      className="btn-primary"
                      style={{ padding: "6px 12px", fontSize: "12px" }}
                    >
                      Record Results
                    </button>
                  </td>
                </tr>
              ))}
              {labTests.length === 0 && (
                <tr>
                  <td
                    colSpan="6"
                    style={{
                      textAlign: "center",
                      color: "var(--text-secondary)",
                      padding: "30px",
                    }}
                  >
                    No pending laboratory orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {activeTestId && (
        <div
          className="premium-card"
          style={{ border: "2px solid var(--accent-secondary)", padding: "24px" }}
        >
          <h3 style={{ fontSize: "16px", fontWeight: "700", marginBottom: "15px" }}>
            Record Diagnostics Findings for #LAB-{activeTestId}
          </h3>
          <form
            onSubmit={handleSubmitResults}
            style={{ display: "flex", flexDirection: "column", gap: "15px" }}
          >
            <textarea
              placeholder="Total Cholesterol: 220 mg/dL (Borderline High), Triglycerides: 140 mg/dL (Normal)..."
              className="modern-input"
              style={{ minHeight: "120px" }}
              value={resultsText}
              onChange={(e) => setResultsText(e.target.value)}
              required
            ></textarea>
            <div style={{ display: "flex", gap: "10px" }}>
              <button type="submit" className="btn-primary">
                Commit Lab Diagnostics Report
              </button>
              <button
                type="button"
                onClick={() => setActiveTestId(null)}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default LabTests;
