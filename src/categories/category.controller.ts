import { Request, Response } from "express";
import Category from "./category.model";

const toTitleCase = (str: string) =>
  str
    .toLowerCase()
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

export const suggestCategory = async (req: Request, res: Response) => {
  try {
    const { name } = req.body as { name: string };

    if (!name?.trim()) {
      res.status(400).json({ success: false, message: "Category name is required" });
      return;
    }

    const normalized = toTitleCase(name.trim());
    const allCategories = await Category.find({});

    const matched = allCategories.find(
      (c) => c.name.toLowerCase() === normalized.toLowerCase()
    );

    if (matched) {
      res.json({ success: true, data: matched, isNew: false });
      return;
    }

    const newCategory = await Category.create({ name: normalized });
    res.status(201).json({ success: true, data: newCategory, isNew: true });
  } catch (error) {
    console.error("Category suggest error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getCategories = async (_req: Request, res: Response) => {
  try {
    const categories = await Category.find({}).sort({ name: 1 });
    res.json({ success: true, data: categories });
  } catch {
    res.status(500).json({ success: false, message: "Server error" });
  }
};
