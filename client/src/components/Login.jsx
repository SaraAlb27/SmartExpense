import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { setUser } from "../features/userSlice";
import logo from "../assets/logo.png";
import API_URL from "../api.js";

export default function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const errorStyle = {
    color: "red",
    fontSize: 10,
    margin: "3px 0 0 0",
    textAlign: "right",
    width: "84%",
    marginLeft: "auto",
  };

  const handleLogin = async () => {
    const newErrors = {};
    const normalizedEmail = email.trim().toLowerCase();

    // Email validation
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!normalizedEmail) {
      newErrors.email = "Please enter your email address.";
    } else if (!emailPattern.test(normalizedEmail)) {
      newErrors.email = "Please enter a valid email address.";
    }

    // Password validation
    if (!password) {
      newErrors.password = "Please enter your password.";
    } else if (password.length < 8) {
      newErrors.password = "Password must be at least 8 characters.";
    }

    setErrors(newErrors);
    setMessage("");

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: normalizedEmail,
          password,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.message || "Invalid email or password.");
      }

      if (!data?.user || !data?.token) {
        throw new Error("Login response is missing user or token.");
      }

      localStorage.setItem("token", data.token);
      dispatch(setUser(data.user));

      if (data.user.role === "admin") {
        navigate("/Admin");
      } else {
        navigate("/Home");
      }
    } catch (error) {
      setMessage(error.message || "Login failed. Please try again.");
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
        <div style={{ paddingTop: 45, paddingBottom: 30 }}>
          <img
            src={logo}
            alt="Smart Expense Logo"
            style={{
              width: 119,
              maxWidth: "65%",
              aspectRatio: "1",
              objectFit: "contain",
              padding: 5,
              borderRadius: 11,
              backgroundColor: "#FDFDFD",
              position: "relative",
              left: 9,
            }}
          />

          <div style={{ position: "relative", left: 9 }}>
            <h1 className="mb-0" style={{ marginTop: 5, fontSize: 28 }}>
              Welcome Back!
            </h1>

            <p
              className="mb-0"
              style={{
                marginTop: 4,
                fontSize: 11,
                color: "#211823",
                lineHeight: "13px",
              }}
            >
              Track your spending and take control
              <br />
              of your monthly budget.
            </p>
          </div>

          <div
            className="text-start mx-auto"
            style={{ width: "79%", color: "#211823", fontSize: 11 }}
          >
            <label
              htmlFor="login-email"
              className="d-block"
              style={{ marginTop: 8 }}
            >
              Email Address
            </label>

            <input
              id="login-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-control text-center rounded-0 border-0 p-0 ms-auto"
              style={{
                width: "84%",
                height: 27,
                fontSize: 11,
                fontFamily: "Georgia, serif",
                marginTop: 7,
                backgroundColor: "#F8F8F8",
              }}
            />
            {errors.email && <p style={errorStyle}>{errors.email}</p>}

            <label
              htmlFor="login-password"
              className="d-block"
              style={{ marginTop: 22 }}
            >
              Password
            </label>

            <input
              id="login-password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-control rounded-0 border-0 p-0 ms-auto"
              style={{
                width: "84%",
                height: 27,
                fontSize: 11,
                fontFamily: "Georgia, serif",
                marginTop: 7,
                backgroundColor: "#F8F8F8",
              }}
            />
            {errors.password && <p style={errorStyle}>{errors.password}</p>}

            <p
              className="text-end mb-0"
              onClick={() => navigate("/ForgotPassword")}
              style={{ cursor: "pointer" }}
            >
              Forgot password?
            </p>

            {message && (
              <p className="text-center mt-3 mb-0" style={{ color: "#8B1E35" }}>
                {message}
              </p>
            )}
          </div>

          <button
            className="btn border-0 p-0"
            onClick={handleLogin}
            disabled={loading}
            style={{
              backgroundColor: "#5C355A",
              color: "#FAEFEF",
              width: 218,
              maxWidth: "80%",
              height: 33,
              borderRadius: 11,
              fontSize: 11,
              marginTop: 36,
              position: "relative",
              left: -4,
            }}
          >
            {loading ? "Logging in..." : "LOGIN"}
          </button>

          <p
            className="mb-0"
            style={{ marginTop: 3, fontSize: 11, color: "#211823" }}
          >
            Don't have an account?{" "}
            <span
              onClick={() => navigate("/Register")}
              style={{ cursor: "pointer" }}
            >
              Sign up
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
