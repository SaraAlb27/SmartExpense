
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Admin() {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [activeTab, setActiveTab] = useState("users");

  const [userForm, setUserForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [expenseForm, setExpenseForm] = useState({
    userEmail: "",
    expenseName: "",
    amount: "",
    category: "Food & Drinks",
    date: new Date().toISOString().slice(0, 10),
  });

  // Fetch Admin Data from MongoDB
  useEffect(() => {
    const fetchAdminData = async () => {
      const token = localStorage.getItem("token");

      try {
        const headers = {
          Authorization: "Bearer " + token,
        };

        // Fetch Users
        const usersResponse = await fetch(
          "http://localhost:3002/admin/users",
          { headers }
        );

        if (!usersResponse.ok) {
          throw new Error("Failed to fetch users");
        }

        const usersData = await usersResponse.json();
        setUsers(usersData);

        // Fetch Expenses
        const expensesResponse = await fetch(
          "http://localhost:3002/admin/expenses",
          { headers }
        );

        if (!expensesResponse.ok) {
          throw new Error("Failed to fetch expenses");
        }

        const expensesData = await expensesResponse.json();
        setExpenses(expensesData);

        // Fetch Budgets
        const budgetsResponse = await fetch(
          "http://localhost:3002/admin/budgets",
          { headers }
        );

        if (!budgetsResponse.ok) {
          throw new Error("Failed to fetch budgets");
        }

        const budgetsData = await budgetsResponse.json();
        setBudgets(budgetsData);

      } catch (error) {
        console.log("Fetch Admin Data Error:", error);
      }
    };

    fetchAdminData();
  }, []);

  const saveUsers = (updatedUsers) => {
    setUsers(updatedUsers);
    localStorage.setItem("users", JSON.stringify(updatedUsers));
  };



  const saveBudgets = (updatedBudgets) => {
    setBudgets(updatedBudgets);
    localStorage.setItem("monthlyBudgets", JSON.stringify(updatedBudgets));
  };

  // Add User

const addUser = async (e) => {
  e.preventDefault();

  if (!userForm.name.trim() || !userForm.email.trim() || !userForm.password) {
    alert("Please fill in all user details.");
    return;
  }

  if (users.some(
    (user) => user.email.toLowerCase() === userForm.email.trim().toLowerCase()
  )) {
    alert("This email already exists.");
    return;
  }

  const token = localStorage.getItem("token");

  try {
    const response = await fetch(
      "http://localhost:3002/admin/users",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({
          name: userForm.name.trim(),
          email: userForm.email.trim(),
          password: userForm.password,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to add user.");
    }

    setUsers((previousUsers) => [...previousUsers, data.user]);

    setUserForm({
      name: "",
      email: "",
      password: "",
    });

    alert("User added successfully!");

  } catch (error) {
    console.error("Add User Error:", error);
    alert(error.message);
  }
};


  // Edit User

const editUser = async (user) => {
  const newName = prompt("Enter the new name:", user.name);
  if (newName === null || !newName.trim()) return;

  const newEmail = prompt("Enter the new email:", user.email);
  if (newEmail === null || !newEmail.trim()) return;

  const token = localStorage.getItem("token");

  try {
    const response = await fetch(
      `http://localhost:3002/admin/users/${user._id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({
          name: newName.trim(),
          email: newEmail.trim(),
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to update user.");
    }

    setUsers((previousUsers) =>
      previousUsers.map((item) =>
        item._id === user._id ? data.user : item
      )
    );

    alert("User updated successfully!");

  } catch (error) {
    console.error("Edit User Error:", error);
    alert(error.message);
  }
};


  // Delete User
const deleteUser = async (id) => {
  if (!window.confirm("Are you sure you want to delete this user?")) return;

  const token = localStorage.getItem("token");

  try {
    const response = await fetch(
      `http://localhost:3002/admin/users/${id}`,
      {
        method: "DELETE",
        headers: {
          Authorization: "Bearer " + token,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to delete user.");
    }

    setUsers((previousUsers) =>
      previousUsers.filter((user) => user._id !== id)
    );

    setExpenses((previousExpenses) =>
      previousExpenses.filter(
        (expense) => expense.userId?._id !== id
      )
    );

    setBudgets((previousBudgets) =>
      previousBudgets.filter(
        (budget) => budget.userId?._id !== id
      )
    );

    alert("User deleted successfully!");

  } catch (error) {
    console.error("Delete User Error:", error);
    alert(error.message);
  }
};

  // Add Expense
const addExpense = async (e) => {
    e.preventDefault();

    if (
        !expenseForm.userEmail ||
        !expenseForm.expenseName.trim() ||
        !expenseForm.amount ||
        Number(expenseForm.amount) <= 0
    ) {
        alert("Please enter valid expense details.");
        return;
    }

    try {
        const selectedUser = users.find(
            (user) => user.email.toLowerCase() ===
                expenseForm.userEmail.toLowerCase()
        );

        if (!selectedUser) {
            alert("User not found.");
            return;
        }

        const token = localStorage.getItem("token");

        const response = await fetch(
            "http://localhost:3002/admin/expenses",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    userId: selectedUser._id,
                    expenseName: expenseForm.expenseName.trim(),
                    amount: Number(expenseForm.amount),
                    category: expenseForm.category,
                    date: expenseForm.date,
                    notes: ""
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to add expense.");
        }

        setExpenses((prev) => [data.expense, ...prev]);

        setExpenseForm({
            userEmail: "",
            expenseName: "",
            amount: "",
            category: "Food & Drinks",
            date: new Date().toISOString().slice(0, 10),
        });

        alert("Expense added successfully!");

    } catch (error) {
        console.log("Add expense error:", error);
        alert(error.message);
    }
};

  // Edit Expense
  const editExpense = async (expense) => {
    const newName = prompt("Expense name:", expense.expenseName);

    if (newName === null || !newName.trim()) return;

    const newAmount = prompt("Amount (OMR):", expense.amount);

    if (
        newAmount === null ||
        newAmount.trim() === "" ||
        !Number.isFinite(Number(newAmount)) ||
        Number(newAmount) <= 0
    ) {
        alert("Please enter a valid amount.");
        return;
    }

    try {
        const token = localStorage.getItem("token");

        const response = await fetch(
            `http://localhost:3002/admin/expenses/${expense._id}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    expenseName: newName.trim(),
                    amount: Number(newAmount)
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to update expense.");
        }

        setExpenses((prev) =>
            prev.map((item) =>
                item._id === expense._id ? data.expense : item
            )
        );

        alert("Expense updated successfully!");

    } catch (error) {
        console.log("Edit expense error:", error);
        alert(error.message);
    }
};

  // Delete Expense
  const deleteExpense = async (id) => {
    if (!window.confirm("Delete this expense?")) return;

    try {
        const token = localStorage.getItem("token");

        const response = await fetch(
            `http://localhost:3002/admin/expenses/${id}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to delete expense.");
        }

        setExpenses((prev) =>
            prev.filter((expense) => expense._id !== id)
        );

        alert("Expense deleted successfully!");

    } catch (error) {
        console.log("Delete expense error:", error);
        alert(error.message);
    }
};

  // Budget Editing will be connected to MongoDB in the next step.
  
const editBudget = async (user) => {
  const currentMonth = new Date().toISOString().slice(0, 7);

  const currentBudget = budgets.find(
    (budget) =>
      budget.userId &&
      budget.userId._id === user._id &&
      budget.month === currentMonth
  );

  const newBudget = prompt(
    `Enter monthly budget for ${user.name} (OMR):`,
    currentBudget?.amount ?? 0
  );

  if (newBudget === null || newBudget.trim() === "") return;

  const amount = Number(newBudget);

  if (!Number.isFinite(amount) || amount < 0) {
    alert("Please enter a valid budget amount.");
    return;
  }

  const token = localStorage.getItem("token");

  try {
    const response = await fetch(
      "http://localhost:3002/admin/budgets",
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({
          userId: user._id,
          month: currentMonth,
          amount,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to update budget.");
    }

    const budgetsResponse = await fetch(
      "http://localhost:3002/admin/budgets",
      {
        headers: {
          Authorization: "Bearer " + token,
        },
      }
    );

    if (!budgetsResponse.ok) {
      throw new Error("Budget saved, but failed to refresh the list.");
    }

    const updatedBudgets = await budgetsResponse.json();
    setBudgets(updatedBudgets);

    alert("Budget updated successfully!");
  } catch (error) {
    console.error("Edit Budget Error:", error);
    alert(error.message);
  }
};


  // Calculate Total Spent
  const totalSpent = expenses.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  );

  const styles = {
    page: {
      minHeight: "100vh",
      background: "#F8F3FA",
      padding: "30px",
      fontFamily: "Georgia, serif",
      color: "#392A40",
    },
    header: {
      background: "#D8BFD8",
      padding: "25px",
      borderRadius: "18px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: "12px",
    },
    button: {
      background: "#80558C",
      color: "white",
      border: "none",
      borderRadius: "9px",
      padding: "11px 17px",
      cursor: "pointer",
      margin: "4px",
      fontFamily: "Georgia, serif",
    },
    card: {
      background: "white",
      padding: "20px",
      borderRadius: "15px",
      boxShadow: "0 3px 12px #0000000D",
      marginTop: "20px",
    },
    input: {
      fontFamily: "Georgia, serif",
      padding: "11px",
      border: "1px solid #D8C9DD",
      borderRadius: "8px",
      width: "100%",
      boxSizing: "border-box",
      margin: "6px 0 12px",
    },
    table: {
      width: "100%",
      borderCollapse: "collapse",
      marginTop: "15px",
    },
    cell: {
      fontFamily: "Georgia, serif",
      padding: "12px",
      borderBottom: "1px solid #EEE5F0",
      textAlign: "left",
    },
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <h1 style={{ margin: 0 }}>Admin Dashboard</h1>
          <p style={{ marginBottom: 0 }}>
            Manage users, expenses and budgets
          </p>
        </div>

        <button
          style={styles.button}
          onClick={() => navigate("/Login")}
        >
          Logout
        </button>
      </header>

      {/* Dashboard Statistics */}
      <div
        style={{
          display: "flex",
          gap: "15px",
          flexWrap: "wrap",
        }}
      >
        <div
          style={{
            ...styles.card,
            flex: 1,
            minWidth: "150px",
          }}
        >
          <h3>Total Users</h3>
          <h2>{users.length}</h2>
        </div>

        <div
          style={{
            ...styles.card,
            flex: 1,
            minWidth: "150px",
          }}
        >
          <h3>Total Expenses</h3>
          <h2>{expenses.length}</h2>
        </div>

        <div
          style={{
            ...styles.card,
            flex: 1,
            minWidth: "150px",
          }}
        >
          <h3>Total Spent</h3>
          <h2>OMR {totalSpent.toFixed(3)}</h2>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ marginTop: "25px" }}>
        <button
          style={styles.button}
          onClick={() => setActiveTab("users")}
        >
          Users
        </button>

        <button
          style={styles.button}
          onClick={() => setActiveTab("expenses")}
        >
          Expenses
        </button>

        <button
          style={styles.button}
          onClick={() => setActiveTab("budgets")}
        >
          Budgets
        </button>
      </div>

      {/* Users Management */}
      {activeTab === "users" && (
        <section style={styles.card}>
          <h2>Users Management</h2>

          <form onSubmit={addUser}>
            <label>Full Name</label>
            <input
              style={styles.input}
              value={userForm.name}
              onChange={(e) =>
                setUserForm({
                  ...userForm,
                  name: e.target.value,
                })
              }
              placeholder="Enter full name"
            />

            <label>Email</label>
            <input
              style={styles.input}
              type="email"
              value={userForm.email}
              onChange={(e) =>
                setUserForm({
                  ...userForm,
                  email: e.target.value,
                })
              }
              placeholder="Enter email"
            />

            <label>Password</label>
            <input
              style={styles.input}
              type="password"
              value={userForm.password}
              onChange={(e) =>
                setUserForm({
                  ...userForm,
                  password: e.target.value,
                })
              }
              placeholder="Enter password"
            />

            <button style={styles.button} type="submit">
              Add User
            </button>
          </form>

          <h3>All Users</h3>

          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.cell}>Name</th>
                <th style={styles.cell}>Email</th>
                <th style={styles.cell}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr key={user._id || user.id || user.email}>
                  <td style={styles.cell}>{user.name}</td>
                  <td style={styles.cell}>{user.email}</td>

                  <td style={styles.cell}>
                    <button
                      style={styles.button}
                      onClick={() => editUser(user)}
                    >
                      Edit
                    </button>

                    <button
                      style={{
                        ...styles.button,
                        background: "#B85C70",
                      }}
                      onClick={() =>
                        deleteUser(user._id || user.id)
                      }
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {users.length === 0 && (
                <tr>
                  <td style={styles.cell} colSpan="3">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      )}

      {/* Expenses Management */}
      {activeTab === "expenses" && (
        <section style={styles.card}>
          <h2>Expenses Management</h2>

          <form onSubmit={addExpense}>
            <label>Select User</label>

            <select
              style={styles.input}
              value={expenseForm.userEmail}
              onChange={(e) =>
                setExpenseForm({
                  ...expenseForm,
                  userEmail: e.target.value,
                })
              }
            >
              <option value="">Choose a user</option>

              {users.map((user) => (
                <option
                  key={user._id || user.id || user.email}
                  value={user.email}
                >
                  {user.name} ({user.email})
                </option>
              ))}
            </select>

            <label>Expense Name</label>
            <input
              style={styles.input}
              value={expenseForm.expenseName}
              onChange={(e) =>
                setExpenseForm({
                  ...expenseForm,
                  expenseName: e.target.value,
                })
              }
              placeholder="Expense name"
            />

            <label>Amount (OMR)</label>
            <input
              style={styles.input}
              type="number"
              min="0.001"
              step="0.001"
              value={expenseForm.amount}
              onChange={(e) =>
                setExpenseForm({
                  ...expenseForm,
                  amount: e.target.value,
                })
              }
              placeholder="0.000"
            />

            <label>Category</label>
            <select
              style={styles.input}
              value={expenseForm.category}
              onChange={(e) =>
                setExpenseForm({
                  ...expenseForm,
                  category: e.target.value,
                })
              }
            >
              <option>Food & Drinks</option>
              <option>Transport</option>
              <option>Shopping</option>
              <option>Bills</option>
              <option>Other</option>
            </select>

            <label>Date</label>
            <input
              style={styles.input}
              type="date"
              value={expenseForm.date}
              onChange={(e) =>
                setExpenseForm({
                  ...expenseForm,
                  date: e.target.value,
                })
              }
            />

            <button style={styles.button} type="submit">
              Add Expense
            </button>
          </form>

          <h3>All Expenses</h3>

          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.cell}>User</th>
                <th style={styles.cell}>Expense</th>
                <th style={styles.cell}>Amount</th>
                <th style={styles.cell}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {expenses.map((expense) => (
                <tr key={expense._id || expense.id}>
                  <td style={styles.cell}>
                    {expense.userId?.email ||
                      expense.userEmail ||
                      "—"}
                  </td>

                  <td style={styles.cell}>
                    {expense.expenseName}
                  </td>

                  <td style={styles.cell}>
                    OMR {Number(expense.amount).toFixed(3)}
                  </td>

                  <td style={styles.cell}>
                    <button
                      style={styles.button}
                      onClick={() => editExpense(expense)}
                    >
                      Edit
                    </button>

                    <button
                      style={{
                        ...styles.button,
                        background: "#B85C70",
                      }}
                      onClick={() =>
                        deleteExpense(expense._id || expense.id)
                      }
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {expenses.length === 0 && (
                <tr>
                  <td style={styles.cell} colSpan="4">
                    No expenses found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      )}

      {/* Budget Management */}
      {activeTab === "budgets" && (
        <section style={styles.card}>
          <h2>Budget Management</h2>

          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.cell}>User</th>
                <th style={styles.cell}>Monthly Budget</th>
                <th style={styles.cell}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => {
                const userBudget = budgets.find(
                  (budget) =>
                    budget.userId &&
                    budget.userId._id === user._id
                );

                return (
                  <tr key={user._id || user.email}>
                    <td style={styles.cell}>
                      {user.email}
                    </td>

                    <td style={styles.cell}>
                      OMR{" "}
                      {Number(
                        userBudget?.amount ?? 0
                      ).toFixed(3)}
                    </td>

                    <td style={styles.cell}>
                      <button
                        style={styles.button}
onClick={() => editBudget(user)}                      >
                        Edit Budget
                      </button>
                    </td>
                  </tr>
                );
              })}

              {users.length === 0 && (
                <tr>
                  <td style={styles.cell} colSpan="3">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
