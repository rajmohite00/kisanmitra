import { describe, expect, it } from "vitest";
import {
  farmRecordsToCsv,
  summarizeFarmRecords,
} from "@backend/domain/expenses";

describe("Farm income & expense tracker helpers", () => {
  it("calculates exact decimal totals and net balance", () => {
    const summary = summarizeFarmRecords([
      {
        id: "1",
        recordDate: "2026-12-20",
        type: "income",
        category: "Onion sale",
        amountInr: 25000.5,
        note: "",
      },
      {
        id: "2",
        recordDate: "2026-12-21",
        type: "expense",
        category: "Transport",
        amountInr: 1850.25,
        note: "",
      },
      {
        id: "3",
        recordDate: "2026-12-22",
        type: "expense",
        category: "Labour",
        amountInr: 1200.25,
        note: "",
      },
    ]);

    expect(summary.totalIncome).toBe(25000.5);
    expect(summary.totalExpense).toBe(3050.5);
    expect(summary.netBalance).toBe(21950);
  });

  it("exports safe CSV and neutralizes formula injection", () => {
    const csv = farmRecordsToCsv([
      {
        id: "1",
        recordDate: "2026-12-25",
        type: "expense",
        category: "Seeds",
        amountInr: 500,
        note: "=SUM(A1:A2)",
      },
    ]);

    expect(csv).toContain("Date,Type,Category,Amount_INR,Note");
    expect(csv).toContain('"\'=SUM(A1:A2)"');
    expect(csv).toContain("500.00");
  });
});
