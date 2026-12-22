
import API_URL from "../api.js";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { updateUser, logout } from "../features/userSlice";
import { useTheme } from "../ThemeContext";

export default function Profile() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { darkMode } = useTheme();

  const currentUser = useSelector(
    (state) => state.user.currentUser
  );

  const [profile, setProfile] = useState({
    name: "",
    email: "",
  });

  const [profileImage, setProfileImage] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!currentUser) {
      navigate("/Login");
      return;
    }

    setProfile({
      name: currentUser.name || "",
      email: currentUser.email || "",
    });

    setProfileImage(currentUser.profileImage || "");
  }, [currentUser, navigate]);

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });

    setErrors({
      ...errors,
      [e.target.name]: "",
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Please select an image smaller than 2 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      setProfileImage(reader.result);
    };

    reader.readAsDataURL(file);
  };

  const validateProfile = () => {
    const newErrors = {};

    const namePattern = /^[\p{L}\s'-]+$/u;
    const passwordPattern =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

    const trimmedName = profile.name.trim();

    if (!trimmedName) {
      newErrors.name = "Full name is required.";
    } else if (trimmedName.length < 3 || trimmedName.length > 50) {
      newErrors.name = "Name must be between 3 and 50 characters.";
    } else if (!namePattern.test(trimmedName)) {
      newErrors.name = "Name can contain letters and spaces only.";
    }

    if (newPassword || confirmPassword) {
      if (!newPassword) {
        newErrors.newPassword = "New password is required.";
      } else if (!passwordPattern.test(newPassword)) {
        newErrors.newPassword =
          "Password must contain 8 characters, uppercase, lowercase, number and special character.";
      }

      if (!confirmPassword) {
        newErrors.confirmPassword =
          "Please confirm your new password.";
      } else if (newPassword !== confirmPassword) {
        newErrors.confirmPassword = "Passwords do not match.";
      }
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");
    const userId = currentUser?.id || currentUser?._id;

    if (!token || !userId) {
      alert("Please login first.");
      navigate("/Login");
      return;
    }

    if (!validateProfile()) return;

    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/updateProfile/${userId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token,
          },
          body: JSON.stringify({
            name: profile.name.trim(),
            profileImage,
            ...(newPassword ? { password: newPassword } : {}),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Error updating profile.");
      }

      dispatch(updateUser(data.user));

      setProfile({
        name: data.user.name,
        email: data.user.email,
      });

      setProfileImage(data.user.profileImage || "");
      setNewPassword("");
      setConfirmPassword("");
      setErrors({});

      alert("Profile updated successfully!");

    } catch (error) {
      console.log("Profile update error:", error);
      alert(error.message || "Error updating profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate("/Login");
  };

  const pageStyle = {
    minHeight: "100vh",
    background: darkMode ? "#241D29" : "#F8F3FA",
    padding: "35px 20px",
    fontFamily: "Arial, sans-serif",
    color: darkMode ? "#FFFFFF" : "#392A40",
    transition: "background 0.3s, color 0.3s",
  };

  const cardStyle = {
    maxWidth: "550px",
    margin: "30px auto",
    background: darkMode ? "#382D40" : "white",
    color: darkMode ? "#FFFFFF" : "#392A40",
    padding: "30px",
    borderRadius: "18px",
    boxShadow: "0 4px 15px #00000020",
  };

  const inputStyle = {
    width: "100%",
    padding: "13px",
    margin: "8px 0 20px",
    border: `1px solid ${darkMode ? "#84618B" : "#D8C9DD"}`,
    borderRadius: "9px",
    boxSizing: "border-box",
    fontFamily: "Georgia, serif",
    fontSize: "14px",
    background: darkMode ? "#241D29" : "#FFFFFF",
    color: darkMode ? "#FFFFFF" : "#392A40",
  };

  const errorStyle = {
    color: "#FF7777",
    fontSize: "13px",
    marginTop: "-15px",
    marginBottom: "15px",
  };

  const buttonStyle = {
    background: "#80558C",
    color: "white",
    border: "none",
    padding: "12px 22px",
    borderRadius: "9px",
    cursor: "pointer",
  };

  return (
    <div style={pageStyle}>
      <div style={{ maxWidth: "550px", margin: "auto" }}>
        <button
          onClick={() => navigate("/Home")}
          title="Back to Home"
          style={{
            background: "#80558C",
            color: "white",
            border: "none",
            borderRadius: "50%",
            width: "42px",
            height: "42px",
            fontSize: "21px",
            cursor: "pointer",
          }}
        >
          🏠
        </button>
      </div>

      <div style={cardStyle}>
        <div style={{ textAlign: "center", marginBottom: "25px" }}>
          <label htmlFor="profileImage" style={{ cursor: "pointer" }}>
            {profileImage ? (
              <img
                src={profileImage}
                alt="Profile"
                style={{
                  width: "110px",
                  height: "110px",
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "3px solid #D8BFD8",
                }}
              />
            ) : (
              <div
                style={{
                  width: "110px",
                  height: "110px",
                  borderRadius: "50%",
                  background: darkMode ? "#84618B" : "#D8BFD8",
                  color: "white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "40px",
                  margin: "auto",
                }}
              >
                {profile.name
                  ? profile.name.charAt(0).toUpperCase()
                  : "U"}
              </div>
            )}
          </label>

          <input
            id="profileImage"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            style={{ display: "none" }}
          />

          <p
            style={{
              color: darkMode ? "#D9B8E8" : "#80558C",
              cursor: "pointer",
              marginTop: "10px",
              fontSize: "14px",
            }}
            onClick={() =>
              document.getElementById("profileImage").click()
            }
          >
            📷 Change Profile Photo
          </p>

          <h1>My Profile</h1>
          <p>Manage your personal information</p>
        </div>

        <form onSubmit={handleSave}>
          <label>Full Name</label>
          <input
            style={inputStyle}
            name="name"
            value={profile.name}
            onChange={handleChange}
            placeholder="Enter your full name"
          />
          {errors.name && (
            <p style={errorStyle}>{errors.name}</p>
          )}

          <label>Email Address</label>
          <input
            style={{
              ...inputStyle,
              background: darkMode ? "#514357" : "#F2EFF3",
              color: darkMode ? "#D9D0DF" : "#392A40",
              cursor: "not-allowed",
            }}
            name="email"
            type="email"
            value={profile.email}
            readOnly
            placeholder="Your registered email"
          />

          <h4 style={{ marginTop: "10px", marginBottom: "15px" }}>
            Change Password
          </h4>

          <label>New Password</label>
          <input
            style={inputStyle}
            type="password"
            value={newPassword}
            onChange={(e) => {
              setNewPassword(e.target.value);
              setErrors({
                ...errors,
                newPassword: "",
                confirmPassword: "",
              });
            }}
            placeholder="Enter new password"
          />
          {errors.newPassword && (
            <p style={errorStyle}>{errors.newPassword}</p>
          )}

          <label>Confirm New Password</label>
          <input
            style={inputStyle}
            type="password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              setErrors({
                ...errors,
                confirmPassword: "",
              });
            }}
            placeholder="Confirm new password"
          />
          {errors.confirmPassword && (
            <p style={errorStyle}>{errors.confirmPassword}</p>
          )}

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "12px",
              flexWrap: "wrap",
              marginTop: "10px",
            }}
          >
            <button
              style={{
                ...buttonStyle,
                opacity: loading ? 0.6 : 1,
              }}
              type="submit"
              disabled={loading}
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>

            <button
              style={buttonStyle}
              type="button"
              onClick={() => navigate("/Setting")}
            >
              Settings
            </button>

            <button
              style={{ ...buttonStyle, background: "#B85C70" }}
              type="button"
              onClick={handleLogout}
            >
              Log Out
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
