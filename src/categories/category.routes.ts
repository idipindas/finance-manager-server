import { Router } from "express";
import { protect } from "../middleware/auth.middleware";
import { suggestCategory, getCategories } from "./category.controller";

const router = Router();

router.use(protect);

router.get("/", getCategories);
router.post("/suggest", suggestCategory);

export default router;
