
import API_URL from "../api.js";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../ThemeContext";

export default function MonthlyBudget() {
  const navigate = useNavigate();
  const { darkMode } = useTheme();

  const [budget, setBudget] = useState("300.000");
  const [savedBudget, setSavedBudget] = useState(300);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");

  const today = new Date();

  const month =
    today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0");

  const monthName = today.toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });

  const mainText = darkMode ? "#FFFFFF" : "#5D365C";
  const headingText = darkMode ? "#FFFFFF" : "#352339";
  const warningText = darkMode ? "#D9B8E8" : "#916D96";

  const inputStyle = {
    backgroundColor: "#FAEFEF",
    color: "#5D365C",
    fontFamily: "Georgia, serif",
    fontSize: 11,
  };

  useEffect(() => {
    const loadData = async () => {
      const token = localStorage.getItem("token");

      if (!token || !currentUser?.id) {
        navigate("/Login");
        return;
      }

      try {
        setLoading(true);
        setError("");

        const [budgetResponse, expensesResponse] = await Promise.all([
          fetch(`${API_URL}/getBudget/${month}`, {
            headers: {
              Authorization: "Bearer " + token,
            },
          }),

          fetch(`${API_URL}/allExpenses`, {
            headers: {
              Authorization: "Bearer " + token,
            },
          }),
        ]);

        if (!budgetResponse.ok) {
          throw new Error("Unable to load budget.");
        }

        if (!expensesResponse.ok) {
          throw new Error("Unable to load expenses.");
        }

        const budgetData = await budgetResponse.json();
        const expensesData = await expensesResponse.json();

        if (!Array.isArray(expensesData)) {
          throw new Error("Invalid expenses data.");
        }

        setExpenses(expensesData);

        if (budgetData && budgetData.amount !== undefined) {
          setSavedBudget(Number(budgetData.amount));
          setBudget(Number(budgetData.amount).toFixed(3));
        }
      } catch (err) {
        console.log(err);
        setError(err.message || "Unable to load data.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [navigate, currentUser?.id, month]);

  const monthlyExpenses = expenses.filter(
    (item) => item.date && item.date.slice(0, 7) === month,
  );

  const spent = monthlyExpenses.reduce(
    (total, item) => total + Number(item.amount || 0),
    0,
  );

  const remaining = savedBudget - spent;
  const percentage = savedBudget > 0 ? (spent / savedBudget) * 100 : 0;

  const handleSave = async () => {
    if (
      budget.trim() === "" ||
      !Number.isFinite(Number(budget)) ||
      Number(budget) <= 0
    ) {
      alert("Please enter a valid budget!");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token || !currentUser?.id) {
      alert("Please login first.");
      navigate("/Login");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(`${API_URL}/saveBudget`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({
          month,
          amount: Number(budget),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Error saving budget.");
      }

      setSavedBudget(Number(data.budget.amount));
      setBudget(Number(data.budget.amount).toFixed(3));

      try {
        const notificationResponse = await fetch(`${API_URL}/addNotification`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token,
          },
          body: JSON.stringify({
            title: "Monthly Budget Updated",
            message: `Your ${monthName} budget was set to OMR ${Number(data.budget.amount).toFixed(3)}.`,
            type: "budget",
          }),
        });

        if (!notificationResponse.ok) {
          console.log("Could not create budget notification.");
        }
      } catch (notificationError) {
        console.log("Budget notification error:", notificationError);
      }

      alert("Budget Saved Successfully!");
      navigate("/reports");
    } catch (err) {
      console.log(err);
      alert(err.message || "Error saving budget.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="container-fluid min-vh-100 px-0 pt-2"
      style={{
        backgroundColor: darkMode ? "#241D29" : "#CFB4E7",
        color: mainText,
        fontFamily: "Georgia, serif",
        transition: "0.3s",
      }}
    >
      <div
        className="container d-flex flex-column expense-screen"
        style={{
          maxWidth: 420,
          minHeight: 504,
          paddingInline: 14,
        }}
      >
        {/* Logo and Settings */}
        <div className="d-flex justify-content-between align-items-center mb-2">
          <div
            className="d-flex align-items-center gap-2"
            onClick={() => navigate("/Profile")}
            style={{ cursor: "pointer" }}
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

            <span
              className="fw-bold"
              style={{
                color: headingText,
                fontSize: "13px",
              }}
            >
              SMARTEXPENSE
            </span>
          </div>

          <span
            onClick={() => navigate("/Setting")}
            style={{
              fontSize: "22px",
              cursor: "pointer",
              color: mainText,
            }}
          >
            ⚙
          </span>
        </div>

        {/* Page Title */}
        <h3
          className="text-center mb-2"
          style={{
            color: mainText,
            fontSize: 22,
          }}
        >
          Monthly Budget
        </h3>

        {/* Monthly Overview Card */}
        <div
          className="card border-0 rounded-4 p-2 text-white mb-4 mx-auto"
          style={{
            backgroundColor: "#84618B",
            width: "100%",
            maxWidth: 350,
            fontSize: 13,
            minHeight: 154,
          }}
        >
          <div className="d-flex justify-content-between px-4 mb-2">
            <span>{monthName}</span>
            <span className="fw-bold">Current month</span>
          </div>

          <p className="mb-1">
            Your monthly limit OMR {savedBudget.toFixed(3)}
          </p>

          <div className="d-flex justify-content-between align-items-end">
            <h5 className="mb-0" style={{ fontSize: 15 }}>
              OMR {loading || error ? "..." : spent.toFixed(3)} spent
            </h5>

            <small>
              {loading || error ? "..." : percentage.toFixed(0) + "% used"}
            </small>
          </div>

          <div
            className="progress rounded-pill mx-auto my-2"
            style={{
              backgroundColor: "#5D365C",
              height: "13px",
              width: "80%",
            }}
          >
            <div
              className="progress-bar rounded-pill"
              style={{
                width: Math.min(percentage, 100) + "%",
                backgroundColor: "#FAEFEF",
              }}
            />
          </div>

          <div className="d-flex justify-content-between mt-2">
            <span>{remaining < 0 ? "Over budget" : "Still available"}</span>
            <span>
              OMR {loading || error ? "..." : Math.abs(remaining).toFixed(3)}
            </span>
          </div>
        </div>

        {loading && (
          <p className="text-center" style={{ fontSize: 12 }}>
            Loading data...
          </p>
        )}

        {error && (
          <p className="text-center text-danger" style={{ fontSize: 12 }}>
            {error}
          </p>
        )}

        {/* Update Budget */}
        <h6
          className="mb-2 fw-bold"
          style={{
            paddingLeft: "9%",
            fontSize: 12,
            color: mainText,
          }}
        >
          Update Your Budget
        </h6>

        <div
          className="card border-0 rounded-4 p-2 text-white text-center mx-auto"
          style={{
            backgroundColor: "#84618B",
            width: "100%",
            maxWidth: 350,
            fontSize: 13,
            minHeight: 119,
            paddingTop: "17px",
          }}
        >
          <label
            className="form-label mb-3"
            style={{
              fontFamily: "Georgia, serif",
              fontSize: 11,
            }}
          >
            Set Monthly Budget (OMR)
          </label>

          <div
            className="input-group rounded-pill overflow-hidden mx-auto"
            style={{
              width: "82%",
              minHeight: 32,
              backgroundColor: "#FAEFEF",
            }}
          >
            <input
              type="text"
              inputMode="decimal"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="form-control border-0 shadow-none"
              style={inputStyle}
            />

            <span
              className="input-group-text border-0 py-0"
              style={{
                backgroundColor: "#FAEFEF",
                color: "#A887A3",
              }}
            >
              OMR
            </span>
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving || loading}
            className="btn mt-1 p-0 border-0"
            style={{
              backgroundColor: "transparent",
              color: "#FFFFFF",
              fontFamily: "Georgia, serif",
            }}
          >
            {saving ? "Saving..." : "Save Budget"}
          </button>
        </div>

        {/* Budget Warning */}
        {!loading && !error && savedBudget > 0 && percentage >= 85 && (
          <div
            className="mt-3 px-3"
            style={{ color: warningText }}
          >
            <p className="mb-0">A Budget warning</p>
            <p>
              {remaining < 0
                ? "You have exceeded your monthly budget."
                : `You've used ${percentage.toFixed(0)}% of your monthly budget. Try limiting unnecessary expenses.`}
            </p>
          </div>
        )}

        {/* Bottom Navigation */}
        <div
          className="d-flex justify-content-center gap-3 mt-auto pt-3 pb-3"
          style={{
            fontSize: 11,
            color: mainText,
          }}
        >
          <span onClick={() => navigate("/Plan")} style={{ cursor: "pointer" }}>
            Home
          </span>

          <span
            onClick={() => navigate("/expenses")}
            style={{ cursor: "pointer" }}
          >
            Expenses
          </span>

          <span
            onClick={() => navigate("/reports")}
            style={{ cursor: "pointer" }}
          >
            Reports
          </span>

          <span
            onClick={() => navigate("/alerts")}
            style={{ cursor: "pointer" }}
          >
            Alerts
          </span>
        </div>
      </div>
    </div>
  );
}
