import mongoose from "mongoose";

export interface ExpenseDocument {
  userId: mongoose.Types.ObjectId;
  accountId: mongoose.Types.ObjectId;
  amount: number;
  category: string;
  description?: string;
  date: Date;
}

const expenseSchema = new mongoose.Schema<ExpenseDocument>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    accountId: { type: mongoose.Schema.Types.ObjectId, ref: "Account", required: true },
    amount: { type: Number, required: true },
    category: { type: String, required: true },
    description: { type: String },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const Expense = mongoose.model<ExpenseDocument>("Expense", expenseSchema);

export default Expense;
