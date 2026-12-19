import { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import API_URL from "../api.js";

export default function VerifyCode() {
  const navigate = useNavigate();

  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);

  const handleChange = (value, index) => {
    if (!/^\d?$/.test(value)) return;

    const updatedCode = [...code];
    updatedCode[index] = value;
    setCode(updatedCode);
  };

  const handleVerify = async () => {
    const verificationCode = code.join("");
    const email = sessionStorage.getItem("resetEmail");

    if (!email) {
      alert("Please enter your email again.");
      navigate("/ForgotPassword");
      return;
    }

    if (verificationCode.length !== 6) {
      alert("Please enter the 6-digit code.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/verifyCode`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          resetCode: verificationCode,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Invalid verification code.");
      }

      sessionStorage.setItem("verifiedResetCode", verificationCode);

      alert("Code verified successfully!");
      navigate("/ResetPassword");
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
        <div style={{ paddingTop: 35, paddingBottom: 30 }}>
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
              marginTop: 11,
              fontSize: 21,
              fontFamily: "Arial, sans-serif",
              fontWeight: "bold",
            }}
          >
            Verify Code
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
            Enter the 6-digit code sent
            <br />
            to your Email.
          </p>

          <div
            className="d-flex justify-content-center gap-2"
            style={{ marginTop: 15 }}
          >
            {code.map((digit, index) => (
              <input
                key={index}
                className="form-control text-center p-0"
                type="text"
                inputMode="numeric"
                maxLength={1}
                aria-label={`Digit ${index + 1}`}
                value={digit}
                onChange={(e) => handleChange(e.target.value, index)}
                style={{
                  width: "8%",
                  height: 40,
                  fontSize: 14,
                  fontFamily: "Georgia, serif",
                  backgroundColor: "#F8F8F8",
                  borderRadius: 3,
                  textAlign: "center",
                }}
              />
            ))}
          </div>

          <button
            className="btn border-0 p-0"
            onClick={handleVerify}
            disabled={loading}
            style={{
              backgroundColor: "#5C355A",
              color: "#FAEFEF",
              width: 218,
              maxWidth: "80%",
              height: 33,
              borderRadius: 11,
              fontSize: 11,
              marginTop: 33,
              position: "relative",
              left: 13,
            }}
          >
            {loading ? "Verifying..." : "Verify"}
          </button>
        </div>
      </div>
    </div>
  );
}
