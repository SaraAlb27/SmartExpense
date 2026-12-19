import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";

export default function Welcome() {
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
        <div style={{ paddingTop: 50, paddingBottom: 30 }}>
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
          <h1 className="mb-0" style={{ marginTop: 22, fontSize: 28 }}>
            Smart Expense
          </h1>
          <p
            className="mb-0"
            style={{
              marginTop: 27,
              fontSize: 14,
              color: "#211823",
              position: "relative",
              left: 7,
            }}
          >
            Spend Smart, Save More
          </p>
          <button
            className="btn border-0 p-0"
            onClick={() => navigate("/Login")}
            style={{
              backgroundColor: "#5C355A",
              color: "#FAEFEF",
              width: 218,
              maxWidth: "80%",
              height: 33,
              borderRadius: 11,
              fontSize: 11,
              marginTop: 47,
              position: "relative",
              left: 7,
              fontFamily: "Georgia, serif",
            }}
          >
            Get Started
          </button>
        </div>
      </div>
    </div>
  );
}
