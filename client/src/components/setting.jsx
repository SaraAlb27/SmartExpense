import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../features/userSlice";

export default function Setting() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/Login");
  };
  const [darkMode, setDarkMode] = useState(false);

  return (
    <div
      style={{
        backgroundColor: darkMode ? "#5D365C" : "#CFB4E7",
        minHeight: "100vh",
        padding: "14px",
        color: darkMode ? "white" : "#5D365C",
        fontFamily: "Georgia, serif",
        transition: "0.3s",
      }}
    >
      <div
        className="mx-auto position-relative d-flex flex-column expense-screen"
        style={{ width: "100%", maxWidth: 420, minHeight: 492 }}
      >
        {/* Back Button */}
        <span
          onClick={() => navigate(-1)}
          style={{
            fontSize: "18px",
            cursor: "pointer",
            position: "absolute",
            left: 8,
            top: 1,
          }}
        >
          ←
        </span>

        {/* Title */}
        <h4
          className="text-center mb-0"
          style={{ paddingTop: 25, fontSize: 22 }}
        >
          Setting
        </h4>

        {/* Settings Card */}
        <div
          style={{
            backgroundColor: "white",
            color: "black",
            borderRadius: "3px",
            width: "82%",
            maxWidth: 320,
            marginInline: "auto",
            marginTop: 90,
            fontFamily: "Georgia, serif",
            fontSize: "9px",
          }}
        >
          {/* Language */}
          <div
            className="d-flex justify-content-between align-items-center"
            style={{ padding: "17px 35px", borderBottom: "1px solid #ccc" }}
          >
            <span>Language</span>
            <span>English</span>
          </div>

          {/* Theme */}
          <div
            className="d-flex justify-content-between align-items-center"
            style={{
              padding: "9px 18px 9px 35px",
              borderBottom: "1px solid #ccc",
            }}
          >
            <span>Theme</span>

            <div className="d-flex">
              <button
                onClick={() => setDarkMode(true)}
                style={{
                  backgroundColor: "#5C355A",
                  border: "none",
                  borderRadius: "5px",
                  padding: "2px 8px",
                  fontFamily: "Georgia, serif",
                }}
              >
                ☾
              </button>

              <button
                onClick={() => setDarkMode(false)}
                style={{
                  backgroundColor: !darkMode ? "#ddd" : "#eee",
                  border: "none",
                  borderRadius: "5px",
                  padding: "2px 8px",
                  fontFamily: "Georgia, serif",
                }}
              >
                ☀
              </button>
            </div>
          </div>

          {/* Country */}
          <div
            className="d-flex justify-content-between align-items-center"
            style={{ padding: "17px 35px", borderBottom: "1px solid #ccc" }}
          >
            <span>Country</span>
            <span>OM</span>
          </div>

          {/* Saved Expenses */}
          <div
            onClick={() => navigate("/MyExpenses")}
            className="d-flex justify-content-between align-items-center"
            style={{
              padding: "15px 29px",
              borderBottom: "1px solid #ccc",
              cursor: "pointer",
            }}
          >
            <span>Saved Expenses</span>
            <span>&gt;</span>
          </div>

          {/* Log Out */}
          <div className="text-center py-3">
            <button
              onClick={handleLogout}
              style={{
                backgroundColor: "#5D365C",
                color: "white",
                border: "none",
                borderRadius: "5px",
                fontSize: "8px",
                width: 64,
                height: 17,
                padding: 0,
                fontFamily: "Georgia, serif",
              }}
            >
              LOG OUT
            </button>
          </div>
        </div>

        {/* Bottom Menu */}
        <div
          className="d-flex justify-content-center gap-3 flex-wrap mt-auto pt-4 pb-3"
          style={{ fontSize: "11px" }}
        >
          <span onClick={() => navigate("/Home")} style={{ cursor: "pointer" }}>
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
