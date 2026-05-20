import mongoose from "mongoose";

export interface Participant {
  name: string;
  share: number;
  isPaid: boolean;
  isYou: boolean; // true when paidBy=friend to mark the user's own share
}

export interface SplitDocument {
  userId: mongoose.Types.ObjectId;
  title: string;
  totalAmount: number;
  paidBy: "self" | "friend";
  friendName?: string;
  participants: Participant[];
  date: Date;
  category?: string;
}

const participantSchema = new mongoose.Schema<Participant>(
  {
    name: { type: String, required: true },
    share: { type: Number, required: true },
    isPaid: { type: Boolean, default: false },
    isYou: { type: Boolean, default: false },
  },
  { _id: false }
);

const splitSchema = new mongoose.Schema<SplitDocument>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    totalAmount: { type: Number, required: true },
    paidBy: { type: String, enum: ["self", "friend"], required: true },
    friendName: { type: String },
    participants: { type: [participantSchema], required: true },
    date: { type: Date, default: Date.now },
    category: { type: String },
  },
  { timestamps: true }
);

const Split = mongoose.model<SplitDocument>("Split", splitSchema);

export default Split;
