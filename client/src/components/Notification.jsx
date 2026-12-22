import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import API_URL from "../api.js";

export default function Notifications() {
  const navigate = useNavigate();

  const currentUser = useSelector((state) => state.user.currentUser);

  const userId = currentUser?.id || currentUser?._id;

  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState("");

  // Get notifications from MongoDB

  useEffect(() => {
    const loadNotifications = async () => {
      const token = localStorage.getItem("token");

      if (!token || !userId) {
        setError("Please log in to view notifications.");
        navigate("/Login");
        return;
      }

      try {
        const res = await fetch(`${API_URL}/notifications`, {
          headers: {
            Authorization: "Bearer " + token,
          },
        });

        const data = await res.json();

        console.log("Notifications status:", res.status);
        console.log("Notifications data:", data);

        if (!res.ok) {
          throw new Error(data.message || "Failed to load");
        }

        setNotifications(Array.isArray(data) ? data : []);
        setError("");
      } catch (err) {
        console.log("Notifications error:", err);
        setError("Unable to load notifications.");
      }
    };

    loadNotifications();
  }, [userId, navigate]);

  // Mark all notifications as read

  // Mark all notifications as read
  const markAllAsRead = async () => {
    const token = localStorage.getItem("token");

    if (!token || !userId) {
      navigate("/Login");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/notifications/read`, {
        method: "PUT",
        headers: {
          Authorization: "Bearer " + token,
        },
      });

      if (!res.ok) {
        throw new Error("Update failed");
      }

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true,
        })),
      );
    } catch (err) {
      console.log(err);
      setError("Unable to update notifications.");
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString();
  };

  const todayNotifications = notifications.filter((item) => {
    return (
      new Date(item.createdAt).toDateString() === new Date().toDateString()
    );
  });

  const earlierNotifications = notifications.filter((item) => {
    return (
      new Date(item.createdAt).toDateString() !== new Date().toDateString()
    );
  });

  const renderNotification = (item) => (
    <div
      key={item._id}
      className="card border-0 rounded-3 text-white px-3 py-2 mb-3"
      style={{
        backgroundColor: "#5C355A",
        opacity: item.isRead ? 0.65 : 1,
      }}
    >
      <div
        style={{
          fontSize: "14px",
          fontFamily: "Georgia, serif",
        }}
      >
        {item.title}
      </div>

      <div
        style={{
          fontSize: "14px",
          fontFamily: "Georgia, serif",
        }}
      >
        {item.message}
      </div>

      <div
        className="text-center mt-2"
        style={{
          fontSize: "9px",
          fontFamily: "Georgia, serif",
        }}
      >
        {formatDate(item.createdAt)}
      </div>
    </div>
  );

  return (
    <div
      className="container-fluid min-vh-100 p-0"
      style={{
        backgroundColor: "#CFB4E7",
        color: "#5D365C",
        fontFamily: "Georgia, serif",
      }}
    >
      <div
        className="container d-flex flex-column py-2 expense-screen"
        style={{ maxWidth: 420, minHeight: 520 }}
      >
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
                color: "#352339",
                fontSize: "13px",
              }}
            >
              SMARTEXPENSE
            </span>
          </div>

          <span
            onClick={() => navigate("/Setting")}
            style={{ fontSize: "24px", cursor: "pointer" }}
          >
            ⚙
          </span>
        </div>

        <h4 className="text-center mb-2" style={{ fontSize: "23px" }}>
          Notifications
        </h4>

        <div className="mx-auto" style={{ width: "90%", maxWidth: 350 }}>
          <div
            className="d-flex justify-content-between px-3 mb-1"
            style={{
              color: "#352339",
              fontSize: "14px",
            }}
          >
            <span>Today</span>

            <span onClick={markAllAsRead} style={{ cursor: "pointer" }}>
              Mark all as read
            </span>
          </div>

          {error && <p className="text-danger text-center">{error}</p>}

          {todayNotifications.length === 0 && !error && (
            <p className="text-center">No notifications today.</p>
          )}

          {todayNotifications.map(renderNotification)}

          <p
            className="mt-4 mb-2 px-3"
            style={{
              color: "#352339",
              fontSize: "14px",
            }}
          >
            Earlier
          </p>

          {earlierNotifications.length === 0 && !error && (
            <p className="text-center">No earlier notifications.</p>
          )}

          {earlierNotifications.map(renderNotification)}
        </div>

        <div
          className="d-flex justify-content-center gap-3 mt-auto pt-3 pb-2"
          style={{ fontSize: "12px" }}
        >
          <span onClick={() => navigate("/Plan")} style={{ cursor: "pointer" }}>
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
        </div>
      </div>
    </div>
  );
}
