import { Router } from "express";
import { protect } from "../middleware/auth.middleware";
import { addExpense, getExpenses, deleteExpense } from "./expense.controller";

const router = Router();

router.use(protect);

router.post("/", addExpense);
router.get("/", getExpenses);
router.delete("/:id", deleteExpense);

export default router;
