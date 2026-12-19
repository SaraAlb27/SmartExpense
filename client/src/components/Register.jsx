import API_URL from "../api.js";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import logo from "../assets/logo.png";

export default function Register() {
  const navigate = useNavigate();

  const [gender, setGender] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const fieldStyle = {
  width: "84%",
  height: 27,
  fontSize: 11,
  fontFamily: "Georgia, serif",
  backgroundColor: "#F8F8F8",
  marginTop: 7,
  color: "#211823",
  borderRadius: 0
};

  const errorStyle = {
    color: "red",
    fontSize: 10,
    margin: "3px 0 0 0"
  };

  const handleRegister = async () => {
    const newErrors = {};

    // Full Name
    if (!name.trim()) {
      newErrors.name = "Please enter your full name.";
    } else if (name.trim().length < 3 || name.trim().length > 50) {
      newErrors.name = "Name must be between 3 and 50 characters.";
    } else if (!/^[\p{L}\s'-]+$/u.test(name.trim())) {
      newErrors.name = "Name can contain letters only.";
    }

    // Email
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email.trim()) {
      newErrors.email = "Please enter your email address.";
    } else if (!emailPattern.test(email.trim())) {
      newErrors.email = "Please enter a valid email address.";
    }

    // Password
    if (!password) {
      newErrors.password = "Please enter your password.";
    } else if (password.length < 8) {
      newErrors.password = "Password must be at least 8 characters.";
    } else if (!/[A-Z]/.test(password)) {
      newErrors.password = "Password must contain an uppercase letter.";
    } else if (!/[a-z]/.test(password)) {
      newErrors.password = "Password must contain a lowercase letter.";
    } else if (!/[0-9]/.test(password)) {
      newErrors.password = "Password must contain a number.";
    } else if (!/[^A-Za-z0-9\s]/.test(password)) {
      newErrors.password = "Password must contain a special character (@, #, !).";
    }

    // Confirm Password
    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password.";
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    // Gender
    if (!gender) {
      newErrors.gender = "Please select your gender.";
    }

    setErrors(newErrors);
    setMessage("");

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
          gender
        })
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message ||
          (typeof data === "string" ? data : "Registration failed.")
        );
      }

      setMessage("Account created successfully!");

      setTimeout(() => {
        navigate("/Login");
      }, 1200);

    } catch (error) {
      setMessage(error.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100" style={{ backgroundColor: "#CFB4E7", fontFamily: "Georgia, serif", color: "#5C355A" }}>
      <div className="mx-auto expense-screen" style={{ maxWidth: 420, padding: "23px 6% 26px", paddingInline: "min(6%, 24px)" }}>

        <div className="d-flex align-items-center gap-1" style={{ fontSize: 12, fontVariant: "small-caps", color: "#211823" }}>
          <img src={logo} alt="Smart Expense Logo" width="27" height="27" className="rounded-circle" style={{ objectFit: "contain", backgroundColor: "white" }} />
          <strong>SmartExpense</strong>
        </div>

        <h1 className="mb-0" style={{ fontSize: 22, marginTop: 49, marginLeft: 13 }}>Create Account</h1>

        <p className="mb-0" style={{ fontSize: 11, color: "#211823", marginLeft: 42 }}>
          Start tracking your expenses today.
        </p>

        <div className="mx-auto" style={{ width: "80%", fontSize: 11, color: "#211823", marginTop: 33 }}>

          <label className="d-block">Full Name</label>
          <input
            type="text"
            placeholder="Your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="form-control text-center rounded-0 border-0 p-0 ms-auto"
            style={fieldStyle}
          />
          {errors.name && <p style={errorStyle}>{errors.name}</p>}

          <label className="d-block mt-2">Email Address</label>
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="form-control text-center rounded-0 border-0 p-0 ms-auto"
            style={fieldStyle}
          />
          {errors.email && <p style={errorStyle}>{errors.email}</p>}

          <label className="d-block mt-2">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="form-control rounded-0 border-0 p-0 ms-auto"
            style={fieldStyle}
          />
          {errors.password && <p style={errorStyle}>{errors.password}</p>}

          <label className="d-block mt-2">Confirm Password</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="form-control rounded-0 border-0 p-0 ms-auto"
            style={fieldStyle}
          />
          {errors.confirmPassword && <p style={errorStyle}>{errors.confirmPassword}</p>}

          <select
            aria-label="Gender"
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="form-select rounded-0 border-0 ps-2 ms-auto"
            style={{ ...fieldStyle, paddingBlock: 0 }}
          >
            <option value="">Select Gender</option>
            <option value="Female">Female</option>
            <option value="Male">Male</option>
          </select>
          {errors.gender && <p style={errorStyle}>{errors.gender}</p>}

          {message && (
            <p
              className="text-center mt-3 mb-0"
              style={{
                fontSize: 11,
                color: message.includes("successfully") ? "green" : "red"
              }}
            >
              {message}
            </p>
          )}

        </div>

        <div className="text-center">
          <button
            className="btn border-0 p-0"
            onClick={handleRegister}
            disabled={loading}
            style={{
              backgroundColor: "#5C355A",
              color: "#FAEFEF",
              width: 218,
              maxWidth: "80%",
              height: 33,
              borderRadius: 11,
              fontSize: 11,
              marginTop: 7
            }}
          >
            {loading ? "Creating..." : "Create Account"}
          </button>

          <p className="mb-0 mt-1" style={{ fontSize: 11, color: "#211823" }}>
            Already have an account?{" "}
            <span onClick={() => navigate("/Login")} style={{ cursor: "pointer" }}>
              Log in
            </span>
          </p>
        </div>

      </div>
    </div>
  );
}
