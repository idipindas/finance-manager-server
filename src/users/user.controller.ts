import { Request, Response } from "express";
import User from "./user.model";

export const createUser = async (req: Request, res: Response) => {
  try {
    const user = await User.create(req.body);
    // Implement user creation logic here
    res
      .status(201)
      .json({ success: true, message: "User created successfully" });
  } catch (error) {
    console.error("Error creating user:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
export const loginUser = async (req: Request, res: Response) => {
  try {
    const user = await User.create(req.body);
    // Implement user creation logic here
    res
      .status(201)
      .json({ success: true, message: "User created successfully" });
  } catch (error) {
    console.error("Error creating user:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
