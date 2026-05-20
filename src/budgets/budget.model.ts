import mongoose from "mongoose";

export interface BudgetDocument {
  userId: mongoose.Types.ObjectId;
  category: string;
  monthlyLimit: number;
  month: number;
  year: number;
}

const budgetSchema = new mongoose.Schema<BudgetDocument>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    category: { type: String, required: true },
    monthlyLimit: { type: Number, required: true },
    month: { type: Number, required: true, min: 1, max: 12 },
    year: { type: Number, required: true },
  },
  { timestamps: true }
);

budgetSchema.index({ userId: 1, category: 1, month: 1, year: 1 }, { unique: true });

const Budget = mongoose.model<BudgetDocument>("Budget", budgetSchema);

export default Budget;
