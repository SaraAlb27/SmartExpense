import express from "express";
import cors from "cors";
import "dotenv/config";
import mongoose from "mongoose";
import Expense from "./models/expense.js";
import User from "./models/user.js";
import Budget from "./models/budget.js";
import bcrypt from "bcryptjs";
import dns from "node:dns";
import nodemailer from "nodemailer";
import crypto from "node:crypto";
import Notification from "./models/notification.js";
import jwt from "jsonwebtoken";

dns.setServers(["8.8.8.8"]);

const emailTransporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const app = express();

app.get("/test", (req, res) => {
    res.send("Correct server is working!");
});

// Middleware
app.use(express.json({ limit: "5mb" }));
app.use(cors());

app.use((req, res, next) => {
    console.log("REQUEST:", req.method, req.url);
    next();
});

// ==============================
// JWT Authentication Middleware
// ==============================

const authenticateToken = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        const token = authHeader?.startsWith("Bearer ")
            ? authHeader.split(" ")[1]
            : null;

        if (!token) {
            return res.status(401).json({
                message: "Access denied. Token required."
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.userId);

        if (!user) {
            return res.status(401).json({
                message: "User not found."
            });
        }

        req.user = user;
        next();

    } catch (error) {
        return res.status(403).json({
            message: "Invalid or expired token."
        });
    }
};

// ==============================
// Admin Authorization Middleware
// ==============================

const requireAdmin = (req, res, next) => {
if (!req.user || req.user.role !== "admin") {
            return res.status(403).json({
            message: "Access denied. Admin only."
        });
    }

    next();
};

// ==============================
// Find Duplicate Expense
// Same user, name, amount, category and date
// ==============================

const findDuplicateExpense = ({ userId, expenseName, amount, category, date }) =>
    Expense.findOne({
        userId,
        expenseName: expenseName.trim(),
        amount,
        category,
        date
    }).collation({ locale: "en", strength: 2 }); // Ignore capital letters

// ==============================
// GET - Test Admin Protection
// ==============================

app.get(
    "/admin/test",
    authenticateToken,
    requireAdmin,
    (req, res) => {
        res.json({
            message: "Admin access granted!",
            admin: req.user.name
        });
    }
);

// ==============================
// ADMIN - Get All Users
// ==============================

app.get(
    "/admin/users",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const users = await User.find()
                .select("-password -resetCode -resetCodeExpires")
                .sort({ name: 1 });

            res.json(users);

        } catch (error) {
            console.log("Admin users error:", error);

            res.status(500).json({
                message: "Failed to get users."
            });
        }
    }
);

// ==============================
// ADMIN - Add New User
// ==============================

app.post(
    "/admin/users",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const { name, email, password } = req.body;

            if (!name || !email || !password) {
                return res.status(400).json({
                    message: "Please fill in all fields."
                });
            }

            const normalizedEmail = email.trim().toLowerCase();

            const existingUser = await User.findOne({
                email: normalizedEmail
            });

            if (existingUser) {
                return res.status(409).json({
                    message: "This email already exists."
                });
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            const newUser = await User.create({
                name: name.trim(),
                email: normalizedEmail,
                password: hashedPassword,
                role: "user"
            });

            res.status(201).json({
                message: "User added successfully!",
                user: {
                    _id: newUser._id,
                    name: newUser.name,
                    email: newUser.email,
                    role: newUser.role
                }
            });

        } catch (error) {
            console.log("Admin Add User Error:", error);

            res.status(500).json({
                message: "Failed to add user."
            });
        }
    }
);

// ==============================
// ADMIN - Update User
// ==============================

