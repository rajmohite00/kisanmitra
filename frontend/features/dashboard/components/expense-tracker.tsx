"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Download, Plus, Trash2 } from "lucide-react";
import { Badge } from "@frontend/components/ui/badge";
import { Button, buttonClasses } from "@frontend/components/ui/button";
import { Card, CardTitle } from "@frontend/components/ui/card";
import { Input } from "@frontend/components/ui/input";
import { EmptyState } from "@frontend/components/ui/states";
import { useI18n } from "@frontend/i18n/provider";
import { formatInr } from "@backend/domain/marketplace";
import {
  FARM_RECORDS_STORAGE_KEY,
  farmRecordsToCsv,
  summarizeFarmRecords,
  type FarmRecord,
  type FarmRecordType,
} from "@backend/domain/expenses";

export function ExpenseTracker() {
  const { locale, dict } = useI18n();
  const [records, setRecords] = useState<FarmRecord[]>([]);
  const [loaded, setLoaded] = useState(false);

  const [type, setType] = useState<FarmRecordType>("expense");
  const [recordDate, setRecordDate] = useState("2026-12-30");
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(FARM_RECORDS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as FarmRecord[];
        if (Array.isArray(parsed)) setRecords(parsed);
      }
    } catch {
      // ignore
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(FARM_RECORDS_STORAGE_KEY, JSON.stringify(records));
    } catch {
      // ignore
    }
  }, [records, loaded]);

  const summary = summarizeFarmRecords(records);

  function handleAdd(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    const numAmount = Number(amount);
    if (!category.trim() || !Number.isFinite(numAmount) || numAmount <= 0) {
      setErrorMessage("Enter a valid category and positive amount.");
      return;
    }

    const nextRecord: FarmRecord = {
      id: `fr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      recordDate,
      type,
      category: category.trim(),
      amountInr: numAmount,
      note: note.trim(),
    };

    setRecords((prev) => [nextRecord, ...prev]);
    setCategory("");
    setAmount("");
    setNote("");
  }

  function handleDelete(id: string) {
    setRecords((prev) => prev.filter((r) => r.id !== id));
  }

  function handleExportCsv() {
    const csv = farmRecordsToCsv(records);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "kisanmitra-farm-records.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard"
        className={buttonClasses({ variant: "ghost", className: "-ml-2" })}
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {dict.expenses.backToDashboard}
      </Link>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {dict.expenses.title}
          </h1>
          <p className="mt-1.5 text-base text-muted">{dict.expenses.subtitle}</p>
        </div>
        <Button
          variant="secondary"
          size="md"
          disabled={records.length === 0}
          onClick={handleExportCsv}
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          {dict.expenses.exportCsv}
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-xs font-medium text-muted">{dict.expenses.totalIncome}</p>
          <p className="mt-1 text-2xl font-bold text-primary">
            {formatInr(summary.totalIncome, locale)}
          </p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-muted">{dict.expenses.totalExpense}</p>
          <p className="mt-1 text-2xl font-bold text-danger">
            {formatInr(summary.totalExpense, locale)}
          </p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-muted">{dict.expenses.netBalance}</p>
          <p className="mt-1 text-2xl font-bold text-foreground">
            {formatInr(summary.netBalance, locale)}
          </p>
        </Card>
      </div>

      <Card className="space-y-4">
        <CardTitle>{dict.expenses.addButton}</CardTitle>
        {errorMessage ? (
          <p role="alert" className="text-sm font-medium text-danger">
            {errorMessage}
          </p>
        ) : null}

        <form onSubmit={handleAdd} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="exp-type" className="text-sm font-medium text-foreground">
                {dict.expenses.typeLabel}
              </label>
              <select
                id="exp-type"
                value={type}
                onChange={(e) => setType(e.target.value as FarmRecordType)}
                className="min-h-[46px] rounded-xl border border-border bg-surface px-3 py-2 text-base text-foreground"
              >
                <option value="expense">{dict.expenses.typeExpense}</option>
                <option value="income">{dict.expenses.typeIncome}</option>
              </select>
            </div>

            <Input
              id="exp-date"
              type="date"
              label={dict.expenses.dateLabel}
              value={recordDate}
              onChange={(e) => setRecordDate(e.target.value)}
              required
            />

            <Input
              id="exp-category"
              label={dict.expenses.categoryLabel}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            />

            <Input
              id="exp-amount"
              type="number"
              min="0.01"
              step="0.01"
              label={dict.expenses.amountLabel}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <Input
            id="exp-note"
            label={dict.expenses.noteLabel}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          <Button type="submit" size="md">
            <Plus className="h-4 w-4" aria-hidden="true" />
            {dict.expenses.addButton}
          </Button>
        </form>
      </Card>

      {records.length === 0 ? (
        <EmptyState
          title={dict.expenses.emptyTitle}
          description={dict.expenses.emptyBody}
        />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-xs uppercase text-muted">
              <tr>
                <th className="py-2 pr-3">{dict.expenses.dateLabel}</th>
                <th className="py-2 pr-3">{dict.expenses.typeLabel}</th>
                <th className="py-2 pr-3">{dict.expenses.categoryLabel}</th>
                <th className="py-2 pr-3 text-right">{dict.expenses.amountLabel}</th>
                <th className="py-2 text-right">{dict.expenses.deleteButton}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {records.map((r) => (
                <tr key={r.id}>
                  <td className="py-2.5 pr-3 text-muted">{r.recordDate}</td>
                  <td className="py-2.5 pr-3">
                    <Badge variant={r.type === "income" ? "primary" : "danger"}>
                      {r.type === "income"
                        ? dict.expenses.typeIncome
                        : dict.expenses.typeExpense}
                    </Badge>
                  </td>
                  <td className="py-2.5 pr-3 font-medium text-foreground">
                    {r.category}
                  </td>
                  <td className="py-2.5 pr-3 text-right font-semibold">
                    {formatInr(r.amountInr, locale)}
                  </td>
                  <td className="py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(r.id)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-danger hover:bg-danger/10"
                      aria-label={dict.expenses.deleteButton}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
