import { roundMoney } from "@backend/domain/marketplace";

export type FarmRecordType = "income" | "expense";

export interface FarmRecord {
  id: string;
  recordDate: string; // YYYY-MM-DD
  type: FarmRecordType;
  category: string;
  amountInr: number;
  note: string;
}

export const FARM_RECORDS_STORAGE_KEY = "kisanmitra_farm_records_v1";

export function summarizeFarmRecords(records: FarmRecord[]) {
  let totalIncome = 0;
  let totalExpense = 0;

  for (const r of records) {
    if (!Number.isFinite(r.amountInr) || r.amountInr <= 0) continue;
    if (r.type === "income") {
      totalIncome += r.amountInr;
    } else {
      totalExpense += r.amountInr;
    }
  }

  totalIncome = roundMoney(totalIncome);
  totalExpense = roundMoney(totalExpense);
  const netBalance = roundMoney(totalIncome - totalExpense);

  return { totalIncome, totalExpense, netBalance };
}

function escapeCsvCell(value: string): string {
  // Neutralize spreadsheet formula injection
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  const escaped = safe.replaceAll('"', '""');
  return `"${escaped}"`;
}

export function farmRecordsToCsv(records: FarmRecord[]): string {
  const header = "Date,Type,Category,Amount_INR,Note";
  const rows = records.map((r) =>
    [
      escapeCsvCell(r.recordDate),
      escapeCsvCell(r.type),
      escapeCsvCell(r.category),
      r.amountInr.toFixed(2),
      escapeCsvCell(r.note),
    ].join(","),
  );
  return [header, ...rows].join("\n");
}
