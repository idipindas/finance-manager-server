import { Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import Account from "./account.model";

export const addAccount = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { bankName, lastFiveDigits, cardType, balance } = req.body as {
      bankName: string;
      lastFiveDigits: string;
      cardType: "debit" | "credit";
      balance?: number;
    };

    if (!/^\d{5}$/.test(lastFiveDigits)) {
      res.status(400).json({ success: false, message: "lastFiveDigits must be exactly 5 digits" });
      return;
    }

    const account = await Account.create({
      userId,
      bankName,
      lastFiveDigits,
      cardType,
      ...(balance !== undefined && { balance }),
    });
    res.status(201).json({ success: true, data: account });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getAccounts = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const accounts = await Account.find({ userId });
    res.json({ success: true, data: accounts });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const deleteAccount = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const account = await Account.findOneAndDelete({ _id: req.params["id"], userId });

    if (!account) {
      res.status(404).json({ success: false, message: "Account not found" });
      return;
    }

    res.json({ success: true, message: "Account removed" });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
};
