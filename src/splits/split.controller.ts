import { Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import Split from "./split.model";
import Expense from "../expenses/expense.model";
import Income from "../incomes/income.model";
import Account from "../accounts/account.model";

export const createSplit = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { title, totalAmount, paidBy, friendName, participants, date, category } = req.body as {
      title: string;
      totalAmount: number;
      paidBy: "self" | "friend";
      friendName?: string;
      participants: { name: string; share: number; isYou?: boolean }[];
      date?: string;
      category?: string;
    };

    if (!title?.trim()) {
      res.status(400).json({ success: false, message: "title is required" });
      return;
    }
    if (totalAmount == null || isNaN(Number(totalAmount))) {
      res.status(400).json({ success: false, message: "totalAmount is required" });
      return;
    }
    if (!paidBy) {
      res.status(400).json({ success: false, message: "paidBy is required ('self' or 'friend')" });
      return;
    }
    if (!["self", "friend"].includes(paidBy)) {
      res.status(400).json({ success: false, message: "paidBy must be 'self' or 'friend'" });
      return;
    }
    if (!Array.isArray(participants) || participants.length === 0) {
      res.status(400).json({ success: false, message: "participants must be a non-empty array" });
      return;
    }

    const split = await Split.create({
      userId,
      title: title.trim(),
      totalAmount,
      paidBy,
      ...(friendName !== undefined && { friendName: friendName.trim() }),
      participants: participants.map((p) => ({
        name: p.name,
        share: p.share,
        isPaid: false,
        isYou: p.isYou ?? false,
      })),
      date: date ? new Date(date) : new Date(),
      ...(category !== undefined && { category }),
    });

    res.status(201).json({ success: true, data: split });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getSplits = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const splits = await Split.find({ userId }).sort({ date: -1 });
    res.json({ success: true, data: splits });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getBalanceSummary = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const splits = await Split.find({ userId });

    let youAreOwed = 0;
    let youOwe = 0;

    for (const split of splits) {
      if (split.paidBy === "self") {
        // friends owe the user their unpaid shares
        for (const p of split.participants) {
          if (!p.isPaid) youAreOwed += p.share;
        }
      } else {
        // friend paid — find the user's own unpaid share
        for (const p of split.participants) {
          if (p.isYou && !p.isPaid) youOwe += p.share;
        }
      }
    }

    res.json({ success: true, data: { youAreOwed, youOwe, net: youAreOwed - youOwe } });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const settleParticipant = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { splitId, participantIndex } = req.params;
    const { accountId } = req.body as { accountId?: string };

    const split = await Split.findOne({ _id: splitId, userId });
    if (!split) {
      res.status(404).json({ success: false, message: "Split not found" });
      return;
    }

    const idx = Number(participantIndex);
    const participant = split.participants[idx];

    if (!participant) {
      res.status(404).json({ success: false, message: "Participant not found" });
      return;
    }

    if (participant.isPaid) {
      res.status(400).json({ success: false, message: "Already settled" });
      return;
    }

    split.participants[idx]!.isPaid = true;
    await split.save();

    // Auto-record if an account is provided
    if (accountId) {
      const account = await Account.findOne({ _id: accountId, userId });
      if (account) {
        if (split.paidBy === "self") {
          // friend paid the user back → income
          await Income.create({
            userId,
            accountId,
            amount: participant.share,
            source: `Split repayment — ${participant.name} (${split.title})`,
            ...(split.category !== undefined && { description: split.category }),
            date: new Date(),
          });
          await Account.findByIdAndUpdate(accountId, { $inc: { balance: participant.share } });
        } else if (split.paidBy === "friend" && participant.isYou) {
          // user paying the friend back → expense
          await Expense.create({
            userId,
            accountId,
            amount: participant.share,
            category: split.category ?? "Split Payment",
            description: `Split repayment to ${split.friendName} (${split.title})`,
            date: new Date(),
          });
          await Account.findByIdAndUpdate(accountId, { $inc: { balance: -participant.share } });
        }
      }
    }

    res.json({ success: true, data: split });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const deleteSplit = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const split = await Split.findOneAndDelete({ _id: req.params["id"], userId });

    if (!split) {
      res.status(404).json({ success: false, message: "Split not found" });
      return;
    }

    res.json({ success: true, message: "Split deleted" });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
};
