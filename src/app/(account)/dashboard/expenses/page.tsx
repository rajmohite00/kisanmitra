import { ExpenseTracker } from "@frontend/features/dashboard/components/expense-tracker";

export default function DashboardExpensesPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <ExpenseTracker />
    </div>
  );
}
