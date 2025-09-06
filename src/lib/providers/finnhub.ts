// src/lib/providers/finnhub.ts
import type { Fundamentals, FundamentalsProvider } from "./types";

const FINNHUB = "https://finnhub.io/api/v1";
const FINNHUB_KEY = process.env.FINNHUB_API_KEY!;

async function fget<T>(path: string, params: Record<string, string> = {}) {
  const q = new URLSearchParams({ token: FINNHUB_KEY, ...params });
  const url = `${FINNHUB}${path}?${q.toString()}`;
  const res = await fetch(url, { next: { revalidate: 60 * 60 * 6 } });
  if (!res.ok) throw new Error(`Finnhub ${res.status}: ${await res.text()}`);
  return (await res.json()) as T;
}

export const finnhubProvider: FundamentalsProvider = {
  async getFundamentals(/* ticker, exchange? */): Promise<Fundamentals> {
    // When you switch:
    // - Fetch revenueTTM/ebitdaTTM from /stock/metric?metric=all (fields vary)
    // - Compute EV from market cap + totalDebt - cash (if direct EV not provided)
    // - Return the same shape.
    // (See Finnhub API docs / pricing when you're ready.) 
    return {
      enterpriseValue: null,
      revenueTTM: null,
      ebitdaTTM: null,
      evToRevenue: null,
      evToEbitda: null,
    };
  },
}; 