app.put(
    "/admin/users/:id",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const { name, email } = req.body;

            if (!name || !email) {
                return res.status(400).json({
                    message: "Name and email are required."
                });
            }

            const normalizedEmail = email.trim().toLowerCase();

            const existingUser = await User.findOne({
                email: normalizedEmail,
                _id: { $ne: req.params.id }
            });

            if (existingUser) {
                return res.status(409).json({
                    message: "This email already exists."
                });
            }

            const updatedUser = await User.findByIdAndUpdate(
                req.params.id,
                {
                    name: name.trim(),
                    email: normalizedEmail
                },
                {
                    new: true,
                    runValidators: true
                }
            ).select("-password -resetCode -resetCodeExpires");

            if (!updatedUser) {
                return res.status(404).json({
                    message: "User not found."
                });
            }

            res.json({
                message: "User updated successfully!",
                user: updatedUser
            });

        } catch (error) {
            console.log("Admin Update User Error:", error);

            res.status(500).json({
                message: "Failed to update user."
            });
        }
    }
);

// ==============================
// ADMIN - Delete User
// ==============================

app.delete(
    "/admin/users/:id",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const user = await User.findById(req.params.id);

            if (!user) {
                return res.status(404).json({
                    message: "User not found."
                });
            }

            if (user._id.toString() === req.user._id.toString()) {
                return res.status(400).json({
                    message: "You cannot delete your own admin account."
                });
            }

            if (user.role === "admin") {
                return res.status(403).json({
                    message: "Admin accounts cannot be deleted here."
                });
            }

            await User.findByIdAndDelete(req.params.id);

            await Expense.deleteMany({
                userId: req.params.id
            });

            await Budget.deleteMany({
                userId: req.params.id
            });

            res.json({
                message: "User and related data deleted successfully."
            });

        } catch (error) {
            console.log("Admin Delete User Error:", error);

            res.status(500).json({
                message: "Failed to delete user."
            });
        }
    }
);

// ==============================
// ADMIN - Get All Expenses
// ==============================

app.get(
    "/admin/expenses",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const expenses = await Expense.find()
                .populate("userId", "name email")
                .sort({ date: -1 });

            res.json(expenses);

        } catch (error) {
            console.log("Admin expenses error:", error);

            res.status(500).json({
                message: "Failed to get expenses."
            });
        }
    }
);

// ==============================
// ADMIN - Get All Budgets
// ==============================

app.get(
    "/admin/budgets",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const budgets = await Budget.find()
                .populate("userId", "name email")
                .sort({ month: -1 });

            res.json(budgets);

        } catch (error) {
            console.log("Admin budgets error:", error);

            res.status(500).json({
                message: "Failed to get budgets."
            });
        }
    }
);

// ==============================
// ADMIN - Add Expense
// ==============================

app.post(
    "/admin/expenses",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const {
                userId,
                expenseName,
                amount,
                category,
                date,
                notes
            } = req.body;

            if (
                !userId ||
                !expenseName?.trim() ||
                amount === undefined ||
                !category ||
                !date
            ) {
                return res.status(400).json({
                    message: "Please provide all required expense details."
                });
            }

            if (!mongoose.Types.ObjectId.isValid(userId)) {
                return res.status(400).json({
                    message: "Invalid user ID."
                });
            }

            const expenseAmount = Number(amount);

            if (!Number.isFinite(expenseAmount) || expenseAmount <= 0) {
                return res.status(400).json({
                    message: "Please enter a valid expense amount."
                });
            }

            const userExists = await User.findById(userId);

            if (!userExists) {
                return res.status(404).json({
                    message: "User not found."
                });
            }

            // Do not save the same expense twice
            const duplicate = await findDuplicateExpense({
                userId,
                expenseName,
                amount: expenseAmount,
                category,
                date
            });

            if (duplicate) {
                return res.status(409).json({
                    message: "This expense already exists."
                });
            }

            const newExpense = await Expense.create({
                userId,
                expenseName: expenseName.trim(),
                amount: expenseAmount,
                category,
                date,
                notes: notes || ""
            });

            const savedExpense = await Expense.findById(newExpense._id)
                .populate("userId", "name email");

            res.status(201).json({
                message: "Expense added successfully!",
                expense: savedExpense
            });

        } catch (error) {
            console.log("Admin Add Expense Error:", error);

            res.status(500).json({
                message: "Failed to add expense."
            });
        }
    }
);

// ==============================
// ADMIN - Edit Expense
// ==============================

