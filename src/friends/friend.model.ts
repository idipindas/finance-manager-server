import mongoose from "mongoose";

export interface FriendDocument {
  userId: mongoose.Types.ObjectId;
  name: string;
}

const friendSchema = new mongoose.Schema<FriendDocument>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
  },
  { timestamps: true }
);

friendSchema.index({ userId: 1, name: 1 }, { unique: true });

const Friend = mongoose.model<FriendDocument>("Friend", friendSchema);

export default Friend;
