
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_URL from "../api.js";
import { useTheme } from "../ThemeContext";

export default function MyExpenses() {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
  const { darkMode } = useTheme();

  const [expenses, setExpenses] = useState([]);
  const [category, setCategory] = useState("All");
  const [selectedId, setSelectedId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [showFilter, setShowFilter] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const [editForm, setEditForm] = useState({
    expenseName: "",
    amount: "",
    category: "Food & Drinks",
    date: "",
    notes: "",
  });

  // GET expenses from server
  const fetchExpenses = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token || !currentUser || !currentUser.id) {
        navigate("/Login");
        return;
      }

      const response = await fetch(`${API_URL}/allExpenses`, {
        headers: {
          Authorization: "Bearer " + token,
        },
      });

      if (!response.ok) {
        throw new Error("Server error");
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("Invalid expenses data");
      }

      setExpenses(data);
      setError("");
    } catch (err) {
      console.log(err);
      setError("Unable to load expenses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  // Current month
  const today = new Date();

  const currentMonth =
    today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0");

  const monthName = today.toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });

  // Monthly expenses
  const monthlyExpenses = expenses.filter(
    (item) => item.date && item.date.slice(0, 7) === currentMonth,
  );

  // Filter by category
  const filteredExpenses =
    category === "All"
      ? monthlyExpenses
      : monthlyExpenses.filter((item) => {
          const name = (item.category || "").toLowerCase();

          if (category === "Food") {
            return name === "food" || name === "food & drinks";
          }

          if (category === "Transport") {
            return name === "transport" || name === "transportation";
          }

          return name === category.toLowerCase();
        });

  // Monthly total
  const total = monthlyExpenses.reduce(
    (sum, item) => sum + Number(item.amount),
    0,
  );

  // Start editing
  const handleEdit = (item) => {
    setEditingId(item._id);

    setEditForm({
      expenseName: item.expenseName || item.title || "",
      amount: item.amount ?? "",
      category: item.category || "Food & Drinks",
      date: item.date ? item.date.slice(0, 10) : "",
      notes: item.notes || item.description || "",
    });
  };

  // Update expense
  const handleUpdate = async (e) => {
    e.preventDefault();

    if (
      !editForm.expenseName.trim() ||
      !editForm.amount ||
      Number(editForm.amount) <= 0 ||
      !editForm.date
    ) {
      alert("Please enter valid expense details.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/Login");
      return;
    }

    const updatedExpense = {
      expenseName: editForm.expenseName.trim(),
      amount: Number(editForm.amount),
      category: editForm.category,
      date: editForm.date,
      notes: editForm.notes,
    };

    try {
      const response = await fetch(`${API_URL}/updateExpense/${editingId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify(updatedExpense),
      });

      if (!response.ok) {
        throw new Error("Update failed");
      }

      setExpenses((prev) =>
        prev.map((item) =>
          item._id === editingId ? { ...item, ...updatedExpense } : item,
        ),
      );

      setEditingId(null);
      setSelectedId(null);

      alert("Expense Updated Successfully!");
    } catch (err) {
      console.log(err);
      alert("Could not update expense.");
    }
  };

  // Delete expense
  const handleDelete = async (id) => {
    if (window.confirm("Delete this expense?")) {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/Login");
        return;
      }

      try {
        const response = await fetch(`${API_URL}/deleteExpense/${id}`, {
          method: "DELETE",
          headers: {
            Authorization: "Bearer " + token,
          },
        });

        if (!response.ok) {
          throw new Error("Delete failed");
        }

        setExpenses((prev) => prev.filter((item) => item._id !== id));

        setSelectedId(null);
        setEditingId(null);

        alert("Expense Deleted!");
      } catch (err) {
        console.log(err);
        alert("Could not delete expense.");
      }
    }
  };

  const inputStyle = {
    borderRadius: "10px",
    border: "1px solid #84618B",
    fontFamily: "Georgia, serif",
    fontSize: 11,
    backgroundColor: darkMode ? "#33283A" : "#FFFFFF",
    color: darkMode ? "#FFFFFF" : "#352339",
  };

  const pageTextColor = darkMode ? "#FFFFFF" : "#5D365C";
  const headingColor = darkMode ? "#FFFFFF" : "#352339";

  return (
    <div
      className="container-fluid min-vh-100 p-0"
      style={{
        backgroundColor: darkMode ? "#241D29" : "#CFB4E7",
        color: pageTextColor,
        fontFamily: "Georgia, serif",
        transition: "0.3s",
      }}
    >
      <div
        className="container py-2 expense-screen"
        style={{ maxWidth: 420, minHeight: 512 }}
      >
        {/* Logo and Settings */}
        <div className="d-flex justify-content-between align-items-center">
          <div className="d-flex align-items-center gap-1">
            <span
              onClick={() => navigate("/Profile")}
              style={{
                width: "30px",
                height: "30px",
                borderRadius: "50%",
                backgroundColor: "white",
                color: "#84618B",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "18px",
                cursor: "pointer",
              }}
            >
              👤
            </span>

            <span
              className="fw-bold"
              style={{
                fontSize: "12px",
                color: headingColor,
                fontVariant: "small-caps",
              }}
            >
              SmartExpense
            </span>
          </div>

          <span
            onClick={() => navigate("/Setting")}
            style={{
              fontSize: "24px",
              cursor: "pointer",
              color: pageTextColor,
            }}
          >
            ⚙
          </span>
        </div>

        {/* Page Title */}
        <h4
          className="text-center mb-3"
          style={{
            color: pageTextColor,
            fontSize: "22px",
            marginTop: -5,
          }}
        >
          My Expenses
        </h4>

        {/* Category Menu */}
        <div
          className="d-flex justify-content-between mx-auto mb-2"
          style={{
            width: "62%",
            borderBottom: "2px solid #2196F3",
          }}
        >
          {["All", "Food", "Transport", "Bills"].map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className="btn btn-sm border-0 rounded-0 p-0"
              style={{
                color: pageTextColor,
                fontSize: "12px",
                fontFamily: "Georgia, serif",
                textDecoration: category === item ? "underline" : "none",
              }}
            >
              {item}
            </button>
          ))}
        </div>

        {/* Monthly Total */}
        <div
          className="card border-0 mx-auto text-white mb-2"
          style={{
            backgroundColor: "#84618B",
            borderRadius: "14px",
            width: "90%",
            maxWidth: 350,
            padding: "8px 10px",
            minHeight: 58,
          }}
        >
          <small
            style={{
              color: darkMode ? "#FFFFFF" : "#352339",
              fontSize: "12px",
            }}
          >
            {monthName}
          </small>

          <div className="d-flex justify-content-between align-items-end">
            <span style={{ fontSize: "16px" }}>
              OMR {error ? "—" : total.toFixed(3)}
            </span>

            <small style={{ fontSize: "12px" }}>This month</small>
          </div>
        </div>

        {/* Recent Transactions */}
        <div
          className="d-flex justify-content-between align-items-center mx-auto mb-1"
          style={{ width: "90%", maxWidth: 350 }}
        >
          <span
            className="fw-bold"
            style={{ fontSize: "15px", color: headingColor }}
          >
            Recent Transactions
          </span>

          <span
            onClick={() => setShowFilter(!showFilter)}
            className="fw-bold"
            style={{
              cursor: "pointer",
              fontSize: "14px",
              color: headingColor,
            }}
          >
            Filter ➲
          </span>
        </div>

        {/* Filter */}
        {showFilter && (
          <select
            className="form-select form-select-sm mx-auto mb-2"
            style={{
              width: "90%",
              maxWidth: 350,
              fontFamily: "Georgia, serif",
              fontSize: 11,
              backgroundColor: darkMode ? "#33283A" : "#FFFFFF",
              color: darkMode ? "#FFFFFF" : "#352339",
            }}
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setShowFilter(false);
            }}
          >
            <option>All</option>
            <option>Food</option>
            <option>Transport</option>
            <option>Shopping</option>
            <option>Bills</option>
          </select>
        )}

        {/* Transactions Card */}
        <div
          className="card border-0 text-white mx-auto p-3"
          style={{
            backgroundColor: "#84618B",
            borderRadius: "14px",
            width: "90%",
            maxWidth: 350,
            minHeight: "305px",
          }}
        >
          {loading && <p className="text-center mt-4">Loading expenses...</p>}

          {error && <p className="text-center mt-4">{error}</p>}

          {!loading &&
            !error &&
            filteredExpenses.map((item) => (
              <div key={item._id}>
                <div
                  className="d-flex justify-content-between align-items-center"
                  style={{
                    minHeight: "67px",
                    cursor: "pointer",
                    fontSize: "12px",
                  }}
                  onClick={() => {
                    setSelectedId(selectedId === item._id ? null : item._id);
                    setEditingId(null);
                  }}
                >
                  <div className="text-center">
                    <p className="mb-0">
                      {item.expenseName || item.title || "Unnamed Expense"}
                    </p>

                    <span>
                      {item.category === "Food & Drinks"
                        ? "Food"
                        : item.category}
                      {" · "}
                      {new Date(
                        item.date.slice(0, 10) + "T00:00:00",
                      ).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                  </div>

                  <span>-{Number(item.amount).toFixed(3)}</span>
                </div>

                {/* Expense Location */}
                {selectedId === item._id && (
                  <div
                    className="p-2 mb-2"
                    style={{
                      backgroundColor: "#A486AC",
                      borderRadius: "10px",
                      fontSize: "12px",
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <p className="mb-1 fw-bold text-white">
                      📍 Expense Location
                    </p>

                    {item.location &&
                    Number.isFinite(Number(item.location.latitude)) &&
                    Number.isFinite(Number(item.location.longitude)) ? (
                      <>
                        <p className="mb-1 text-white">
                          Latitude: {item.location.latitude}
                        </p>

                        <p className="mb-2 text-white">
                          Longitude: {item.location.longitude}
                        </p>

                        <a
                          href={`https://www.google.com/maps?q=${item.location.latitude},${item.location.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm rounded-pill text-white"
                          style={{
                            backgroundColor: "#5D365C",
                            textDecoration: "none",
                          }}
                        >
                          Open in Google Maps
                        </a>
                      </>
                    ) : (
                      <p className="mb-0 text-white">Location not added.</p>
                    )}
                  </div>
                )}

                {/* Edit and Delete Buttons */}
                {selectedId === item._id && editingId !== item._id && (
                  <div className="d-flex justify-content-end gap-2 mb-2">
                    <button
                      onClick={() => handleEdit(item)}
                      className="btn btn-sm rounded-pill text-white"
                      style={{ backgroundColor: "#5D365C" }}
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(item._id)}
                      className="btn btn-sm btn-outline-light rounded-pill"
                    >
                      Delete
                    </button>
                  </div>
                )}

                {/* Edit Form */}
                {editingId === item._id && (
                  <form
                    onSubmit={handleUpdate}
                    className="p-2 mb-3"
                    style={{
                      backgroundColor: "#A486AC",
                      borderRadius: "12px",
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <label className="text-white mb-1">Expense Name</label>
                    <input
                      className="form-control mb-2"
                      style={inputStyle}
                      value={editForm.expenseName}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          expenseName: e.target.value,
                        })
                      }
                      required
                    />

                    <label className="text-white mb-1">Amount (OMR)</label>
                    <input
                      type="number"
                      min="0.001"
                      step="0.001"
                      className="form-control mb-2"
                      style={inputStyle}
                      value={editForm.amount}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          amount: e.target.value,
                        })
                      }
                      required
                    />

                    <label className="text-white mb-1">Category</label>
                    <select
                      className="form-select mb-2"
                      style={inputStyle}
                      value={editForm.category}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          category: e.target.value,
                        })
                      }
                    >
                      <option>Food & Drinks</option>
                      <option>Transportation</option>
                      <option>Shopping</option>
                      <option>Bills</option>
                      <option>Entertainment</option>
                      <option>Other</option>
                    </select>

                    <label className="text-white mb-1">Date</label>
                    <input
                      type="date"
                      className="form-control mb-2"
                      style={inputStyle}
                      value={editForm.date}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          date: e.target.value,
                        })
                      }
                      required
                    />

                    <label className="text-white mb-1">Notes</label>
                    <textarea
                      className="form-control mb-3"
                      style={inputStyle}
                      rows="2"
                      value={editForm.notes}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          notes: e.target.value,
                        })
                      }
                    />

                    <div className="d-flex justify-content-end gap-2">
                      <button
                        type="submit"
                        className="btn btn-sm rounded-pill text-white"
                        style={{ backgroundColor: "#5D365C" }}
                      >
                        Save Changes
                      </button>

                      <button
                        type="button"
                        className="btn btn-sm btn-outline-light rounded-pill"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ))}

          {!loading && !error && filteredExpenses.length === 0 && (
            <p className="text-center mt-4">No expenses found.</p>
          )}

          <p
            className="text-center mt-auto mb-0 pt-3"
            style={{
              color: darkMode ? "#FFFFFF" : "#5D365C",
              fontSize: "12px",
            }}
          >
            Tap a transaction to edit or delete it.
          </p>
        </div>

        {/* Bottom Menu */}
        <div
          className="d-flex justify-content-center gap-3 mt-2"
          style={{ fontSize: "12px" }}
        >
          <Link
            to="/Plan"
            className="text-decoration-none"
            style={{ color: pageTextColor }}
          >
            Home
          </Link>

          <Link
            to="/MonthlyBudget"
            className="text-decoration-none"
            style={{ color: pageTextColor }}
          >
            Budget
          </Link>

          <Link
            to="/reports"
            className="text-decoration-none"
            style={{ color: pageTextColor }}
          >
            Reports
          </Link>

          <Link
            to="/Notification"
            className="text-decoration-none"
            style={{ color: pageTextColor }}
          >
            Alerts
          </Link>

          <div className="position-absolute end-0 bottom-0 mb-2 me-1">
            <button
              type="button"
              onClick={() => navigate("/MonthlyBudget")}
              className="btn rounded-circle"
              style={{
                border: `1px solid ${pageTextColor}`,
                color: pageTextColor,
                width: "20px",
                height: "20px",
                padding: "0",
                fontSize: "13px",
                lineHeight: "18px",
              }}
            >
              →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
