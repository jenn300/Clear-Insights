// src/lib/providers/fmp.ts
import type { Fundamentals, FundamentalsProvider } from "./types";

const FMP = "https://financialmodelingprep.com/stable";
const FMP_KEY = process.env.FMP_API_KEY!;

async function fget<T>(path: string, params: Record<string, string> = {}) {
  const q = new URLSearchParams({ ...params, apikey: FMP_KEY });
  const url = `${FMP}${path}?${q.toString()}`;
  const res = await fetch(url, { next: { revalidate: 60 * 60 * 6 } }); // cache ~6h
  if (!res.ok) throw new Error(`FMP ${res.status}: ${await res.text()}`);
  return (await res.json()) as T;
}

// 1) Enterprise Value (latest)
async function getEV(ticker: string): Promise<number | null> {
  // Docs: /stable/enterprise-values?symbol=AAPL
  // We'll pick the first (latest) item if an array is returned.
  const data = await fget<any>("/enterprise-values", { symbol: ticker });
  const row = Array.isArray(data) ? data[0] : data;
  const ev = row?.enterpriseValue ?? row?.enterprise_value ?? null;
  return typeof ev === "number" ? ev : null;
}

// 2) Income Statement TTM (returns TTM directly — no manual summing)
async function getTTM(ticker: string): Promise<{ revenueTTM: number | null; ebitdaTTM: number | null }> {
  // Docs: /stable/income-statement-ttm?symbol=AAPL
  const data = await fget<any>("/income-statement-ttm", { symbol: ticker });
  const row = Array.isArray(data) ? data[0] : data;

  // Be tolerant to key casing/names
  const rev = row?.revenueTTM ?? row?.revenueTtm ?? row?.revenue ?? null;
  const ebt = row?.ebitdaTTM ?? row?.ebitdaTtm ?? row?.ebitda ?? null;

  return {
    revenueTTM: typeof rev === "number" ? rev : null,
    ebitdaTTM: typeof ebt === "number" ? ebt : null,
  };
}

export const fmpProvider: FundamentalsProvider = {
  async getFundamentals(ticker) {
    const [ev, ttm] = await Promise.all([getEV(ticker), getTTM(ticker)]);
    return {
      enterpriseValue: ev,
      revenueTTM: ttm.revenueTTM,
      ebitdaTTM: ttm.ebitdaTTM,
      evToRevenue: ev != null && ttm.revenueTTM ? ev / ttm.revenueTTM : null,
      evToEbitda: ev != null && ttm.ebitdaTTM ? ev / ttm.ebitdaTTM : null,
    };
  },
}; 