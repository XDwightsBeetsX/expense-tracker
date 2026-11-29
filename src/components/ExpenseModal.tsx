import { useState, type FormEvent } from "react";
import { Trash2, X } from "lucide-react";
import type { CreateExpenseInput, Expense } from "../types";
import { getLocalDateValue } from "../utils/expenses";

type ExpenseField = keyof CreateExpenseInput;
type ExpenseFieldErrors = Partial<Record<ExpenseField, string>>;

type ExpenseModalProps = {
  categories: string[];
  expense?: Expense;
  error: string;
  saving: boolean;
  deleting: boolean;
  onClose: () => void;
  onSubmit: (expense: CreateExpenseInput) => void;
  onDelete: (expenseId: string) => void;
};

export default function ExpenseModal({
  categories,
  expense,
  error,
  saving,
  deleting,
  onClose,
  onSubmit,
  onDelete,
}: ExpenseModalProps) {
  const [spentOn, setSpentOn] = useState(expense?.spent_on ?? getLocalDateValue());
  const [category, setCategory] = useState(expense?.category ?? "");
  const [amount, setAmount] = useState(expense ? String(expense.amount) : "");
  const [description, setDescription] = useState(expense?.description ?? "");
  const [validationErrors, setValidationErrors] = useState<ExpenseFieldErrors>({});
  const busy = saving || deleting;

  const clearFieldError = (field: ExpenseField) => {
    setValidationErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const submitExpense = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const errors: ExpenseFieldErrors = {};
    if (!spentOn) errors.spent_on = "Enter a date.";
    if (!category.trim()) errors.category = "Choose a category.";
    if (!amount.trim()) {
      errors.amount = "Enter an amount greater than $0.00.";
    } else if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      errors.amount = "Amount must be greater than $0.00.";
    }
    if (!description.trim()) errors.description = "Enter a description.";
    if (Object.keys(errors).length) {
      setValidationErrors(errors);
      return;
    }

    setValidationErrors({});
    onSubmit({
      spent_on: spentOn,
      category,
      amount: Number(amount),
      description: description.trim(),
    });
  };

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <section className="account-modal expense-modal" role="dialog" aria-modal="true" aria-labelledby="expense-modal-title">
        <form onSubmit={submitExpense} noValidate>
          <div className="modal-header">
            <h2 id="expense-modal-title">{expense ? "Edit Expense" : "Create Expense"}</h2>
            <button className="modal-close" type="button" aria-label="Close dialog" data-tooltip="Close" onClick={onClose} disabled={busy} autoFocus>
              <X size={18} />
            </button>
          </div>
          <div className="modal-fields">
            <label className="account-field">
              <span>DATE</span>
              <input
                type="date"
                value={spentOn}
                onChange={(event) => { setSpentOn(event.target.value); clearFieldError("spent_on"); }}
                aria-invalid={Boolean(validationErrors.spent_on)}
                aria-describedby={validationErrors.spent_on ? "expense-date-error" : undefined}
                required
              />
              {validationErrors.spent_on && <span id="expense-date-error" className="field-error" role="alert">{validationErrors.spent_on}</span>}
            </label>
            <label className="account-field">
              <span>CATEGORY</span>
              <select
                value={category}
                onChange={(event) => { setCategory(event.target.value); clearFieldError("category"); }}
                aria-invalid={Boolean(validationErrors.category)}
                aria-describedby={validationErrors.category ? "expense-category-error" : undefined}
                required
              >
                <option value="" disabled>Select a category</option>
                {categories.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
              {validationErrors.category && <span id="expense-category-error" className="field-error" role="alert">{validationErrors.category}</span>}
            </label>
            <label className="account-field">
              <span>AMOUNT</span>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(event) => { setAmount(event.target.value); clearFieldError("amount"); }}
                placeholder="0.00"
                aria-invalid={Boolean(validationErrors.amount)}
                aria-describedby={validationErrors.amount ? "expense-amount-error" : undefined}
                required
              />
              {validationErrors.amount && <span id="expense-amount-error" className="field-error" role="alert">{validationErrors.amount}</span>}
            </label>
            <label className="account-field">
              <span>DESCRIPTION</span>
              <input
                type="text"
                value={description}
                onChange={(event) => { setDescription(event.target.value); clearFieldError("description"); }}
                placeholder="What was this expense for?"
                aria-invalid={Boolean(validationErrors.description)}
                aria-describedby={validationErrors.description ? "expense-description-error" : undefined}
                required
              />
              {validationErrors.description && <span id="expense-description-error" className="field-error" role="alert">{validationErrors.description}</span>}
            </label>
          </div>
          {error && <p className="modal-error" role="alert">{error}</p>}
          <div className="modal-footer">
            <button type="button" className="modal-cancel" onClick={onClose} disabled={busy}>CANCEL</button>
            {expense && <button type="button" className="delete-expense-button" onClick={() => onDelete(expense.id)} disabled={busy}><Trash2 size={14} /> DELETE</button>}
            <button type="submit" className="modal-submit" disabled={busy}>{saving ? (expense ? "SAVING…" : "SUBMITTING…") : "SUBMIT"}</button>
          </div>
        </form>
      </section>
    </div>
  );
}
