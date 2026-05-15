export type CreateBudgetInput = {
  name: string;
  amount: number;
  categoryId?: string | undefined;
  period: "WEEKLY" | "MONTHLY" | "YEARLY";
  startDate: string;
  endDate?: string | undefined;
};
