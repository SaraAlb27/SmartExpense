import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_URL from "../api.js";
import { useTheme } from "../ThemeContext";

export default function AddExpense() {
  const navigate = useNavigate();
const { darkMode } = useTheme();
  const getToday = () => {
    const today = new Date();
    return (
      today.getFullYear() +
      "-" +
      String(today.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(today.getDate()).padStart(2, "0")
    );
  };

  const [amount, setAmount] = useState("");
  const [expenseName, setExpenseName] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState(getToday());
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Location states
  const [location, setLocation] = useState(null);
  const [locationError, setLocationError] = useState("");
  const [locationLoading, setLocationLoading] = useState(false);

  // Get user's current location
  const getMyLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser.");
      return;
    }

    setLocationLoading(true);
    setLocationError("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });

        setLocationLoading(false);
      },
      (error) => {
        setLocationError(
          error.code === 1
            ? "Please allow location access."
            : "Unable to get your location. Please try again.",
        );

        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      },
    );
  };

  // Validate Expense Fields
  const validateExpense = () => {
    const newErrors = {};
    const trimmedName = expenseName.trim();

    const validCategories = ["Food & Drinks", "Transport", "Shopping", "Bills"];

    if (!amount.trim()) {
      newErrors.amount = "Amount is required.";
    } else if (
      !/^\d+(\.\d{1,3})?$/.test(amount) ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0
    ) {
      newErrors.amount =
        "Enter a valid amount greater than zero (maximum 3 decimal places).";
    }

    if (!trimmedName) {
      newErrors.expenseName = "Expense name is required.";
    } else if (trimmedName.length < 2 || trimmedName.length > 50) {
      newErrors.expenseName =
        "Expense name must be between 2 and 50 characters.";
    }

    if (!validCategories.includes(category)) {
      newErrors.category = "Please select a valid category.";
    }

    const todayString = getToday();

    if (!date) {
      newErrors.date = "Date is required.";
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      newErrors.date = "Please enter a valid date.";
    } else {
      const [year, month, day] = date.split("-").map(Number);

      const selectedDate = new Date(year, month - 1, day);

      if (
        selectedDate.getFullYear() !== year ||
        selectedDate.getMonth() !== month - 1 ||
        selectedDate.getDate() !== day
      ) {
        newErrors.date = "Please enter a valid date.";
      } else if (date > todayString) {
        newErrors.date = "Future dates are not allowed.";
      }
    }

    if (notes.length > 200) {
      newErrors.notes = "Notes cannot exceed 200 characters.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

// Check whether an identical expense already exists
const checkDuplicateExpense = async (token, newExpense) => {
  try {
    const response = await fetch(`${API_URL}/myExpenses`, {
      method: "GET",
      headers: {
        Authorization: "Bearer " + token,
      },
    });

    if (!response.ok) {
      throw new Error("Could not check existing expenses.");
    }

    const expenses = await response.json();

    return expenses.some((expense) =>
      expense.expenseName.trim().toLowerCase() ===
        newExpense.expenseName.trim().toLowerCase() &&
      Number(expense.amount) === Number(newExpense.amount) &&
      expense.category === newExpense.category &&
      expense.date.slice(0, 10) === newExpense.date
    );

  } catch (error) {
    console.error("Duplicate check error:", error);
    throw error;
  }
};

  // Save Expense
  const handleSave = async (e) => {
    e.preventDefault();

    const currentUser = JSON.parse(
      localStorage.getItem("currentUser") || "null",
    );

    if (!currentUser || !currentUser.id) {
      alert("Please login first.");
      navigate("/Login");
      return;
    }

    if (!validateExpense()) {
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login again.");
      navigate("/Login");
      return;
    }

    if (loading) return;

    setLoading(true);

    const newExpense = {
      expenseName: expenseName.trim(),
      amount: Number(amount),
      category,
      date,
      notes: notes.trim(),
      location: location
        ? {
            latitude: location.latitude,
            longitude: location.longitude,
          }
        : null,
    };

    try {
      // Stop here if the same expense is already saved
      const isDuplicate = await checkDuplicateExpense(token, newExpense);

      if (isDuplicate) {
        setErrors({ duplicate: "This expense already exists." });
        return;
      }

      const response = await fetch(`${API_URL}/addExpense`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify(newExpense),
      });

      const responseText = await response.text();

      // The backend also checks for duplicates and answers with 409
      if (response.status === 409) {
        setErrors({ duplicate: "This expense already exists." });
        return;
      }

      if (!response.ok) {
        throw new Error(responseText || "Failed to save expense.");
      }

      // Create Notification
      try {
        const notificationResponse = await fetch(`${API_URL}/addNotification`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token,
          },
          body: JSON.stringify({
            title: "Expense Added",
            message: `${expenseName.trim()} - OMR ${Number(amount).toFixed(3)} was recorded.`,
            type: "expense",
          }),
        });

        if (!notificationResponse.ok) {
          console.log("Could not create expense notification.");
        }
      } catch (notificationError) {
        console.log("Notification error:", notificationError);
      }

      alert("Expense Saved Successfully!");
      navigate("/MyExpenses");
    } catch (error) {
      console.error("Error:", error);
      alert(error.message || "Could not save expense. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="container-fluid min-vh-100 px-0 pt-2"
      style={{
        backgroundColor: darkMode ? "#241D29" : "#CFB4E7",
fontFamily: "Georgia, serif",
color: darkMode ? "#FFFFFF" : "#5C355A",
transition: "0.3s",
      }}
    >
      <div
        className="container expense-screen"
        style={{ maxWidth: 420, minHeight: 512 }}
      >
        {/* Profile Icon and Settings */}
        <div className="d-flex justify-content-between align-items-center mb-2">
          <div
            className="d-flex align-items-center gap-1"
            onClick={() => navigate("/Profile")}
            style={{
              fontSize: 12,
              fontVariant: "small-caps",
              color: "#211823",
              cursor: "pointer",
            }}
          >
            <span
              style={{
                width: 27,
                height: 27,
                borderRadius: "50%",
                backgroundColor: "white",
                color: "#84618B",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 17,
              }}
            >
              👤
            </span>

            <strong>SmartExpense</strong>
          </div>

          <span
            onClick={() => navigate("/Setting")}
            style={{
              fontSize: "21px",
              cursor: "pointer",
              color: "#5C355A",
            }}
          >
            ⚙
          </span>
        </div>

        {/* Page Title */}
        <h2
          className="mb-0"
          style={{
  color: darkMode ? "#FFFFFF" : "#5C355A",
  fontSize: 22,
  marginLeft: 8,
}}
        >
          Add New Expense
        </h2>

        <p
          className="mb-2"
          style={{
  color: darkMode ? "#D8C2DF" : "#84618B",
  fontSize: "11px",
  marginLeft: "18%",
}}
        >
          Keep a record of where your money goes.
        </p>

        {/* Expense Form */}
        <div
          className="card border-0 text-white mx-auto"
          style={{
            backgroundColor: "#84618B",
            borderRadius: 11,
            width: "90%",
            maxWidth: 350,
            minHeight: 390,
            padding: "12px 16px",
            fontSize: 11,
          }}
        >
          <form onSubmit={handleSave}>
            {/* Amount */}
            <div className="mb-4 text-center">
              <label
                className="form-label mb-0"
                style={{ fontSize: 15, color: "#5C355A" }}
              >
                Amount
              </label>

              <div className="d-flex justify-content-center align-items-center gap-1">
                <span className="fw-bold" style={{ fontSize: 21 }}>
                  OMR
                </span>

                <input
                  type="number"
                  min="0.001"
                  step="0.001"
                  placeholder="0.000"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    setErrors({ ...errors, amount: "", duplicate: "" });
                  }}
                  className="form-control bg-transparent border-0 text-white fw-bold p-0"
                  style={{ width: 82, fontSize: 21 }}
                />
              </div>

              {errors.amount && (
                <p
                  style={{
                    color: "#FFE0E0",
                    textAlign: "center",
                    fontSize: 11,
                  }}
                >
                  {errors.amount}
                </p>
              )}
            </div>

            {/* Expense Name */}
            <div className="mb-3">
              <label className="form-label d-block text-center">
                Expense Name
              </label>

              <input
                type="text"
                placeholder="Coffee & pastry"
                value={expenseName}
                onChange={(e) => {
                  setExpenseName(e.target.value);
                  setErrors({ ...errors, expenseName: "", duplicate: "" });
                }}
                className="form-control rounded-pill border-0 text-white text-center mx-auto py-0"
                style={{
                  backgroundColor: "#643D63",
                  width: "80%",
                  minHeight: 27,
                  fontSize: 11,
                  fontFamily: "Georgia, serif",
                  colorScheme: "dark",
                }}
              />

              {errors.expenseName && (
                <p
                  style={{
                    color: "#FFE0E0",
                    textAlign: "center",
                    fontSize: 11,
                  }}
                >
                  {errors.expenseName}
                </p>
              )}
            </div>

            {/* Category */}
            <div className="mb-3">
              <label className="form-label d-block text-center">Category</label>

              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setErrors({ ...errors, category: "", duplicate: "" });
                }}
                className="form-select rounded-pill border-0 text-white text-center mx-auto py-0"
                style={{
                  backgroundColor: "#643D63",
                  width: "80%",
                  minHeight: 27,
                  fontSize: 11,
                  fontFamily: "Georgia, serif",
                  colorScheme: "dark",
                }}
              >
                <option value="">Select Category</option>
                <option value="Food & Drinks">Food & Drinks</option>
                <option value="Transport">Transport</option>
                <option value="Shopping">Shopping</option>
                <option value="Bills">Bills</option>
              </select>

              {errors.category && (
                <p
                  style={{
                    color: "#FFE0E0",
                    textAlign: "center",
                    fontSize: 11,
                  }}
                >
                  {errors.category}
                </p>
              )}
            </div>

            {/* Date */}
            <div className="mb-3">
              <label className="form-label d-block text-center">Date</label>

              <input
                type="date"
                value={date}
                max={getToday()}
                onChange={(e) => {
                  setDate(e.target.value);
                  setErrors({ ...errors, date: "", duplicate: "" });
                }}
                className="form-control rounded-pill border-0 text-white text-center mx-auto py-0"
                style={{
                  backgroundColor: "#643D63",
                  width: "80%",
                  minHeight: 27,
                  fontSize: 11,
                  fontFamily: "Georgia, serif",
                  colorScheme: "dark",
                }}
              />

              {errors.date && (
                <p
                  style={{
                    color: "#FFE0E0",
                    textAlign: "center",
                    fontSize: 11,
                  }}
                >
                  {errors.date}
                </p>
              )}
            </div>

            {/* Notes */}
            <div className="mb-3">
              <label className="form-label d-block text-center">
                Notes (Optional)
              </label>

              <textarea
                rows="3"
                maxLength={200}
                placeholder="Add a short note ..."
                value={notes}
                onChange={(e) => {
                  setNotes(e.target.value);
                  setErrors({ ...errors, notes: "" });
                }}
                className="form-control border-0 text-white text-center rounded-4"
                style={{
                  backgroundColor: "#643D63",
                  width: "80%",
                  minHeight: 59,
                  fontSize: 11,
                  fontFamily: "Georgia, serif",
                  colorScheme: "dark",
                  margin: "auto",
                  paddingTop: 15,
                  resize: "vertical",
                }}
              />

              {errors.notes && (
                <p
                  style={{
                    color: "#FFE0E0",
                    textAlign: "center",
                    fontSize: 11,
                  }}
                >
                  {errors.notes}
                </p>
              )}
            </div>

            {/* Location */}
            <div className="mb-3 text-center">
              <label className="form-label d-block">Location (Optional)</label>

              <button
                type="button"
                onClick={getMyLocation}
                disabled={locationLoading || loading}
                className="btn border-0 rounded-pill text-white"
                style={{
                  backgroundColor: "#643D63",
                  fontSize: 11,
                  padding: "6px 15px",
                }}
              >
                {locationLoading
                  ? "Finding Location..."
                  : location
                    ? "📍 Location Added"
                    : "📍 Find My Location"}
              </button>

              {locationError && (
                <p
                  className="mt-2 mb-1"
                  style={{ color: "#FFE0E0", fontSize: 11 }}
                >
                  {locationError}
                </p>
              )}

              {location && (
                <>
                  <div
                    className="mt-2"
                    style={{
                      borderRadius: 12,
                      overflow: "hidden",
                      border: "2px solid white",
                    }}
                  >
                    <iframe
                      title="Expense Location"
                      width="100%"
                      height="180"
                      style={{ border: 0, display: "block" }}
                      loading="lazy"
                      src={`https://maps.google.com/maps?q=${location.latitude},${location.longitude}&z=15&output=embed`}
                      allowFullScreen
                    />
                  </div>

                  <p className="mt-2 mb-1" style={{ fontSize: 10 }}>
                    Latitude: {location.latitude.toFixed(6)}
                  </p>

                  <p className="mb-1" style={{ fontSize: 10 }}>
                    Longitude: {location.longitude.toFixed(6)}
                  </p>

                  <a
                    href={`https://www.google.com/maps?q=${location.latitude},${location.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      color: "white",
                      fontSize: 11,
                    }}
                  >
                    Open in Google Maps
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      setLocation(null);
                      setLocationError("");
                    }}
                    className="btn btn-sm d-block mx-auto mt-2 text-white"
                    style={{
                      backgroundColor: "#5C355A",
                      fontSize: 10,
                    }}
                  >
                    Remove Location
                  </button>
                </>
              )}
            </div>

            {/* Duplicate message */}
            {errors.duplicate && (
              <p
                role="alert"
                style={{
                  color: "#FFE0E0",
                  textAlign: "center",
                  fontSize: 12,
                  fontWeight: "bold",
                }}
              >
                {errors.duplicate}
              </p>
            )}

            {/* Save Expense */}
            <div className="text-end">
              <button
                type="submit"
                disabled={loading || locationLoading}
                className="btn rounded-pill text-white"
                style={{ fontSize: 11, padding: 0 }}
              >
                {loading ? "Saving..." : "Save Expense"}
              </button>
            </div>
          </form>
        </div>

        {/* Bottom Menu */}
        <div
          className="d-flex justify-content-center gap-3 flex-wrap mt-3 pb-3"
          style={{
  color: darkMode ? "#FFFFFF" : "#5C355A",
  fontSize: 11,
}}
        >
          <Link to="/Home" style={{ color: darkMode ? "#FFFFFF" : "#5C355A", textDecoration: "none" }}>
            Home
          </Link>

          <Link to="/Plan" style={{ color: darkMode ? "#FFFFFF" : "#5C355A", textDecoration: "none" }}>
            Budget
          </Link>

          <Link
            to="/MyExpenses"
            style={{ color: darkMode ? "#FFFFFF" : "#5C355A", textDecoration: "none" }}
          >
            My Expenses
          </Link>

          <span
            onClick={() => navigate("/reports")}
            style={{ cursor: "pointer" }}
          >
            Reports
          </span>

          <span style={{ cursor: "pointer" }}>Alerts</span>
        </div>
      </div>
    </div>
  );
}