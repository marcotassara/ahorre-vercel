export type CreateTransactionInput = {
  amount: number;
  type: "INCOME" | "EXPENSE";
  categoryId?: string | undefined;
  budgetId?: string | undefined;
  description?: string | undefined;
  date?: string | undefined;
};
