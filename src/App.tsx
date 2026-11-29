import { useState } from "react";
import Login from "./pages/Login";
import Overview from "./pages/Overview";
import type { CreateExpenseInput, DashboardData, Expense } from "./types";

function App() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const result = (await response.json()) as DashboardData | { error: string };
      if (!response.ok || "error" in result) {
        throw new Error("error" in result ? result.error : "Could not sign in.");
      }
      setData(result);
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Could not sign in.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveExpense = async (expense: CreateExpenseInput, expenseId?: string) => {
    const endpoint = expenseId ? `/api/expenses/${encodeURIComponent(expenseId)}` : "/api/expenses";
    const response = await fetch(endpoint, {
      method: expenseId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(expense),
    });
    const result = (await response.json()) as { expense: Expense } | { error: string };
    if (!response.ok || !("expense" in result)) {
      throw new Error("error" in result ? result.error : "Could not save the expense.");
    }

    setData((current) => {
      if (!current) return current;
      const expenses = expenseId
        ? current.expenses.map((currentExpense) => currentExpense.id === expenseId ? result.expense : currentExpense)
        : [result.expense, ...current.expenses];
      return { ...current, expenses };
    });
  };

  const handleDeleteExpense = async (expenseId: string) => {
    const response = await fetch(`/api/expenses/${encodeURIComponent(expenseId)}`, { method: "DELETE" });
    if (!response.ok) {
      const result = (await response.json()) as { error?: string };
      throw new Error(result.error || "Could not delete the expense.");
    }

    setData((current) => current
      ? { ...current, expenses: current.expenses.filter((expense) => expense.id !== expenseId) }
      : current);
  };

  const handleLogout = async () => {
    setData(null);
    setUsername("");
    setPassword("");
    try {
      const response = await fetch("/api/logout", { method: "POST" });
      if (!response.ok) throw new Error("Could not end the server session.");
    } catch {
      setError("Could not end the server session. It will expire automatically.");
    }
  };

  if (!data) {
    return (
      <Login
        username={username}
        password={password}
        onUsernameChange={setUsername}
        onPasswordChange={setPassword}
        onLogin={handleLogin}
        loading={loading}
        error={error}
      />
    );
  }

  return (
    <Overview
      username={username}
      data={data}
      onLogout={handleLogout}
      onSaveExpense={handleSaveExpense}
      onDeleteExpense={handleDeleteExpense}
    />
  );
}

export default App;