app.put(
    "/admin/expenses/:id",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const { expenseName, amount } = req.body;

            if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
                return res.status(400).json({
                    message: "Invalid expense ID."
                });
            }

            if (!expenseName?.trim() || amount === undefined) {
                return res.status(400).json({
                    message: "Expense name and amount are required."
                });
            }

            const expenseAmount = Number(amount);

            if (!Number.isFinite(expenseAmount) || expenseAmount <= 0) {
                return res.status(400).json({
                    message: "Please enter a valid expense amount."
                });
            }

            const updatedExpense = await Expense.findByIdAndUpdate(
                req.params.id,
                {
                    $set: {
                        expenseName: expenseName.trim(),
                        amount: expenseAmount
                    }
                },
                {
                    new: true,
                    runValidators: true
                }
            ).populate("userId", "name email");

            if (!updatedExpense) {
                return res.status(404).json({
                    message: "Expense not found."
                });
            }

            res.json({
                message: "Expense updated successfully!",
                expense: updatedExpense
            });

        } catch (error) {
            console.log("Admin Edit Expense Error:", error);

            res.status(500).json({
                message: "Failed to update expense."
            });
        }
    }
);

// ==============================
// ADMIN - Delete Expense
// ==============================

app.delete(
    "/admin/expenses/:id",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
                return res.status(400).json({
                    message: "Invalid expense ID."
                });
            }

            const deletedExpense = await Expense.findByIdAndDelete(
                req.params.id
            );

            if (!deletedExpense) {
                return res.status(404).json({
                    message: "Expense not found."
                });
            }

            res.json({
                message: "Expense deleted successfully!"
            });

        } catch (error) {
            console.log("Admin Delete Expense Error:", error);

            res.status(500).json({
                message: "Failed to delete expense."
            });
        }
    }
);

// ==============================
// ADMIN - Create or Update User Budget
// ==============================

app.put(
    "/admin/budgets",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const { userId, month, amount } = req.body;

            if (!userId || !month || amount === undefined) {
                return res.status(400).json({
                    message: "User ID, month and amount are required."
                });
            }

            const budgetAmount = Number(amount);

            if (!Number.isFinite(budgetAmount) || budgetAmount < 0) {
                return res.status(400).json({
                    message: "Please enter a valid budget amount."
                });
            }

            const userExists = await User.findById(userId);

            if (!userExists) {
                return res.status(404).json({
                    message: "User not found."
                });
            }

            const budget = await Budget.findOneAndUpdate(
                { userId, month },
                { $set: { amount: budgetAmount } },
                {
                    new: true,
                    upsert: true,
                    runValidators: true,
                    setDefaultsOnInsert: true
                }
            );

            res.json({
                message: "Budget saved successfully!",
                budget
            });

        } catch (error) {
            console.log("Admin update budget error:", error);

            res.status(500).json({
                message: "Failed to save budget."
            });
        }
    }
);

// ==============================
// POST - Register new user
// ==============================


app.post("/register", async (req, res) => {
    try {
        const { name, email, password, gender } = req.body;

        // Required fields
        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !name.trim() ||
            !email.trim() ||
            !password ||
            !gender
        ) {
            return res.status(400).json({
                message: "Please fill in all required fields."
            });
        }

        // Name validation
        const trimmedName = name.trim();

        if (trimmedName.length < 3 || trimmedName.length > 50) {
            return res.status(400).json({
                message: "Name must be between 3 and 50 characters."
            });
        }

        if (!/^[\p{L}\s'-]+$/u.test(trimmedName)) {
            return res.status(400).json({
                message: "Name can contain letters only."
            });
        }

        // Email validation
        const normalizedEmail = email.trim().toLowerCase();

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(normalizedEmail)) {
            return res.status(400).json({
                message: "Please enter a valid email address."
            });
        }

        // Password validation
        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters."
            });
        }

        if (!/[A-Z]/.test(password)) {
            return res.status(400).json({
                message: "Password must contain an uppercase letter."
            });
        }

        if (!/[a-z]/.test(password)) {
            return res.status(400).json({
                message: "Password must contain a lowercase letter."
            });
        }

        if (!/[0-9]/.test(password)) {
            return res.status(400).json({
                message: "Password must contain a number."
            });
        }

        if (!/[^A-Za-z0-9\s]/.test(password)) {
            return res.status(400).json({
                message: "Password must contain a special character."
            });
        }

        // Gender validation
        if (!["Female", "Male"].includes(gender)) {
            return res.status(400).json({
                message: "Please select a valid gender."
            });
        }

        // Check existing email
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered."
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const newUser = await User.create({
            name: trimmedName,
            email: normalizedEmail,
            password: hashedPassword,
            gender,
            role: "user"
        });

        res.status(201).json({
            message: "Account created successfully!",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                gender: newUser.gender,
                role: newUser.role
            }
        });

    } catch (err) {
        console.log("Register error:", err.message);

        res.status(500).json({
            message: "Error creating account."
        });
    }
});


