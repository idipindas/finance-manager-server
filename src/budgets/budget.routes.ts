import { Router } from "express";
import { protect } from "../middleware/auth.middleware";
import { createBudget, getBudgets, updateBudget, deleteBudget } from "./budget.controller";

const router = Router();

router.use(protect);

router.post("/", createBudget);
router.get("/", getBudgets);
router.put("/:id", updateBudget);
router.delete("/:id", deleteBudget);

export default router;
