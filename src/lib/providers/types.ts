// src/lib/providers/types.ts
export type Fundamentals = {
  enterpriseValue: number | null; // EV (latest)
  revenueTTM: number | null;      // trailing twelve months
  ebitdaTTM: number | null;       // trailing twelve months
  evToRevenue: number | null;     // EV / RevenueTTM
  evToEbitda: number | null;      // EV / EBITDA TTM
};

export interface FundamentalsProvider {
  getFundamentals(ticker: string, exchange?: string): Promise<Fundamentals>;
} 