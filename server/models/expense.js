
import mongoose from "mongoose";

// Create schema for expense details
const expenseSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    expenseName: {
        type: String,
        required: true
    },

    amount: {
        type: Number,
        required: true
    },

    category: {
        type: String,
        required: true
    },

    date: {
        type: String,
        required: true
    },

    notes: {
        type: String
    },

    // Expense Location (Optional)
    location: {
        latitude: {
            type: Number
        },
        longitude: {
            type: Number
        }
    }
});

// Create Expense model
const Expense = mongoose.model("Expense", expenseSchema);

export default Expense;
