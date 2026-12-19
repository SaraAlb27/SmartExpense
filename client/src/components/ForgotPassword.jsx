import { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import API_URL from "../api.js";

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim()) {
      alert("Please enter your email.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/forgotPassword`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to send reset code.");
      }

      sessionStorage.setItem("resetEmail", email.trim().toLowerCase());

      alert("Verification code sent successfully!");
      navigate("/VerifyCode");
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
        <div style={{ paddingTop: 48, paddingBottom: 30 }}>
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
              left: -7,
            }}
          />

          <h1
            className="mb-0"
            style={{
              marginTop: 13,
              fontSize: 21,
              fontFamily: "Arial, sans-serif",
              fontWeight: "bold",
            }}
          >
            Forget Password
          </h1>

          <p
            className="mb-0"
            style={{
              marginTop: 15,
              fontSize: 10,
              color: "#211823",
              lineHeight: "13px",
              fontFamily: "Arial, sans-serif",
            }}
          >
            Please enter your Email to reset your password
          </p>

          <input
            className="form-control mx-auto text-center rounded-0 border-0 p-0"
            type="email"
            aria-label="Email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{
              width: "66%",
              height: 27,
              fontSize: 11,
              fontFamily: "Georgia, serif",
              backgroundColor: "#F8F8F8",
              marginTop: 25,
              position: "relative",
              left: -6,
            }}
          />

          <button
            className="btn border-0 p-0"
            onClick={handleSubmit}
            disabled={loading}
            style={{
              backgroundColor: "#5C355A",
              color: "#FAEFEF",
              width: 218,
              maxWidth: "80%",
              height: 33,
              borderRadius: 11,
              fontSize: 11,
              marginTop: 43,
              position: "relative",
              left: 0,
            }}
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </div>
      </div>
    </div>
  );
}