// ==============================
// POST - Login
// ==============================

app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).send("Please enter email and password.");
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user) {
            return res.status(401).send("Invalid email or password.");
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).send("Invalid email or password.");
        }

        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        console.log("TOKEN CREATED:", !!token);

        res.json({
            message: "Login successful!",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                gender: user.gender,
                profileImage: user.profileImage
            }
        });

    } catch (err) {
        console.log(err.message);
        res.status(500).send("Error logging in.");
    }
});

// ==============================
// POST - Forgot Password
// ==============================

app.post("/forgotPassword", async (req, res) => {
    try {
        const email = req.body.email?.toLowerCase().trim();

        if (!email) {
            return res.status(400).json({
                message: "Please enter your email."
            });
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                message: "No account found with this email."
            });
        }

        const resetCode = crypto
            .randomInt(100000, 1000000)
            .toString();

        user.resetCode = resetCode;
        user.resetCodeExpires = new Date(Date.now() + 10 * 60 * 1000);

        await user.save();

        await emailTransporter.sendMail({
            from: process.env.EMAIL_USER,
            to: user.email,
            subject: "SmartExpense - Password Reset Code",
            text: `Your password reset code is: ${resetCode}. It expires in 10 minutes.`
        });

        res.json({
            message: "Verification code sent successfully!"
        });

    } catch (err) {
        console.log("Forgot password error:", err.message);

        res.status(500).json({
            message: "Unable to send verification code. Please try again."
        });
    }
});

// ==============================
// POST - Verify Reset Code
// ==============================

