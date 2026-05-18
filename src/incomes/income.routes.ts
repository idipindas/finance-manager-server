import { Router } from "express";
import { protect } from "../middleware/auth.middleware";
import { addIncome, getIncomes, deleteIncome } from "./income.controller";

const router = Router();

router.use(protect);

router.post("/", addIncome);
router.get("/", getIncomes);
router.delete("/:id", deleteIncome);

export default router;
