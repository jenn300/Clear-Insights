"use client";

import React, { useState } from "react";
import * as XLSX from "xlsx";
import {
  parseIncomeStatementRows,
  parseCustomerRevenue,
  parseBalanceSheetRows,
  buildSummary,
  type KPISummary,
} from "@/lib/normalize";

type Props = {
  // Parent can grab the final summary and render KPI cards, charts, and InsightsPanel
  onSummary?: (s: KPISummary) => void;
  // Optional: raw tables if you want to show previews
  onRawTables?: (tables: {
    income?: any[];
    customers?: any[];
    balance?: any[];
  }) => void;
};

export default function FileUpload({ onSummary, onRawTables }: Props) {
  const [incomeFile, setIncomeFile] = useState<File | null>(null);
  const [customerFile, setCustomerFile] = useState<File | null>(null);
  const [balanceFile, setBalanceFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function parseXlsx(file: File) {
    const buf = await file.arrayBuffer();
    const wb = XLSX.read(buf, { type: "array" });
    // use the first sheet in each file
    const sheet = wb.Sheets[wb.SheetNames[0]];
    return XLSX.utils.sheet_to_json(sheet, { defval: null });
  }

  async function handleParseAndBuild() {
    setLoading(true);
    setMsg(null);
    setError(null);

    try {
      // Allow any of the three to be missing (we’ll tolerate blanks)
      const incomeRows = incomeFile ? await parseXlsx(incomeFile) : [];
      const customerRows = customerFile ? await parseXlsx(customerFile) : [];
      const balanceRows = balanceFile ? await parseXlsx(balanceFile) : [];

      onRawTables?.({
        income: incomeRows,
        customers: customerRows,
        balance: balanceRows,
      });

      // Normalize each table (they all tolerate blanks / partials)
      const income = incomeRows.length ? parseIncomeStatementRows(incomeRows as Array<Record<string, any>>) : null;
      const customers = customerRows.length ? parseCustomerRevenue(customerRows as Array<Record<string, any>>) : null;
      const balance = balanceRows.length ? parseBalanceSheetRows(balanceRows as Array<Record<string, any>>) : null;

      // Build a single KPI summary aligned by ISO YYYY-MM
      const summary = buildSummary(income, balance, customers);

      console.log("[KPI] months →", summary.months);
      console.log("[KPI] revenueByMonth →", summary.revenueByMonth);
      console.log("[KPI] costsByMonth →", summary.costsByMonth);
      alert(`Detected months: ${summary.months.length}`);

      console.log("📦 [FileUpload] built summary months:", summary.months.length, summary.months);
      onSummary?.(summary);
      setMsg("Files parsed and KPIs computed. Scroll to see charts & AI insights.");
    } catch (e: any) {
      console.error("Upload parse error:", e);
      setError(e?.message || "Failed to parse files. Please check formats and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-xl border bg-white p-4 space-y-4">
      <h3 className="text-lg font-semibold">Upload Financial Data</h3>
      <p className="text-sm text-slate-600">
        Accepted: .xlsx — blanks are allowed. Month headers like <code>Aug-2025</code> or <code>2025-08</code> are both OK.
      </p>

      <div className="grid md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Income Statement</label>
          <input
            type="file"
            accept=".xlsx"
            onChange={(e) => setIncomeFile(e.target.files?.[0] || null)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Customer Revenue</label>
          <input
            type="file"
            accept=".xlsx"
            onChange={(e) => setCustomerFile(e.target.files?.[0] || null)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Balance Sheet</label>
          <input
            type="file"
            accept=".xlsx"
            onChange={(e) => setBalanceFile(e.target.files?.[0] || null)}
          />
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={handleParseAndBuild}
          disabled={loading || (!incomeFile && !customerFile && !balanceFile)}
          className="px-4 py-2 rounded-lg bg-slate-900 text-white disabled:opacity-50"
        >
          {loading ? "Parsing…" : "Parse & Build KPIs"}
        </button>
        <button
          onClick={() => {
            setIncomeFile(null);
            setCustomerFile(null);
            setBalanceFile(null);
            setMsg(null);
            setError(null);
          }}
          className="px-4 py-2 rounded-lg border"
        >
          Reset
        </button>
      </div>

      {msg && <p className="text-sm text-green-700">{msg}</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
