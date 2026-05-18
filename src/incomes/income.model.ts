import mongoose from "mongoose";

export interface IncomeDocument {
  userId: mongoose.Types.ObjectId;
  accountId: mongoose.Types.ObjectId;
  amount: number;
  source: string;
  description?: string;
  date: Date;
}

const incomeSchema = new mongoose.Schema<IncomeDocument>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    accountId: { type: mongoose.Schema.Types.ObjectId, ref: "Account", required: true },
    amount: { type: Number, required: true },
    source: { type: String, required: true },
    description: { type: String },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const Income = mongoose.model<IncomeDocument>("Income", incomeSchema);

export default Income;
