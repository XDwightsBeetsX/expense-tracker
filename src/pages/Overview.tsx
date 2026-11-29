import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  Command,
  Download,
  LayoutDashboard,
  LogOut,
  Pencil,
  Plus,
  ReceiptText,
  Search,
  UserRound,
} from "lucide-react";
import AccountDetailsModal from "../components/AccountDetailsModal";
import ExpenseModal from "../components/ExpenseModal";
import type { CreateExpenseInput, DashboardData, Expense } from "../types";
import { categoryTone, currency, downloadCsv, formatDate } from "../utils/expenses";

type SortField = "description" | "category" | "spent_on" | "amount";
type SortDirection = "asc" | "desc";

type OverviewProps = {
  username: string;
  data: DashboardData;
  onLogout: () => Promise<void>;
  onSaveExpense: (expense: CreateExpenseInput, expenseId?: string) => Promise<void>;
  onDeleteExpense: (expenseId: string) => Promise<void>;
};

const DEFAULT_CATEGORIES = ["Meals", "Office", "Software", "Travel", "Other"];

export default function Overview({ username, data, onLogout, onSaveExpense, onDeleteExpense }: OverviewProps) {
  const [search, setSearch] = useState("");
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [savingExpense, setSavingExpense] = useState(false);
  const [deletingExpenseId, setDeletingExpenseId] = useState<string | null>(null);
  const [expenseModalError, setExpenseModalError] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [sort, setSort] = useState<{ field: SortField; direction: SortDirection }>({
    field: "spent_on",
    direction: "desc",
  });

  useEffect(() => {
    if (!accountModalOpen && !createModalOpen && !editingExpense) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !savingExpense && !deletingExpenseId) {
        setAccountModalOpen(false);
        setCreateModalOpen(false);
        setEditingExpense(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [accountModalOpen, createModalOpen, editingExpense, savingExpense, deletingExpenseId]);

  const categories = useMemo(() => {
    const existing = data.expenses.map((expense) => expense.category.trim()).filter(Boolean);
    return [...new Set([...DEFAULT_CATEGORIES, ...existing])].sort((left, right) => left.localeCompare(right));
  }, [data.expenses]);

  const filteredExpenses = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = data.expenses.filter((expense) => {
      const matchesDescription = expense.description.toLowerCase().includes(query);
      const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(expense.category);
      return matchesDescription && matchesCategory;
    });

    return filtered.sort((left, right) => {
      const leftValue = sort.field === "amount" ? left.amount : left[sort.field];
      const rightValue = sort.field === "amount" ? right.amount : right[sort.field];
      const comparison = typeof leftValue === "number" && typeof rightValue === "number"
        ? leftValue - rightValue
        : String(leftValue).localeCompare(String(rightValue), undefined, { numeric: true, sensitivity: "base" });
      return sort.direction === "asc" ? comparison : -comparison;
    });
  }, [data.expenses, search, selectedCategories, sort]);

  const handleSaveExpense = async (expense: CreateExpenseInput) => {
    setSavingExpense(true);
    setExpenseModalError("");
    try {
      await onSaveExpense(expense, editingExpense?.id);
      setCreateModalOpen(false);
      setEditingExpense(null);
    } catch (saveError) {
      setExpenseModalError(saveError instanceof Error ? saveError.message : "Could not save the expense.");
    } finally {
      setSavingExpense(false);
    }
  };

  const handleDeleteExpense = async (expenseId: string) => {
    setDeletingExpenseId(expenseId);
    setExpenseModalError("");
    try {
      await onDeleteExpense(expenseId);
      setEditingExpense(null);
    } catch (deleteError) {
      setExpenseModalError(deleteError instanceof Error ? deleteError.message : "Could not delete the expense.");
    } finally {
      setDeletingExpenseId(null);
    }
  };

  const sortBy = (field: SortField) => {
    setSort((current) => ({
      field,
      direction: current.field === field && current.direction === "asc" ? "desc" : "asc",
    }));
  };

  const expenses = data.expenses;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="Ledgerly home">
          <span className="brand-mark"><Command size={19} strokeWidth={2.5} /></span>
          <span>ledgerly<span className="brand-period">.</span></span>
        </a>

        <div className="nav-section-label" id="menu-heading">MENU</div>
        <nav className="primary-nav" aria-labelledby="menu-heading">
          <a className="nav-item active" href="#dashboard" data-tooltip="Go to overview">
            <LayoutDashboard size={18} /><span>Overview</span>
          </a>
          <a className="nav-item" href="#expenses" data-tooltip="Browse expenses">
            <ReceiptText size={18} /><span>Expenses</span><span className="nav-count">{expenses.length}</span>
          </a>
        </nav>

        <button
          type="button"
          className="profile-button"
          aria-label="Sign out"
          data-tooltip="Sign out"
          data-tooltip-position="top"
          onClick={() => void onLogout()}
        >
          <div className="profile-avatar">{(username.trim()[0]).toUpperCase()}</div>
          <div className="profile-copy"><strong>{username}</strong><span className="profile-default-label">Company account</span><span className="profile-hover-label">Sign Out</span></div>
          <LogOut size={16} className="muted-icon" />
        </button>
      </aside>

      <main className="main-content" id="dashboard">
        <header className="topbar">
          <div className="topbar-company" data-tooltip="Company associated with your account">
            <div className="client-avatar">{(data.company.name[0] || "C").toUpperCase()}</div>
            <div className="topbar-company-copy">
              <span>COMPANY NAME</span>
              <strong>{data.company.name}</strong>
            </div>
          </div>
          <div className="topbar-actions">
            <button
              type="button"
              className="account-trigger"
              aria-label="Open account details"
              aria-haspopup="dialog"
              aria-expanded={accountModalOpen}
              data-tooltip="Account details"
              onClick={() => setAccountModalOpen(true)}
            >
              <UserRound size={18} />
            </button>
          </div>
        </header>

        <div className="dashboard-content">
          <div className="welcome-row">
            <div className="welcome-copy">
              <h1>Good morning, {username}</h1>
              <p>Here’s what’s happening with your expenses.</p>
            </div>
          </div>

          <section className="expenses-panel" id="expenses">
            <div className="expenses-heading">
              <div className="panel-title-row">
                <h2>Expenses</h2>
                <span className="record-count">{expenses.length} shown</span>
              </div>
            </div>

            <div className="expenses-actions">
              <button
                type="button"
                className="create-expense-button"
                onClick={() => {
                  setExpenseModalError("");
                  setEditingExpense(null);
                  setCreateModalOpen(true);
                }}
              >
                <Plus size={16} /> Create Expense
              </button>
              <button type="button" className="export-button" data-tooltip="Download displayed expenses as CSV" onClick={() => downloadCsv(filteredExpenses)}><Download size={16} /> Export</button>
            </div>

            <div className="table-toolbar">
              <label className="search-field" data-tooltip="Search expense descriptions">
                <Search size={16} />
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search descriptions" aria-label="Search descriptions" />
              </label>
              <details className="category-filter">
                <summary data-tooltip="Filter by one or more categories">
                  <span>{selectedCategories.length ? `Category (${selectedCategories.length})` : "All categories"}</span>
                  <ChevronDown size={16} />
                </summary>
                <div className="category-filter-menu">
                  <button type="button" className="filter-reset" onClick={() => setSelectedCategories([])}>Show all categories</button>
                  <div className="category-options" role="group" aria-label="Expense categories">
                    {categories.map((category) => (
                      <label key={category} className="category-option">
                        <input
                          type="checkbox"
                          checked={selectedCategories.includes(category)}
                          onChange={() => setSelectedCategories((current) => current.includes(category)
                            ? current.filter((value) => value !== category)
                            : [...current, category])}
                        />
                        <span>{category}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </details>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th aria-sort={sort.field === "description" ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}>
                      <button type="button" className="sort-button" onClick={() => sortBy("description")}>DESCRIPTION {sort.field === "description" && (sort.direction === "asc" ? <ArrowUp size={13} /> : <ArrowDown size={13} />)}</button>
                    </th>
                    <th aria-sort={sort.field === "category" ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}>
                      <button type="button" className="sort-button" onClick={() => sortBy("category")}>CATEGORY {sort.field === "category" && (sort.direction === "asc" ? <ArrowUp size={13} /> : <ArrowDown size={13} />)}</button>
                    </th>
                    <th aria-sort={sort.field === "spent_on" ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}>
                      <button type="button" className="sort-button" onClick={() => sortBy("spent_on")}>DATE {sort.field === "spent_on" && (sort.direction === "asc" ? <ArrowUp size={13} /> : <ArrowDown size={13} />)}</button>
                    </th>
                    <th className="amount-heading" aria-sort={sort.field === "amount" ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}>
                      <button type="button" className="sort-button" onClick={() => sortBy("amount")}>AMOUNT {sort.field === "amount" && (sort.direction === "asc" ? <ArrowUp size={13} /> : <ArrowDown size={13} />)}</button>
                    </th>
                    <th aria-label="Details" />
                  </tr>
                </thead>
                <tbody>
                  {filteredExpenses.map((expense) => (
                    <tr key={expense.id}>
                      <td><div className="expense-description"><div className={`expense-icon ${categoryTone(expense.category)}`}><ReceiptText size={17} /></div><div><strong>{expense.description}</strong><span>Expense #{expense.id.slice(0, 6).toUpperCase()}</span></div></div></td>
                      <td><span className="category-pill">{expense.category}</span></td>
                      <td className="date-cell">{formatDate(expense.spent_on)}</td>
                      <td className="amount-cell">{currency.format(Number(expense.amount))}</td>
                      <td>
                        <button
                          className="edit-expense-button"
                          type="button"
                          aria-label={`Edit ${expense.description}`}
                          onClick={() => {
                            setExpenseModalError("");
                            setCreateModalOpen(false);
                            setEditingExpense(expense);
                          }}
                        >
                          <Pencil size={14} /> Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredExpenses.length === 0 && (
                    <tr><td colSpan={5} className="empty-row">{search || selectedCategories.length ? "No expenses match these filters." : "No expenses yet. Add a row in your Supabase expenses table to get started."}</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="panel-footer">
              <span>Showing <strong>{filteredExpenses.length}</strong> of <strong>{expenses.length}</strong> expenses</span>
              <span className="updated-note"><Check size={14} /> Synced with Supabase</span>
            </div>
          </section>
          <footer className="page-footer"><span>© 2026 Ledgerly</span><span>Built for a clearer picture.</span></footer>
        </div>
      </main>
      {accountModalOpen && (
        <AccountDetailsModal
          username={username}
          companyName={data.company.name}
          onClose={() => setAccountModalOpen(false)}
        />
      )}
      {(createModalOpen || editingExpense) && (
        <ExpenseModal
          key={editingExpense?.id ?? "new-expense"}
          categories={categories}
          expense={editingExpense ?? undefined}
          error={expenseModalError}
          saving={savingExpense}
          deleting={Boolean(editingExpense && deletingExpenseId === editingExpense.id)}
          onClose={() => {
            setCreateModalOpen(false);
            setEditingExpense(null);
          }}
          onSubmit={(expense) => { void handleSaveExpense(expense); }}
          onDelete={(expenseId) => { void handleDeleteExpense(expenseId); }}
        />
      )}
    </div>
  );
}
