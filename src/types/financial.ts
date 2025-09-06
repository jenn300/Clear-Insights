// src/types/financial.ts
export type MonthKey = string; // "YYYY-MM"
export type IncomeStatementRow = {
  label: string;
  values: Record<MonthKey, number>; // { "2025-01": 1234, ... }
};
export type IncomeStatement = {
  entity: string;
  rows: IncomeStatementRow[];
  monthsOrdered: MonthKey[];
};

export type BalanceSheet = {
  entity: string;
  rows: Array<{ label: string; values: Record<MonthKey, number> }>;
};

export type CustomerRevenue = {
  entity: string;
  rows: Array<{ label: string; values: Record<MonthKey, number> }>;
};

export type UploadState = {
  incomeStatements: Record<string, IncomeStatement>; // entity -> IS
  balanceSheets: Record<string, BalanceSheet>;       // entity -> BS
  customerRevenue: Record<string, CustomerRevenue>;  // entity -> CR
}; 