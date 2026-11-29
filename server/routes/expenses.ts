import { Router } from "express";
import { getSessionCompanyId } from "../session";
import { supabase } from "../supabase";

const router = Router();

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseExpenseInput(value: unknown) {
  if (!isRecord(value)) return null;

  const description = typeof value.description === "string" ? value.description.trim() : "";
  const category = typeof value.category === "string" ? value.category.trim() : "";
  const amount = value.amount;
  const spentOn = value.spent_on;
  if (
    !description ||
    !category ||
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    typeof spentOn !== "string" ||
    !isValidDate(spentOn)
  ) {
    return null;
  }

  return { description, category, amount, spentOn };
}

function isValidExpenseId(value: string) {
  return /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(value);
}

router.post("/expenses", async (request, response) => {
  if (!supabase) {
    response.status(503).json({
      error: "Supabase is not configured. Add SUPABASE_URL and SUPABASE_SECRET_KEY to .env.",
    });
    return;
  }

  const companyId = getSessionCompanyId(request);
  if (!companyId) {
    response.status(401).json({ error: "Sign in before creating an expense." });
    return;
  }

  const expenseInput = parseExpenseInput(request.body);
  if (!expenseInput) {
    response.status(400).json({
      error: "Enter a valid date, category, description, and amount greater than $0.00.",
    });
    return;
  }

  try {
    const { data: expense, error: insertError } = await supabase
      .from("EXPENSES")
      .insert({
        COMPANY_ID: companyId,
        DESCRIPTION: expenseInput.description,
        CATEGORY: expenseInput.category,
        AMOUNT: expenseInput.amount,
        SPENT_ON_DATE: expenseInput.spentOn,
      })
      .select("ID, DESCRIPTION, CATEGORY, AMOUNT, SPENT_ON_DATE")
      .single();

    if (insertError) {
      console.error("Could not create expense:", insertError.message);
      response.status(502).json({ error: "Could not save the expense." });
      return;
    }

    response.status(201).json({
      expense: {
        id: expense.ID,
        description: expense.DESCRIPTION,
        category: expense.CATEGORY,
        amount: Number(expense.AMOUNT),
        spent_on: expense.SPENT_ON_DATE,
      },
    });
  } catch (error) {
    console.error("Expense creation failed:", error);
    response.status(500).json({ error: "Could not complete expense creation." });
  }
});

router.put("/expenses/:id", async (request, response) => {
  if (!supabase) {
    response.status(503).json({
      error: "Supabase is not configured. Add SUPABASE_URL and SUPABASE_SECRET_KEY to .env.",
    });
    return;
  }

  const companyId = getSessionCompanyId(request);
  if (!companyId) {
    response.status(401).json({ error: "Sign in before updating an expense." });
    return;
  }

  if (!isValidExpenseId(request.params.id)) {
    response.status(400).json({ error: "The expense ID is invalid." });
    return;
  }

  const expenseInput = parseExpenseInput(request.body);
  if (!expenseInput) {
    response.status(400).json({
      error: "Enter a valid date, category, description, and amount greater than $0.00.",
    });
    return;
  }

  try {
    const { data: expense, error: updateError } = await supabase
      .from("EXPENSES")
      .update({
        DESCRIPTION: expenseInput.description,
        CATEGORY: expenseInput.category,
        AMOUNT: expenseInput.amount,
        SPENT_ON_DATE: expenseInput.spentOn,
      })
      .eq("ID", request.params.id)
      .eq("COMPANY_ID", companyId)
      .select("ID, DESCRIPTION, CATEGORY, AMOUNT, SPENT_ON_DATE")
      .maybeSingle();

    if (updateError) {
      console.error("Could not update expense:", updateError.message);
      response.status(502).json({ error: "Could not update the expense." });
      return;
    }
    if (!expense) {
      response.status(404).json({ error: "The expense was not found for this company." });
      return;
    }

    response.json({
      expense: {
        id: expense.ID,
        description: expense.DESCRIPTION,
        category: expense.CATEGORY,
        amount: Number(expense.AMOUNT),
        spent_on: expense.SPENT_ON_DATE,
      },
    });
  } catch (error) {
    console.error("Expense update failed:", error);
    response.status(500).json({ error: "Could not complete the expense update." });
  }
});

router.delete("/expenses/:id", async (request, response) => {
  if (!supabase) {
    response.status(503).json({
      error: "Supabase is not configured. Add SUPABASE_URL and SUPABASE_SECRET_KEY to .env.",
    });
    return;
  }

  const companyId = getSessionCompanyId(request);
  if (!companyId) {
    response.status(401).json({ error: "Sign in before deleting an expense." });
    return;
  }

  if (!isValidExpenseId(request.params.id)) {
    response.status(400).json({ error: "The expense ID is invalid." });
    return;
  }

  try {
    const { data: deletedExpense, error: deleteError } = await supabase
      .from("EXPENSES")
      .delete()
      .eq("ID", request.params.id)
      .eq("COMPANY_ID", companyId)
      .select("ID")
      .maybeSingle();

    if (deleteError) {
      console.error("Could not delete expense:", deleteError.message);
      response.status(502).json({ error: "Could not delete the expense." });
      return;
    }
    if (!deletedExpense) {
      response.status(404).json({ error: "The expense was not found for this company." });
      return;
    }

    response.status(204).end();
  } catch (error) {
    console.error("Expense deletion failed:", error);
    response.status(500).json({ error: "Could not complete the expense deletion." });
  }
});

export default router;