app.post("/verifyCode", async (req, res) => {
    try {
        const { email, resetCode } = req.body;

        if (!email || !resetCode) {
            return res.status(400).json({
                message: "Email and verification code are required."
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        if (
            !user.resetCode ||
            user.resetCode !== resetCode ||
            !user.resetCodeExpires ||
            user.resetCodeExpires < new Date()
        ) {
            return res.status(400).json({
                message: "Invalid or expired verification code."
            });
        }

        res.json({
            message: "Code verified successfully!"
        });

    } catch (err) {
        console.log("Verify code error:", err.message);

        res.status(500).json({
            message: "Error verifying code."
        });
    }
});

// ==============================
// POST - Reset Password
// ==============================

app.post("/resetPassword", async (req, res) => {
    try {
        const { email, resetCode, newPassword } = req.body;

        if (!email || !resetCode || !newPassword) {
            return res.status(400).json({
                message: "Please provide all required details."
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters."
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        if (
            !user.resetCode ||
            user.resetCode !== resetCode ||
            !user.resetCodeExpires ||
            user.resetCodeExpires < new Date()
        ) {
            return res.status(400).json({
                message: "Invalid or expired verification code."
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);

        user.resetCode = null;
        user.resetCodeExpires = null;

        await user.save();

        res.json({
            message: "Password reset successfully!"
        });

    } catch (err) {
        console.log("Reset password error:", err.message);

        res.status(500).json({
            message: "Error resetting password."
        });
    }
});

// ==============================
// POST - Add new expense
// ==============================

app.post("/addExpense", authenticateToken, async (req, res) => {
    try {
        const {
            expenseName,
            amount,
            category,
            date,
            notes,
            location
        } = req.body;

        // Required fields validation
        if (
            typeof expenseName !== "string" ||
            !expenseName.trim() ||
            amount === undefined ||
            !category ||
            !date
        ) {
            return res.status(400).json({
                message: "Please provide all required expense details."
            });
        }

        // Amount validation
        const expenseAmount = Number(amount);

        if (!Number.isFinite(expenseAmount) || expenseAmount <= 0) {
            return res.status(400).json({
                message: "Please enter a valid amount."
            });
        }

        // Location validation (optional)
        let savedLocation = null;

        if (location !== undefined && location !== null) {

            if (
                typeof location !== "object" ||
                Array.isArray(location)
            ) {
                return res.status(400).json({
                    message: "Invalid location data."
                });
            }

            const latitude = Number(location.latitude);
            const longitude = Number(location.longitude);

            if (
                location.latitude === undefined ||
                location.longitude === undefined ||
                location.latitude === null ||
                location.longitude === null ||
                !Number.isFinite(latitude) ||
                !Number.isFinite(longitude) ||
                latitude < -90 ||
                latitude > 90 ||
                longitude < -180 ||
                longitude > 180
            ) {
                return res.status(400).json({
                    message: "Invalid location coordinates."
                });
            }

            savedLocation = {
                latitude,
                longitude
            };
        }

        // Get logged-in user ID from JWT
        const userId = req.user._id;

        // Do not save the same expense twice
        const duplicate = await findDuplicateExpense({
            userId,
            expenseName,
            amount: expenseAmount,
            category,
            date
        });

        if (duplicate) {
            return res.status(409).json({
                message: "This expense already exists."
            });
        }

        // Save expense with optional location
        const newExpense = await Expense.create({
            userId,
            expenseName: expenseName.trim(),
            amount: expenseAmount,
            category,
            date,
            notes: notes || "",
            location: savedLocation
        });

        // Check current month's budget
        try {
            const now = new Date();

            const month =
                now.getFullYear() + "-" +
                String(now.getMonth() + 1).padStart(2, "0");

            const budget = await Budget.findOne({
                userId,
                month
            });

            if (budget && Number(budget.amount) > 0) {

                const allExpenses = await Expense.find({ userId });

                const monthlyExpenses = allExpenses.filter((expense) => {
                    const expenseDate = new Date(expense.date);

                    return (
                        !isNaN(expenseDate.getTime()) &&
                        expenseDate.getFullYear() === now.getFullYear() &&
                        expenseDate.getMonth() === now.getMonth()
                    );
                });

                const totalSpent = monthlyExpenses.reduce(
                    (total, expense) =>
                        total + Number(expense.amount || 0),
                    0
                );

                const percentage =
                    (totalSpent / Number(budget.amount)) * 100;

                if (percentage >= 85) {

                    const monthStart = new Date(
                        now.getFullYear(),
                        now.getMonth(),
                        1
                    );

                    const existingWarning = await Notification.findOne({
                        userId,
                        type: "budget-warning",
                        createdAt: { $gte: monthStart }
                    });

                    if (!existingWarning) {
                        await Notification.create({
                            userId,
                            title: "Budget Warning",
                            message: `You've used ${Math.round(percentage)}% of your OMR ${Number(budget.amount).toFixed(3)} monthly budget.`,
                            type: "budget-warning"
                        });
                    }
                }
            }

        } catch (notificationError) {
            console.log(
                "Budget warning error:",
                notificationError
            );
        }

        res.status(201).json({
            message: "Expense Added!",
            expense: newExpense
        });

    } catch (err) {
        console.log("Add expense error:", err);

        res.status(500).json({
            message: "Error adding expense."
        });
    }
});


// ==============================
// GET - Display all expenses
// ==============================

app.get("/allExpenses", authenticateToken, async (req, res) => {
    try {
        const myResult = await Expense.find({
            userId: req.user._id
        }).sort({ date: -1 });

        res.json(myResult);

    } catch (err) {
        console.log("Get expenses error:", err.message);

        res.status(500).json({
            message: "Error getting expenses."
        });
    }
});

// ==============================
// PUT - Update expense
// ==============================

app.put("/updateExpense/:id", authenticateToken, async (req, res) => {
    try {
        const { expenseName, amount, category, date, notes } = req.body;

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid expense ID."
            });
        }

        if (
            !expenseName?.trim() ||
            amount === undefined ||
            !category ||
            !date
        ) {
            return res.status(400).json({
                message: "Please provide all required expense details."
            });
        }

        const expenseAmount = Number(amount);

        if (!Number.isFinite(expenseAmount) || expenseAmount <= 0) {
            return res.status(400).json({
                message: "Please enter a valid amount."
            });
        }

        const updatedExpense = await Expense.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user._id
            },
            {
                expenseName: expenseName.trim(),
                amount: expenseAmount,
                category,
                date,
                notes: notes || ""
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedExpense) {
            return res.status(404).json({
                message: "Expense not found."
            });
        }

        res.json({
            message: "Expense Updated!",
            expense: updatedExpense
        });

    } catch (err) {
        console.log("Update expense error:", err.message);

        res.status(500).json({
            message: "Error updating expense."
        });
    }
});

// ==============================
// DELETE - Delete expense
// ==============================

app.delete("/deleteExpense/:id", authenticateToken, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid expense ID."
            });
        }

        const deletedExpense = await Expense.findOneAndDelete({
            _id: req.params.id,
            userId: req.user._id
        });

        if (!deletedExpense) {
            return res.status(404).json({
                message: "Expense not found."
            });
        }

        res.json({
            message: "Expense Deleted!"
        });

    } catch (err) {
        console.log("Delete expense error:", err.message);

        res.status(500).json({
            message: "Error deleting expense."
        });
    }
});

