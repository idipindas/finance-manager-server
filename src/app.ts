import express from "express";
import cors from "cors";
import authRoutes from "./auth/auth.routes";
import accountRoutes from "./accounts/account.routes";
import expenseRoutes from "./expenses/expense.routes";
import incomeRoutes from "./incomes/income.routes";
import categoryRoutes from "./categories/category.routes";
import budgetRoutes from "./budgets/budget.routes";
import splitRoutes from "./splits/split.routes";
import friendRoutes from "./friends/friend.routes";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/accounts", accountRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/incomes", incomeRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/budgets", budgetRoutes);
app.use("/api/splits", splitRoutes);
app.use("/api/friends", friendRoutes);

app.get("/", (_req, res) => {
  res.json({ success: true, message: "Finance API running" });
});

export default app;
