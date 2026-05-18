import { Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import Expense from "./expense.model";
import Account from "../accounts/account.model";

export const addExpense = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { accountId, amount, category, description, date } = req.body as {
      accountId: string;
      amount: number;
      category: string;
      description?: string;
      date?: string;
    };

    const account = await Account.findOne({ _id: accountId, userId });
    if (!account) {
      res.status(404).json({ success: false, message: "Account not found" });
      return;
    }

    const expense = await Expense.create({
      userId,
      accountId,
      amount,
      category,
      date: date ? new Date(date) : new Date(),
      ...(description !== undefined && { description }),
    });

    await Account.findByIdAndUpdate(accountId, { $inc: { balance: -amount } });

    res.status(201).json({ success: true, data: expense });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getExpenses = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const filter: Record<string, unknown> = { userId };

    if (req.query["accountId"]) {
      filter["accountId"] = req.query["accountId"];
    }

    const expenses = await Expense.find(filter)
      .populate("accountId", "bankName lastFiveDigits cardType")
      .sort({ date: -1 });

    res.json({ success: true, data: expenses });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const deleteExpense = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const expense = await Expense.findOneAndDelete({ _id: req.params["id"], userId });

    if (!expense) {
      res.status(404).json({ success: false, message: "Expense not found" });
      return;
    }

    res.json({ success: true, message: "Expense deleted" });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
};
