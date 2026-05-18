import { Router } from "express";
import { protect } from "../middleware/auth.middleware";
import { addAccount, getAccounts, deleteAccount } from "./account.controller";

const router = Router();

router.use(protect);

router.post("/", addAccount);
router.get("/", getAccounts);
router.delete("/:id", deleteAccount);

export default router;
