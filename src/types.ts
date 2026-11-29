export type Expense = {
  id: string;
  description: string;
  amount: number;
  category: string;
  spent_on: string;
};

export type CreateExpenseInput = Omit<Expense, "id">;

export type DashboardData = {
  company: {
    id: string;
    name: string;
  };
  expenses: Expense[];
};
