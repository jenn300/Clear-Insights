// src/lib/providers/index.ts
import type { FundamentalsProvider } from "./types";
import { fmpProvider } from "./fmp";
// import { finnhubProvider } from "./finnhub";

export const fundamentals: FundamentalsProvider = fmpProvider;
// Later: switch to finnhubProvider 