// ==============================
// POST - Save monthly budget
// ==============================

app.post("/saveBudget", authenticateToken, async (req, res) => {
    try {
        const { month, amount } = req.body;
        const userId = req.user._id;

        if (!month || amount === undefined) {
            return res.status(400).json({
                message: "Please provide all budget details."
            });
        }

        if (!/^\d{4}-\d{2}$/.test(month)) {
            return res.status(400).json({
                message: "Invalid month."
            });
        }

        const budgetAmount = Number(amount);

        if (!Number.isFinite(budgetAmount) || budgetAmount <= 0) {
            return res.status(400).json({
                message: "Invalid budget amount."
            });
        }

        const budget = await Budget.findOneAndUpdate(
            { userId, month },
            { $set: { amount: budgetAmount } },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        // Check monthly spending
        const allExpenses = await Expense.find({ userId });

        const monthlyExpenses = allExpenses.filter((expense) => {
            const expenseDate = new Date(expense.date);

            return (
                !isNaN(expenseDate.getTime()) &&
                expenseDate.getFullYear() === Number(month.slice(0, 4)) &&
                expenseDate.getMonth() === Number(month.slice(5, 7)) - 1
            );
        });

        const totalSpent = monthlyExpenses.reduce(
            (total, expense) => total + Number(expense.amount || 0),
            0
        );

        const percentage = (totalSpent / budgetAmount) * 100;

        if (percentage >= 85) {
            const monthStart = new Date(
                Number(month.slice(0, 4)),
                Number(month.slice(5, 7)) - 1,
                1
            );

            const existingWarning = await Notification.findOne({
                userId,
                type: "budget-warning",
                createdAt: { $gte: monthStart }
            });

            if (!existingWarning) {
                await Notification.create({
                    userId,
                    title: "Budget Warning",
                    message: `You've used ${Math.round(percentage)}% of your OMR ${budgetAmount.toFixed(3)} monthly budget.`,
                    type: "budget-warning"
                });
            }
        }

        res.json({
            message: "Budget saved successfully!",
            budget
        });

    } catch (err) {
        console.log("Save budget error:", err.message);

        res.status(500).json({
            message: "Error saving budget."
        });
    }
});

// ==============================
// GET - Get monthly budget
// ==============================

app.get("/getBudget/:month", authenticateToken, async (req, res) => {
    try {
        const userId = req.user._id;
        const { month } = req.params;

        if (!/^\d{4}-\d{2}$/.test(month)) {
            return res.status(400).json({
                message: "Invalid month."
            });
        }

        const budget = await Budget.findOne({
            userId,
            month
        });

        res.json(budget);

    } catch (err) {
        console.log("Get budget error:", err.message);

        res.status(500).json({
            message: "Error getting budget."
        });
    }
});
//===============================
// PUT - Update User Profile
// ==============================

app.put("/updateProfile/:id", authenticateToken, async (req, res) => {
    try {
        const userId = req.user._id.toString();

        if (req.params.id !== userId) {
            return res.status(403).json({
                message: "You can only update your own profile."
            });
        }

        const { name, profileImage, password } = req.body;

        // Name validation
        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                message: "Name is required."
            });
        }

        const trimmedName = name.trim();

        if (trimmedName.length < 3 || trimmedName.length > 50) {
            return res.status(400).json({
                message: "Name must be between 3 and 50 characters."
            });
        }

        if (!/^[\p{L}\s'-]+$/u.test(trimmedName)) {
            return res.status(400).json({
                message: "Name can contain letters only."
            });
        }

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        // Update name and profile image only
        user.name = trimmedName;

        if (profileImage !== undefined) {
            user.profileImage = profileImage;
        }

        // Password validation (optional)
        if (password) {
            if (typeof password !== "string" || password.length < 8) {
                return res.status(400).json({
                    message: "Password must be at least 8 characters."
                });
            }

            if (!/[A-Z]/.test(password)) {
                return res.status(400).json({
                    message: "Password must contain an uppercase letter."
                });
            }

            if (!/[a-z]/.test(password)) {
                return res.status(400).json({
                    message: "Password must contain a lowercase letter."
                });
            }

            if (!/[0-9]/.test(password)) {
                return res.status(400).json({
                    message: "Password must contain a number."
                });
            }

            if (!/[^A-Za-z0-9\s]/.test(password)) {
                return res.status(400).json({
                    message: "Password must contain a special character."
                });
            }

            user.password = await bcrypt.hash(password, 10);
        }

        await user.save();

        res.json({
            message: "Profile updated successfully!",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                profileImage: user.profileImage,
                gender: user.gender,
                role: user.role
            }
        });

    } catch (error) {
        console.log("Update profile error:", error);

        res.status(500).json({
            message: "Error updating profile."
        });
    }
});



