import React, { useState, useEffect } from "react";
import { medicineAPI } from "../services/api";

function Medicine() {
  const [medicines, setMedicines] = useState([]);
  const [form, setForm] = useState({
    medicine_name: "",
    stock_level: "",
    unit_price: "",
    low_stock_threshold: 10,
  });
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const fetchMedicines = async () => {
    try {
      const data = await medicineAPI.getAll();
      setMedicines(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchMedicines();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await medicineAPI.create(form);
      setSuccess("New medication inventory registered.");
      setForm({
        medicine_name: "",
        stock_level: "",
        unit_price: "",
        low_stock_threshold: 10,
      });
      fetchMedicines();
    } catch (err) {
      setError(
        err.response?.data?.error || "Error adding medication to catalog."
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
          Pharmacy Medicine Stock Inventory
        </h2>
        <div className="table-container">
          <table className="modern-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Medication Name</th>
                <th>Stock Count</th>
                <th>Retail Unit Cost</th>
                <th>Low Threshold</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {medicines.map((m) => (
                <tr key={m.id}>
                  <td>#{m.id}</td>
                  <td style={{ fontWeight: "600" }}>{m.medicine_name}</td>
                  <td
                    style={{
                      fontWeight: "bold",
                      color:
                        m.stock_level <= m.low_stock_threshold
                          ? "#f87171"
                          : "inherit",
                    }}
                  >
                    {m.stock_level} units
                  </td>
                  <td>₹{m.unit_price}</td>
                  <td>{m.low_stock_threshold} units</td>
                  <td>
                    <span
                      className={`badge ${
                        m.stock_level <= m.low_stock_threshold
                          ? "badge-danger"
                          : "badge-success"
                      }`}
                    >
                      {m.stock_level <= m.low_stock_threshold
                        ? "Restock Alert"
                        : "Stock Stable"}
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
          Register New Medicine Catalog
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
          onSubmit={handleAdd}
          style={{ display: "flex", flexDirection: "column", gap: "15px" }}
        >
          <input
            type="text"
            placeholder="Med Name (e.g. Metformin)"
            className="modern-input"
            value={form.medicine_name}
            onChange={(e) =>
              setForm({ ...form, medicine_name: e.target.value })
            }
            required
          />
          <input
            type="number"
            placeholder="Initial Stock Level"
            className="modern-input"
            value={form.stock_level}
            onChange={(e) =>
              setForm({ ...form, stock_level: parseInt(e.target.value) || "" })
            }
            required
          />
          <input
            type="number"
            step="0.01"
            placeholder="Unit Price (₹)"
            className="modern-input"
            value={form.unit_price}
            onChange={(e) =>
              setForm({ ...form, unit_price: parseFloat(e.target.value) || "" })
            }
            required
          />
          <input
            type="number"
            placeholder="Low Stock Alert Threshold"
            className="modern-input"
            value={form.low_stock_threshold}
            onChange={(e) =>
              setForm({
                ...form,
                low_stock_threshold: parseInt(e.target.value) || "",
              })
            }
            required
          />

          <button type="submit" className="btn-primary" style={{ width: "100%" }}>
            Add Catalog Entry
          </button>
        </form>
      </div>
    </div>
  );
}

export default Medicine;
