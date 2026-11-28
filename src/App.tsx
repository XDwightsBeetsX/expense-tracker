import { useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  Command,
  Download,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  ReceiptText,
  Search,
} from "lucide-react";


// -----------------------------------------------------------------------------------------------------
// Define the types for the data returned from the server. This is a simple example, so we assume there is only one company in the database.
// -----------------------------------------------------------------------------------------------------
// An expense row from the database. This is a simple example, so we assume there is only one company in the database.
type Expense = {
  id: string;
  description: string;
  amount: number;
  category: string;
  spent_on: string;
};


// The data returned from the /api/dashboard endpoint. This is a simple example, so we assume there is only one company in the database.
type DashboardData = {
  company: {
    id: string;
    name: string
  };
  expenses: Expense[];
};


// Format currency in USD. This is a simple example, so we just hardcode the locale and currency.
const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});


// -----------------------------------------------------------------------------------------------------
// Login page component
// -----------------------------------------------------------------------------------------------------
function LoginPage({
  username,
  password,
  onUsernameChange,
  onPasswordChange,
  onLogin,
  loading,
  error,
}: {
  username: string;
  password: string;
  onUsernameChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onLogin: () => Promise<void>;
  loading: boolean;
  error: string;
}) {
  return (
    <main className="login-page">
      <section className="login-visual">
        <a className="brand login-brand" href="#">
          <span className="brand-mark"><Command size={19} strokeWidth={2.5} /></span>
          <span>ledgerly<span className="brand-period">.</span></span>
        </a>
      </section>
      <section className="login-side">
        <div className="login-form-wrap">
          <div className="login-icon"><LockKeyhole size={20} /></div>
          <h2>Sign in to your account</h2>
          <p className="login-subtitle">Enter your details to continue to your dashboard.</p>
          <form onSubmit={(event) => { event.preventDefault(); void onLogin(); }}>
            <label className="form-label" htmlFor="username">Username</label>
            <input id="username" className="form-input" type="text" placeholder="Your username" value={username} onChange={(event) => onUsernameChange(event.target.value)} />
            <div className="password-label-row"><label className="form-label" htmlFor="password">Password</label><a href="#forgot">Forgot password?</a></div>
            <input id="password" className="form-input" type="password" placeholder="Enter your password" value={password} onChange={(event) => onPasswordChange(event.target.value)} />
            {error && <p className="login-error" role="alert">{error}</p>}
            <button className="sign-in-button" type="submit" disabled={loading}>{loading ? "Signing in…" : "Continue"} {!loading && <ArrowRight size={17} />}</button>
          </form>
        </div>
        <div className="login-side-footer"><span>© 2026 Ledgerly, Inc.</span><a href="#help">Need help?</a></div>
      </section>
    </main>
  );
}


