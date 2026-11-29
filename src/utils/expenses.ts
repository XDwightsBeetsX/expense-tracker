import type { Expense } from "../types";

export const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function getLocalDateValue() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${today.getFullYear()}-${month}-${day}`;
}

export function formatDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function categoryTone(category: string) {
  const normalized = category.toLowerCase();
  if (normalized.includes("travel")) return "expense-blue";
  if (normalized.includes("software")) return "expense-violet";
  if (normalized.includes("meal")) return "expense-orange";
  if (normalized.includes("office")) return "expense-green";
  return "expense-gray";
}

export function downloadCsv(expenses: Expense[]) {
  const rows = [
    ["Description", "Category", "Date", "Amount"],
    ...expenses.map((expense) => [
      expense.description,
      expense.category,
      expense.spent_on,
      String(expense.amount),
    ]),
  ];
  const csv = rows.map((row) => row.map((field) => `"${field.replace(/"/g, '""')}"`).join(",")).join("\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  link.download = "expenses.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}
