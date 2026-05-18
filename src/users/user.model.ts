import mongoose from "mongoose";

export interface UserDocument {
  name: string;
  email: string;
  password: string;
  refreshToken?: string;
}

const userSchema = new mongoose.Schema<UserDocument>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    refreshToken: { type: String },
  },
  {
    timestamps: true,
  },
);
const User = mongoose.model<UserDocument>("User", userSchema);

export default User;
