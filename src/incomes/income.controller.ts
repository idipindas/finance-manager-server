import { Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import Income from "./income.model";
import Account from "../accounts/account.model";

export const addIncome = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { accountId, amount, source, description, date } = req.body as {
      accountId: string;
      amount: number;
      source: string;
      description?: string;
      date?: string;
    };

    const account = await Account.findOne({ _id: accountId, userId });
    if (!account) {
      res.status(404).json({ success: false, message: "Account not found" });
      return;
    }

    const income = await Income.create({
      userId,
      accountId,
      amount,
      source,
      date: date ? new Date(date) : new Date(),
      ...(description !== undefined && { description }),
    });

    await Account.findByIdAndUpdate(accountId, { $inc: { balance: amount } });

    res.status(201).json({ success: true, data: income });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getIncomes = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const filter: Record<string, unknown> = { userId };

    if (req.query["accountId"]) {
      filter["accountId"] = req.query["accountId"];
    }

    const incomes = await Income.find(filter)
      .populate("accountId", "bankName lastFiveDigits cardType")
      .sort({ date: -1 });

    res.json({ success: true, data: incomes });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const deleteIncome = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const income = await Income.findOneAndDelete({ _id: req.params["id"], userId });

    if (!income) {
      res.status(404).json({ success: false, message: "Income not found" });
      return;
    }

    // reverse the credited amount when income record is deleted
    await Account.findByIdAndUpdate(income.accountId, { $inc: { balance: -income.amount } });

    res.json({ success: true, message: "Income deleted" });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
};