// -----------------------------------------------------------------------------------------------------
// The main App component that renders the dashboard and handles state.
// -----------------------------------------------------------------------------------------------------
function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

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
      setIsLoggedIn(true);
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Could not sign in.");
    } finally {
      setLoading(false);
    }
  };

  const filteredExpenses = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return data?.expenses ?? [];
    return (data?.expenses ?? []).filter((expense) =>
      `${expense.description} ${expense.category}`.toLowerCase().includes(query),
    );
  }, [data, search]);

  if (!isLoggedIn) {
    return (
      <LoginPage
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

  

  const expenses = data?.expenses ?? [];
  const dashboardReady = Boolean(data) && !loading && !error;
  const latestDate = expenses[0]?.spent_on
    ? new Date(`${expenses[0].spent_on}T00:00:00`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "—";

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="Ledgerly home">
          <span className="brand-mark"><Command size={19} strokeWidth={2.5} /></span>
          <span>ledgerly<span className="brand-period">.</span></span>
        </a>

        <div className="nav-section-label">MENU</div>
        <nav className="primary-nav" aria-label="Main navigation">
          <a className="nav-item active" href="#dashboard">
            <LayoutDashboard size={18} /><span>Overview</span>
          </a>
          <a className="nav-item" href="#expenses">
            <ReceiptText size={18} /><span>Expenses</span><span className="nav-count">{expenses.length}</span>
          </a>
        </nav>

        <button type="button" className="profile-button" onClick={() => { setIsLoggedIn(false); setData(null); setUsername(""); setPassword(""); }}>
          <div className="profile-avatar">{(username.trim()[0]).toUpperCase()}</div>
          <div className="profile-copy"><strong>{username}</strong><span>Company account</span></div>
          <LogOut size={16} className="muted-icon" />
        </button>
      </aside>

      <main className="main-content" id="dashboard">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-slash">/</span><strong>Overview</strong></div>
          <div className="topbar-actions">
            <div className="topbar-avatar">{(username.trim()[0]).toUpperCase()}</div>
          </div>
        </header>

        <div className="dashboard-content">
          <div className="welcome-row">
            <div className="welcome-copy">
              <span className="eyebrow"><span className="eyebrow-dot" /> YOUR FINANCIAL SNAPSHOT</span>
              <h1>Good morning, {username}</h1>
              <p>Here’s what’s happening with your expenses.</p>
            </div>
            <button type="button" className="date-filter"><CalendarDays size={16} /> Last 30 days <ChevronDown size={15} /></button>
          </div>

          <section className="expenses-panel" id="expenses">
            <div className="panel-heading">
              <div>
                <div className="panel-title-row"><h2>Recent expenses</h2><span className="record-count">{dashboardReady ? expenses.length : "—"}</span></div>
                <p>Track and review your latest transactions.</p>
              </div>
              <button type="button" className="export-button" onClick={() => downloadCsv(filteredExpenses)}>
                <Download size={16} /> Export
              </button>
            </div>

            <div className="client-strip">
              <div className="client-info">
                <div className="client-avatar">{(data?.company.name[0] || "C").toUpperCase()}</div>
                <div><span className="client-label">COMPANY NAME</span><strong>{data?.company.name || (error ? "Unavailable" : "Loading company…")}</strong></div>
              </div>
              <div className="client-summary"><span>Most recent</span><strong>{latestDate}</strong></div>
              <div className="client-status"><span className="status-dot" /> Active account</div>
            </div>

            <div className="table-toolbar">
              <div className="table-label"><span>All transactions</span><span className="subtle-count">{dashboardReady ? `${filteredExpenses.length} shown` : "—"}</span></div>
              <label className="search-field">
                <Search size={16} />
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search expenses" aria-label="Search expenses" />
                <kbd>/</kbd>
              </label>
            </div>

            {loading ? (
              <div className="table-state"><div className="spinner" /><strong>Connecting to Supabase…</strong><span>Fetching the latest transactions.</span></div>
            ) : error ? (
              <div className="table-state error-state"><div className="state-icon"><LockKeyhole size={20} /></div><strong>We couldn’t load your expenses</strong><span>{error}</span></div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>DESCRIPTION</th><th>CATEGORY</th><th>DATE</th><th className="amount-heading">AMOUNT</th><th aria-label="Details" /></tr></thead>
                  <tbody>
                    {filteredExpenses.map((expense) => (
                      <tr key={expense.id}>
                        <td><div className="expense-description"><div className={`expense-icon ${categoryTone(expense.category)}`}><ReceiptText size={17} /></div><div><strong>{expense.description}</strong><span>Expense #{expense.id.slice(0, 6).toUpperCase()}</span></div></div></td>
                        <td><span className="category-pill">{expense.category}</span></td>
                        <td className="date-cell">{formatDate(expense.spent_on)}</td>
                        <td className="amount-cell">{currency.format(Number(expense.amount))}</td>
                        <td><button className="row-action" type="button" aria-label={`View ${expense.description}`}><ArrowRight size={16} /></button></td>
                      </tr>
                    ))}
                    {filteredExpenses.length === 0 && (
                      <tr><td colSpan={5} className="empty-row">{search ? "No expenses match your search." : "No expenses yet. Add a row in your Supabase expenses table to get started."}</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            <div className="panel-footer">
              <span>{dashboardReady ? <>Showing <strong>{filteredExpenses.length}</strong> of <strong>{expenses.length}</strong> expenses</> : "Expense totals unavailable"}</span>
              <span className={error ? "updated-note disconnected-note" : "updated-note"}>{error ? <><LockKeyhole size={13} /> Not connected</> : loading ? "Connecting…" : <><Check size={14} /> Synced with Supabase</>}</span>
            </div>
          </section>
          <footer className="page-footer"><span>© 2026 Ledgerly</span><span>Built for a clearer picture.</span></footer>
        </div>
      </main>
    </div>
  );
}


// -----------------------------------------------------------------------------------------------------
// Utility functions
// -----------------------------------------------------------------------------------------------------
// Format a date string (YYYY-MM-DD) into a more readable format (e.g., "Jan 1, 2024"). This is a simple example, so we just use the built-in Date object and toLocaleDateString.
function formatDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// Return a CSS class name based on the category of the expense. This is a simple example, so we just check for a few keywords.
function categoryTone(category: string) {
  const normalized = category.toLowerCase();
  if (normalized.includes("travel")) return "expense-blue";
  if (normalized.includes("software")) return "expense-violet";
  if (normalized.includes("meal")) return "expense-orange";
  if (normalized.includes("office")) return "expense-green";
  return "expense-gray";
}

// Download the expenses as a CSV file. This is a simple example, so we just create a CSV string and trigger a download in the browser.
function downloadCsv(expenses: Expense[]) {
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


// -----------------------------------------------------------------------------------------------------
// Export the App component as the default export of this module.
// -----------------------------------------------------------------------------------------------------
export default App;
