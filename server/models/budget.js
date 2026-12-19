
import mongoose from "mongoose";

const budgetSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    month: {
        type: String,
        required: true
    },

    amount: {
        type: Number,
        required: true,
        min: 0
    }
});

// One budget per user per month
budgetSchema.index(
    { userId: 1, month: 1 },
    { unique: true }
);

const Budget = mongoose.model("Budget", budgetSchema);

export default Budget;
