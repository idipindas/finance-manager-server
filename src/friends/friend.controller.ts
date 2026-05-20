import { Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import Friend from "./friend.model";

export const addFriend = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { name } = req.body as { name: string };

    if (!name?.trim()) {
      res.status(400).json({ success: false, message: "name is required" });
      return;
    }

    const existing = await Friend.findOne({ userId, name: name.trim() });
    if (existing) {
      res.status(409).json({ success: false, message: "Friend already exists" });
      return;
    }

    const friend = await Friend.create({ userId, name: name.trim() });
    res.status(201).json({ success: true, data: friend });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getFriends = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const friends = await Friend.find({ userId }).sort({ name: 1 });
    res.json({ success: true, data: friends });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const deleteFriend = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const friend = await Friend.findOneAndDelete({ _id: req.params["id"], userId });

    if (!friend) {
      res.status(404).json({ success: false, message: "Friend not found" });
      return;
    }

    res.json({ success: true, message: "Friend removed" });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
};
