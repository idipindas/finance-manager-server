import { Router } from "express";
import { protect } from "../middleware/auth.middleware";
import { addFriend, getFriends, deleteFriend } from "./friend.controller";

const router = Router();

router.use(protect);

router.post("/", addFriend);
router.get("/", getFriends);
router.delete("/:id", deleteFriend);

export default router;
