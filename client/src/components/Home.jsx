import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";

export default function Home() {
  const navigate = useNavigate();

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
        <div style={{ paddingTop: 39, paddingBottom: 30 }}>
          <button
            className="btn border-0 p-0 position-absolute"
            aria-label="Settings"
            onClick={() => navigate("/Setting")}
            style={{ top: 12, right: 15, color: "#5C355A", fontSize: 21 }}
          >
            ⚙
          </button>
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
              left: 0,
            }}
          />
          <h1
            className="mb-0"
            style={{
              marginTop: 14,
              fontSize: 21,
              fontFamily: "Georgia, serif",
              fontWeight: "bold",
            }}
          >
            Spend Smart, Live Better
          </h1>
          <p
            className="mb-0"
            style={{
              marginTop: 16,
              fontSize: 10,
              color: "#211823",
              lineHeight: "13px",
              fontFamily: "Georgia, serif",
            }}
          >
            Your personal assistant for smarter spending and effortless
            <br />
            budgeting.
          </p>
          <button
            className="btn border-0 p-0"
            onClick={() => navigate("/Plan")}
            style={{
              backgroundColor: "#5C355A",
              color: "#FAEFEF",
              width: 218,
              maxWidth: "80%",
              height: 33,
              borderRadius: 11,
              fontSize: 11,
              fontFamily: "Georgia, serif",
              marginTop: 33,
              position: "relative",
              left: 7,
            }}
          >
            Start Your Savings Journey
          </button>
        </div>
      </div>
    </div>
  );
}
