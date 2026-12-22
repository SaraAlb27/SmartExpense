
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import API_URL from "../api.js";
import { useTheme } from "../ThemeContext";

export default function SpendingReports() {
  const navigate = useNavigate();
  const { darkMode } = useTheme();

  const currentUser = useSelector((state) => state.user.currentUser);
  const userId = currentUser?.id || currentUser?._id;

  const [expenses, setExpenses] = useState([]);
  const [error, setError] = useState("");

  const mainText = darkMode ? "#FFFFFF" : "#5D365C";
  const headingText = darkMode ? "#FFFFFF" : "#352339";

  // GET all expenses
  useEffect(() => {
    const loadExpenses = async () => {
      const token = localStorage.getItem("token");

      if (!token || !userId) {
        setExpenses([]);
        setError("Please log in to view your spending reports.");
        navigate("/Login");
        return;
      }

      try {
        setError("");

        const response = await fetch(`${API_URL}/allExpenses`, {
          headers: {
            Authorization: "Bearer " + token,
          },
        });

        if (!response.ok) {
          throw new Error("Unable to load expenses");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Invalid expenses data");
        }

        setExpenses(data);
      } catch (err) {
        console.log("Reports error:", err);
        setError("Unable to load expenses");
      }
    };

    loadExpenses();
  }, [userId, navigate]);

  // Current month
  const today = new Date();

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

  // Last six months
  const months = [];

  for (let i = 5; i >= 0; i--) {
    const date = new Date(today.getFullYear(), today.getMonth() - i, 1);

    const monthKey =
      date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0");

    const total = expenses
      .filter((item) => item.date && item.date.slice(0, 7) === monthKey)
      .reduce((sum, item) => sum + Number(item.amount), 0);

    months.push({
      name: date.toLocaleString("en-US", {
        month: "short",
      }),
      amount: total,
    });
  }

  // Maximum amount for bar chart
  const maxAmount = Math.max(...months.map((item) => item.amount), 1);

  // Expense categories
  const categories = [
    {
      name: "Food",
      category: "Food & Drinks",
      color: "#187B62",
    },
    {
      name: "Transport",
      category: "Transportation",
      color: "#75B7A4",
    },
    {
      name: "Shopping",
      category: "Shopping",
      color: "#E2A944",
    },
    {
      name: "Bills",
      category: "Bills",
      color: "#D9D9D9",
    },
  ];

  // Calculate each category total and percentage
  const categoryData = categories.map((item) => {
    const total = monthlyExpenses
      .filter(
        (expense) =>
          expense.category === item.category ||
          (item.name === "Food" && expense.category === "Food"),
      )
      .reduce((sum, expense) => sum + Number(expense.amount), 0);

    return {
      ...item,
      total: total,
      percentage: spent > 0 ? (total / spent) * 100 : 0,
    };
  });

  // Create donut chart colors
  let position = 0;
  const sections = [];

  categoryData.forEach((item) => {
    const start = position;
    position = position + item.percentage;

    sections.push(item.color + " " + start + "% " + position + "%");
  });

  const donutColor =
    spent > 0 ? "conic-gradient(" + sections.join(", ") + ")" : "#D9D9D9";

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
                color: headingText,
                fontSize: "13px",
              }}
            >
              SMARTEXPENSE
            </span>
          </div>

          {/* Settings Button */}
          <span
            onClick={() => navigate("/Setting")}
            style={{
              fontSize: "25px",
              cursor: "pointer",
              color: mainText,
            }}
          >
            ⚙
          </span>
        </div>

        {/* Page Title */}
        <h2
          className="text-center mt-2 mb-4"
          style={{
            fontSize: "22px",
            color: mainText,
          }}
        >
          Spending Reports
        </h2>

        {/* Monthly Overview Card */}
        <div
          className="card border-0 mx-auto text-white"
          style={{
            backgroundColor: darkMode ? "#84618B" : "#5C355A",
            borderRadius: "14px",
            width: "100%",
            maxWidth: 350,
            minHeight: 178,
            padding: "15px 18px",
            fontFamily: "Georgia, serif",
          }}
        >
          {/* Monthly Overview Text */}
          <div>
            <p
              className="mb-1"
              style={{
                fontSize: "14px",
                color: "#FFFFFF",
                fontFamily: "Georgia, serif",
              }}
            >
              Monthly Overview
            </p>

            <p className="mb-0" style={{ fontSize: "13px" }}>
              OMR {spent.toFixed(3)}
            </p>
          </div>

          {/* Bar Chart */}
          <div
            className="d-flex justify-content-around align-items-end mt-1 flex-shrink-0"
            style={{ height: 105 }}
          >
            {months.map((month, index) => (
              <div
                key={index}
                className="d-flex flex-column align-items-center justify-content-end"
                style={{
                  height: "100%",
                  width: "36px",
                }}
              >
                {/* Monthly Bar */}
                <div
                  style={{
                    width: "25px",
                    height:
                      month.amount > 0
                        ? Math.max((month.amount / maxAmount) * 88, 6) + "px"
                        : "6px",
                    backgroundColor: "#FAEFEF",
                    borderRadius: "8px",
                  }}
                />

                {/* Month Name */}
                <small
                  style={{
                    fontSize: "11px",
                    lineHeight: "17px",
                  }}
                >
                  {month.name}
                </small>
              </div>
            ))}
          </div>
        </div>

        {/* Expense Breakdown Title */}
        <div
          className="mx-auto mt-3 mb-2"
          style={{
            width: "100%",
            maxWidth: 350,
            paddingLeft: "12px",
          }}
        >
          <h6
            className="fw-bold mb-0"
            style={{
              fontSize: "13px",
              color: mainText,
            }}
          >
            Expense Breakdown
          </h6>
        </div>

        {/* Expense Breakdown Card */}
        <div
          className="card border-0 mx-auto"
          style={{
            backgroundColor: darkMode ? "#84618B" : "#5C355A",
            borderRadius: "14px",
            width: "100%",
            maxWidth: 350,
            padding: "12px",
            fontFamily: "Georgia, serif",
          }}
        >
          <div className="d-flex align-items-center justify-content-between gap-3">
            {/* Donut Chart White Background */}
            <div
              className="d-flex align-items-center justify-content-center flex-shrink-0"
              style={{
                width: "96px",
                height: "100px",
                backgroundColor: "white",
                borderRadius: "15px",
              }}
            >
              {/* Donut Chart */}
              <div
                className="d-flex align-items-center justify-content-center"
                style={{
                  width: "85px",
                  height: "85px",
                  borderRadius: "50%",
                  background: donutColor,
                }}
              >
                {/* Donut Center */}
                <div
                  className="d-flex flex-column align-items-center justify-content-center"
                  style={{
                    width: "48px",
                    height: "48px",
                    borderRadius: "50%",
                    backgroundColor: "white",
                    color: "#35594F",
                    textAlign: "center",
                  }}
                >
                  <small
                    style={{
                      fontSize: "9px",
                      fontFamily: "Georgia, serif",
                    }}
                  >
                    Spent
                  </small>

                  <b style={{ fontSize: "10px" }}>{spent.toFixed(3)}</b>

                  <small
                    style={{
                      fontSize: "8px",
                      fontFamily: "Georgia, serif",
                    }}
                  >
                    OMR
                  </small>
                </div>
              </div>
            </div>

            {/* Category Percentages */}
            <div
              className="text-white flex-grow-1"
              style={{
                fontSize: "13px",
                minWidth: 0,
              }}
            >
              {categoryData.map((item) => (
                <div
                  key={item.name}
                  className="d-flex justify-content-between gap-2"
                  style={{ lineHeight: "19px" }}
                >
                  <span>· {item.name}</span>
                  <span>{item.percentage.toFixed(0)}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Server Error */}
        {error && (
          <p
            className="text-center mt-2"
            style={{
              fontSize: "12px",
              color: "#FF7777",
            }}
          >
            {error}
          </p>
        )}

        {/* Bottom Navigation */}
        <div
          className="mt-auto pt-4 pb-3"
          style={{ position: "relative", paddingInline: 26 }}
        >
          <div
            className="d-flex justify-content-center gap-3"
            style={{
              fontSize: "12px",
              color: mainText,
            }}
          >
            <span
              onClick={() => navigate("/Plan")}
              style={{ cursor: "pointer" }}
            >
              Home
            </span>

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
              onClick={() => navigate("/Notification")}
              style={{ cursor: "pointer" }}
            >
              Alerts
            </span>
          </div>

          {/* Next Button */}
          <div className="position-absolute end-0 bottom-0 mb-2 me-1">
            <button
              type="button"
              onClick={() => navigate("/ThankYou")}
              className="btn rounded-circle"
              style={{
                border: `1px solid ${mainText}`,
                color: mainText,
                backgroundColor: darkMode ? "#84618B" : "transparent",
                width: "20px",
                height: "20px",
                padding: "0",
                fontSize: "13px",
                lineHeight: "18px",
                fontFamily: "Georgia, serif",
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
