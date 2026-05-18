import mongoose from "mongoose";

export interface AccountDocument {
  userId: mongoose.Types.ObjectId;
  bankName: string;
  lastFiveDigits: string;
  cardType: "debit" | "credit";
  balance?: number;
}

const accountSchema = new mongoose.Schema<AccountDocument>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    bankName: { type: String, required: true },
    lastFiveDigits: { type: String, required: true, length: 5 },
    cardType: { type: String, enum: ["debit", "credit"], required: true },
    balance: { type: Number },
  },
  { timestamps: true }
);

const Account = mongoose.model<AccountDocument>("Account", accountSchema);

export default Account;
