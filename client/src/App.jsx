import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Import Pages
import Welcome from "./components/Welcome";
import Login from "./components/Login";
import Home from "./components/Home";
import Register from "./components/Register";
import ForgotPassword from "./components/ForgotPassword";
import VerifyCode from "./components/VerifyCode";
import ResetPassword from "./components/ResetPassword";
import Plan from "./components/Plan";
import AddExpense from "./components/AddExpense";
import MyExpenses from "./components/MyExpense";
import MonthlyBudget from "./components/MonthlyBudget";
import SpendingReports from "./components/SpendingReport";
import Notification from "./components/Notification";
import Setting from "./components/setting";
import Profile from "./components/Profile";
import Admin from "./components/Admin";
import ThankYou from "./components/ThankYou";
import { ThemeProvider } from "./ThemeContext";
import { useSelector } from "react-redux";
function AdminRoute({ children }) {
  const currentUser = useSelector((state) => state.user.currentUser);

  if (!currentUser) {
    return <Navigate to="/Login" replace />;
  }

  if (currentUser.role !== "admin") {
    return <Navigate to="/Home" replace />;
  }

  return children;
}

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
      <Routes>
        {/* Welcome Page */}
        <Route path="/" element={<Welcome />} />

        {/* Login and Register */}
        <Route path="/Login" element={<Login />} />
        <Route path="/Register" element={<Register />} />

        {/* Password Pages */}
        <Route path="/ForgotPassword" element={<ForgotPassword />} />
        <Route path="/VerifyCode" element={<VerifyCode />} />
        <Route path="/ResetPassword" element={<ResetPassword />} />

        {/* Home and Dashboard */}
        <Route path="/Home" element={<Home />} />
        <Route path="/Plan" element={<Plan />} />

        {/* Add Expense */}
        <Route path="/add-expense" element={<AddExpense />} />

        {/* My Expenses */}
        <Route path="/MyExpenses" element={<MyExpenses />} />
        <Route path="/expenses" element={<MyExpenses />} />

        {/* Monthly Budget */}
        <Route path="/MonthlyBudget" element={<MonthlyBudget />} />
        <Route path="/budget" element={<MonthlyBudget />} />

        {/* Spending Reports */}
        <Route path="/reports" element={<SpendingReports />} />

        {/* Notifications */}
        <Route path="/Notification" element={<Notification />} />
        <Route path="/alerts" element={<Notification />} />

        {/* Settings and Profile */}
        <Route path="/Setting" element={<Setting />} />
        <Route path="/Profile" element={<Profile />} />

        {/* Admin */}
        <Route
          path="/Admin"
          element={
            <AdminRoute>
              <Admin />
            </AdminRoute>
          }
        />

        {/* Thank You Page */}
        <Route path="/ThankYou" element={<ThankYou />} />
      </Routes>
          </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
