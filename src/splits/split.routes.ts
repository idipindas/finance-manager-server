import { Router } from "express";
import { protect } from "../middleware/auth.middleware";
import { createSplit, getSplits, getBalanceSummary, settleParticipant, deleteSplit } from "./split.controller";

const router = Router();

router.use(protect);

router.post("/", createSplit);
router.get("/", getSplits);
router.get("/summary", getBalanceSummary);
router.patch("/:splitId/participants/:participantIndex/settle", settleParticipant);
router.delete("/:id", deleteSplit);

export default router;
