import { Response } from "express";
import mongoose from "mongoose";
import { AuthRequest } from "../middleware/auth.middleware";
import Budget from "./budget.model";
import Expense from "../expenses/expense.model";

export const createBudget = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { category, monthlyLimit, month, year } = req.body as {
      category: string;
      monthlyLimit: number;
      month?: number;
      year?: number;
    };

    if (!category?.trim() || !monthlyLimit) {
      res.status(400).json({ success: false, message: "category and monthlyLimit are required" });
      return;
    }

    const now = new Date();
    const targetMonth = month ?? now.getMonth() + 1;
    const targetYear = year ?? now.getFullYear();

    const existing = await Budget.findOne({
      userId,
      category: category.trim(),
      month: targetMonth,
      year: targetYear,
    });

    if (existing) {
      res.status(409).json({ success: false, message: "Budget already exists for this category and month" });
      return;
    }

    const budget = await Budget.create({
      userId,
      category: category.trim(),
      monthlyLimit,
      month: targetMonth,
      year: targetYear,
    });

    res.status(201).json({ success: true, data: budget });
  } catch (error) {
    console.error("createBudget error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getBudgets = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const now = new Date();
    const month = req.query.month ? Number(req.query.month) : now.getMonth() + 1;
    const year = req.query.year ? Number(req.query.year) : now.getFullYear();

    const budgets = await Budget.find({ userId, month, year });

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 1);
    const userObjectId = new mongoose.Types.ObjectId(userId);

    const enriched = await Promise.all(
      budgets.map(async (budget) => {
        const agg = await Expense.aggregate([
          {
            $match: {
              userId: userObjectId,
              category: budget.category,
              date: { $gte: startDate, $lt: endDate },
            },
          },
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ]);

        const spent = agg[0]?.total ?? 0;
        const remaining = budget.monthlyLimit - spent;
        const percentage = Math.round((spent / budget.monthlyLimit) * 100);
        const isOverBudget = spent > budget.monthlyLimit;

        return {
          _id: budget._id,
          category: budget.category,
          monthlyLimit: budget.monthlyLimit,
          month: budget.month,
          year: budget.year,
          spent,
          remaining,
          percentage,
          isOverBudget,
        };
      })
    );

    res.json({ success: true, month, year, data: enriched });
  } catch (error) {
    console.error("getBudgets error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const updateBudget = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    const { monthlyLimit } = req.body as { monthlyLimit: number };

    if (!monthlyLimit) {
      res.status(400).json({ success: false, message: "monthlyLimit is required" });
      return;
    }

    const budget = await Budget.findOneAndUpdate(
      { _id: id, userId },
      { monthlyLimit },
      { new: true }
    );

    if (!budget) {
      res.status(404).json({ success: false, message: "Budget not found" });
      return;
    }

    res.json({ success: true, data: budget });
  } catch (error) {
    console.error("updateBudget error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const deleteBudget = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;

    const budget = await Budget.findOneAndDelete({ _id: id, userId });

    if (!budget) {
      res.status(404).json({ success: false, message: "Budget not found" });
      return;
    }

    res.json({ success: true, message: "Budget deleted" });
  } catch (error) {
    console.error("deleteBudget error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
