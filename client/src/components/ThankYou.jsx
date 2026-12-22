
import { useNavigate } from "react-router-dom";
import { useTheme } from "../ThemeContext";

export default function ThankYou() {
  const navigate = useNavigate();
  const { darkMode } = useTheme();

  return (
    <div
      className="container-fluid min-vh-100 d-flex justify-content-center align-items-center"
      style={{
        backgroundColor: darkMode ? "#241D29" : "#D8B5E8",
        color: darkMode ? "#FFFFFF" : "#5D365C",
        fontFamily: "Georgia, serif",
        textAlign: "center",
      }}
    >
      <div>
        <div
          style={{
            width: "100px",
            height: "100px",
            borderRadius: "50%",
            backgroundColor: darkMode ? "#84618B" : "white",
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "55px",
            margin: "0 auto 20px",
          }}
        >
          👤
        </div>

        <h1 style={{ fontWeight: "bold" }}>Thank You!</h1>

        <h4 className="mt-3">
          Thank you for using Smart Expense
        </h4>

        <p className="mt-3" style={{ fontSize: "15px", lineHeight: "1.8" }}>
          Manage your expenses, control your budget,
          <br />
          and make smarter financial decisions.
        </p>

        <h5 className="mt-4">
          Smart Expense – Your Money, Your Control.
        </h5>

        <button
          onClick={() => navigate("/Home")}
          className="btn mt-4"
          style={{
            backgroundColor: darkMode ? "#84618B" : "#5D365C",
            color: "white",
            padding: "10px 30px",
            borderRadius: "10px",
            fontFamily: "Georgia, serif",
            border: "none",
          }}
        >
          Back to Home
        </button>

        <p className="mt-5" style={{ fontSize: "12px" }}>
          © 2026 Smart Expense. All Rights Reserved.
        </p>
      </div>
    </div>
  );
}
