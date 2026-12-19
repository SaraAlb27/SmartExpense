import { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import API_URL from "../api.js";

export default function ResetPassword() {
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    const email = sessionStorage.getItem("resetEmail");
    const resetCode = sessionStorage.getItem("verifiedResetCode");

    if (!email || !resetCode) {
      alert("Please verify your code first.");
      navigate("/ForgotPassword");
      return;
    }

    if (!password || !confirmPassword) {
      alert("Please fill in both password fields.");
      return;
    }

    if (password.length < 8) {
      alert("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/resetPassword`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          resetCode,
          newPassword: password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to reset password.");
      }

      sessionStorage.removeItem("resetEmail");
      sessionStorage.removeItem("verifiedResetCode");

      alert("Password reset successfully!");
      navigate("/Login");
    } catch (error) {
      alert(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100" style={{ backgroundColor: "#CFB4E7" }}>
      <div
        className="mx-auto text-center position-relative expense-screen"
        style={{
          maxWidth: 420,
          fontFamily: "Georgia, serif",
          color: "#5C355A",
        }}
      >
        <div style={{ paddingTop: 30, paddingBottom: 30 }}>
          <img
            src={logo}
            alt="Smart Expense Logo"
            style={{
              width: 232,
              maxWidth: "65%",
              aspectRatio: "1",
              objectFit: "contain",
              padding: 9,
              borderRadius: 11,
              backgroundColor: "#FDFDFD",
              position: "relative",
              left: -13,
            }}
          />

          <h1
            className="mb-0"
            style={{
              marginTop: 11,
              fontSize: 21,
              fontFamily: "Arial, sans-serif",
              fontWeight: "bold",
            }}
          >
            Reset Password
          </h1>

          <p
            className="mb-0"
            style={{
              marginTop: 12,
              fontSize: 10,
              color: "#211823",
              lineHeight: "13px",
              fontFamily: "Arial, sans-serif",
            }}
          >
            Please enter your new password to reset your
            <br />
            account
          </p>

          <input
            className="form-control mx-auto text-center rounded-0 border-0 p-0"
            type="password"
            aria-label="Enter new password"
            placeholder="Enter new password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{
              width: "66%",
              height: 27,
              fontSize: 11,
              fontFamily: "Georgia, serif",
              backgroundColor: "#F8F8F8",
              marginTop: 16,
            }}
          />

          <input
            className="form-control mx-auto text-center rounded-0 border-0 p-0"
            type="password"
            aria-label="Confirm password"
            placeholder="Confirm password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            style={{
              width: "66%",
              height: 27,
              fontSize: 11,
              fontFamily: "Georgia, serif",
              backgroundColor: "#F8F8F8",
              marginTop: 16,
            }}
          />

          <button
            className="btn border-0 p-0"
            onClick={handleReset}
            disabled={loading}
            style={{
              backgroundColor: "#5C355A",
              color: "#FAEFEF",
              width: 218,
              maxWidth: "80%",
              height: 33,
              borderRadius: 11,
              fontSize: 11,
              marginTop: 34,
            }}
          >
            {loading ? "Resetting..." : "Reset Password"}
          </button>
        </div>
      </div>
    </div>
  );
}
