import API_URL from "../api.js";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTheme } from "../ThemeContext";

export default function Plan() {
  const navigate = useNavigate();
  const { darkMode } = useTheme();
  const currentUser = useSelector((state) => state.user.currentUser);

  const [budget, setBudget] = useState(0);
  const [expenses, setExpenses] = useState([]);
  const [error, setError] = useState("");

  // GET all expenses
  useEffect(() => {
    if (!currentUser || !currentUser.id) {
      navigate("/Login");
      return;
    }

    const loadData = async () => {
      try {
        const today = new Date();

        const currentMonth =
          today.getFullYear() +
          "-" +
          String(today.getMonth() + 1).padStart(2, "0");

        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/Login");
          return;
        }

        const [expensesResponse, budgetResponse] = await Promise.all([
          fetch(`${API_URL}/allExpenses`, {
            headers: {
              Authorization: "Bearer " + token,
            },
          }),

          fetch(`${API_URL}/getBudget/${currentMonth}`, {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }),
        ]);

        if (!expensesResponse.ok || !budgetResponse.ok) {
          throw new Error("Server error");
        }

        const expensesData = await expensesResponse.json();
        const budgetData = await budgetResponse.json();

        if (!Array.isArray(expensesData)) {
          throw new Error("Invalid expenses data");
        }

        setExpenses(expensesData);
        setBudget(Number(budgetData?.amount || 0));
        setError("");
      } catch (err) {
        console.log(err);
        setError("Unable to load expenses");
      }
    };

    loadData();
  }, [navigate, currentUser?.id]);

  // Current date
  const today = new Date();

  const fullDate = today.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const currentMonth =
    today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0");

  // Current month expenses
  const monthlyExpenses = expenses.filter(
    (item) => item.date && item.date.slice(0, 7) === currentMonth,
  );

  // Calculate total spent
  const spent = monthlyExpenses.reduce(
    (total, item) => total + Number(item.amount),
    0,
  );

  // Calculate remaining amount
  const remaining = budget - spent;

  // Calculate percentage
  const percentage = budget > 0 ? (spent / budget) * 100 : 0;

  // Expense categories
  const categories = ["Food", "Transport", "Shopping", "Bills"];

  return (
    <div
      className="container-fluid min-vh-100 px-0 pt-3"
      style={{
        backgroundColor: darkMode ? "#241D29" : "#CFB4E7",
        color: darkMode ? "#FFFFFF" : "#5D365C",
        fontFamily: "Georgia, serif",
        transition: "0.3s",
      }}
    >
      <div
        className="container d-flex flex-column expense-screen"
        style={{ maxWidth: 420, minHeight: 512 }}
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
                width: "27px",
                height: "27px",
                borderRadius: "50%",
                backgroundColor: "white",
                color: "#84618B",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "17px",
              }}
            >
              👤
            </span>

            <span
              className="fw-bold"
              style={{
                fontSize: "13px",
                color: darkMode ? "#FFFFFF" : "#352339",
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
            }}
          >
            ⚙
          </span>
        </div>

        {/* Current Date */}
        <p className="text-center mb-4" style={{ fontSize: "13px" }}>
          {fullDate}
        </p>

        {/* Welcome Message */}
        <div className="mt-3 mb-3">
          <h2 className="mb-2" style={{ fontSize: "22px", paddingLeft: 28 }}>
            Hello, {currentUser?.name || "User"}!
          </h2>

          <p className="mb-0" style={{ fontSize: "13px" }}>
            Here's your financial snapshot.
          </p>
        </div>

        {/* Monthly Budget Card */}
        <div
          className="card border-0 mx-auto mb-2 text-white"
          style={{
            width: "90%",
            maxWidth: 350,
            backgroundColor: "#84618B",
            borderRadius: "17px",
            padding: "9px 18px",
            lineHeight: 1.3,
            minHeight: 97,
          }}
        >
          <h5 className="text-center mb-2" style={{ fontSize: "15px" }}>
            Monthly Budget
          </h5>

          {/* Budget Amount */}
          <p className="mb-0" style={{ fontSize: "11px" }}>
            OMR {budget.toFixed(3)}
          </p>

          {/* Spent and Percentage */}
          <div
            className="d-flex justify-content-between"
            style={{ fontSize: "11px" }}
          >
            <span>Spent: OMR {spent.toFixed(3)}</span>

            <span>{percentage.toFixed(0)}%</span>
          </div>

          {/* Budget Progress */}
          <div
            className="progress rounded-pill mt-1 mb-2 mx-auto"
            style={{
              width: "92%",
              height: "13px",
              backgroundColor: "#5D365C",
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

          {/* Remaining Budget */}
          <div
            className="d-flex justify-content-between"
            style={{ fontSize: "11px" }}
          >
            <span>Remaining</span>

            <span>OMR {remaining.toFixed(3)}</span>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mx-auto mt-2" style={{ width: "90%", maxWidth: 350 }}>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "11px" }}>Quick Actions</span>

            <span
              onClick={() => navigate("/MyExpenses")}
              style={{
                fontSize: "11px",
                cursor: "pointer",
              }}
            >
              See all
            </span>
          </div>

          {/* Action Buttons */}
          <div className="d-flex justify-content-between">
            {/* Add Expense Button */}
            <button
              type="button"
              onClick={() => navigate("/add-expense")}
              className="btn border-0 d-flex flex-column justify-content-center align-items-center"
              style={{
                background: darkMode ? "#84618B" : "#FFFFFF",
                color: darkMode ? "#FFFFFF" : "#5D365C",
                border: "1px solid #84618B",
                width: "84px",
                fontFamily: "Georgia, serif",
                minHeight: 42,
                borderRadius: "26px",
                padding: "3px",
              }}
            >
              <span
                style={{
                  fontSize: "18px",
                  lineHeight: "18px",
                }}
              >
                +
              </span>

              <span style={{ fontSize: "11px" }}>Add Expense</span>
            </button>

            {/* View Reports Button */}
            <button
              type="button"
              onClick={() => navigate("/reports")}
              className="btn border-0 d-flex flex-column justify-content-center align-items-center"
              style={{
                background: darkMode ? "#84618B" : "#FFFFFF",
                color: darkMode ? "#FFFFFF" : "#5D365C",
                border: "1px solid #84618B",
                width: "84px",
                fontFamily: "Georgia, serif",
                minHeight: 42,
                borderRadius: "26px",
                padding: "3px",
              }}
            >
              <span
                style={{
                  fontSize: "17px",
                  lineHeight: "18px",
                }}
              >
                ◉
              </span>

              <span style={{ fontSize: "11px" }}>View Reports</span>
            </button>
          </div>
        </div>

        {/* Spending by Category */}
        <h6 className="text-center mt-2 mb-2" style={{ fontSize: "13px" }}>
          Spending by Category
        </h6>

        {/* Category Card */}
        <div
          className="card border-0 mx-auto text-white"
          style={{
            width: "90%",
            maxWidth: 350,
            minHeight: "88px",
            backgroundColor: "#5C355A",
            borderRadius: "17px",
            padding: "14px 12px",
          }}
        >
          {error ? (
            <p className="text-center mb-0">Unable to load expenses</p>
          ) : (
            categories.map((category) => {
              // Calculate total for each category
              const total = monthlyExpenses
                .filter((item) => item.category === category)
                .reduce((sum, item) => sum + Number(item.amount), 0);

              return (
                <div
                  key={category}
                  className="d-flex justify-content-between"
                  style={{
                    fontSize: "11px",
                    lineHeight: "18px",
                  }}
                >
                  <span>• {category}</span>

                  <span>OMR {total.toFixed(3)}</span>
                </div>
              );
            })
          )}
        </div>

        {/* Bottom Navigation */}
        <div
          className="d-flex justify-content-center gap-3 mt-auto pt-3 pb-4"
          style={{ fontSize: "11px" }}
        >
          <span
            onClick={() => navigate("/MyExpenses")}
            style={{ cursor: "pointer" }}
          >
            Expenses
          </span>

          <span
            onClick={() => navigate("/MonthlyBudget")}
            style={{ cursor: "pointer" }}
          >
            Budget
          </span>

          <span
            onClick={() => navigate("/reports")}
            style={{ cursor: "pointer" }}
          >
            Reports
          </span>

          <span
            onClick={() => navigate("/Notification")}
            style={{ cursor: "pointer" }}
          >
            Alerts
          </span>
        </div>
      </div>
    </div>
  );
}