// ==============================
// GET - Get notifications for logged-in user
// ==============================

app.get("/notifications", authenticateToken, async (req, res) => {
    try {
        const notifications = await Notification.find({
            userId: req.user._id
        }).sort({ createdAt: -1 });

        res.json(notifications);

    } catch (error) {
        console.log("Get notifications error:", error);

        res.status(500).json({
            message: "Unable to load notifications."
        });
    }
});

// ==============================
// POST - Add a new notification
// ==============================

app.post("/addNotification", authenticateToken, async (req, res) => {
    try {
        const { title, message, type } = req.body;

        if (!title || !message || !type) {
            return res.status(400).json({
                message: "All fields are required."
            });
        }

        const notification = await Notification.create({
            userId: req.user._id,
            title,
            message,
            type
        });

        res.status(201).json(notification);

    } catch (error) {
        console.log("Add notification error:", error);

        res.status(500).json({
            message: "Failed to add notification."
        });
    }
});

// ==============================
// PUT - Mark all notifications as read
// ==============================

app.put("/notifications/read", authenticateToken, async (req, res) => {
    try {
        await Notification.updateMany(
            {
                userId: req.user._id,
                isRead: false
            },
            {
                $set: { isRead: true }
            }
        );

        res.json({
            message: "All notifications marked as read."
        });

    } catch (error) {
        console.log("Mark notifications as read error:", error);

        res.status(500).json({
            message: "Unable to update notifications."
        });
    }
});

// ==============================
// Connect to MongoDB and Start Server
// ==============================

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("Database connected!");

        app.listen(process.env.PORT || 3002, "0.0.0.0", () => {
        console.log("Server running!");
});
    })
    .catch((err) => {
        console.log("Database connection error:", err);
    });