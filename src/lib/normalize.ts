// ---- Types (add fields for COGS/EBITDA) ----
export type KPISummary = {
  months: string[];               // strictly from files, sorted ASC
  revenueByMonth: number[];
  cogsByMonth: number[];
  ebitdaByMonth: number[];
  mrrByMonth: number[];         // prefers explicit MRR; else subscription revenue
  arrByMonth: number[];
  burnByMonth: number[];        // keep, but we won't show it now
  // NEW:
  salesMarketingByMonth: number[]; // S&M expense, from income sheet "Sales & Marketing"
  newCustomersByMonth: number[];   // inferred from Customer Revenue (first non-zero month per customer)
  // "latest" rollups:
  latestBurn: number | null;       // we'll set null for now
  latestCAC: number | null;        // optional: you can leave null and compute CAC in the card
  approxNDR: number | null;
  arrPerEmployee: number | null;
  // (optional back-compat)
  costsByMonth?: number[];
};

// ---- Helpers to normalize headers to ISO YYYY-MM (no fabricated months) ----
const MONTHS = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
export function toIsoMonth(h: string): string | null {
  if (!h) return null;
  const s = String(h).trim();

  // 2025-08
  if (/^\d{4}-\d{2}$/.test(s)) return s;

  // 2025/8 or 2025.08
  const slash = s.match(/^(\d{4})[\/.](\d{1,2})$/);
  if (slash) {
    const y = Number(slash[1]), m = Number(slash[2]);
    if (y >= 2000 && m >= 1 && m <= 12) return `${y}-${String(m).padStart(2, "0")}`;
  }

  // Aug-2025 / August 2025 / Aug 2025
  const word = s.match(/^([A-Za-z]+)[-\s,]?(\d{4})$/);
  if (word) {
    const idx = MONTHS.indexOf(word[1].slice(0,3).toLowerCase());
    const y = Number(word[2]);
    if (idx >= 0) return `${y}-${String(idx+1).padStart(2,"0")}`;
  }
  return null;
}
const sortIsoAsc = (a: string, b: string) => a.localeCompare(b);

// ---- Robust row label matcher (handles synonyms) ----
function matchLabel(s: any, variants: string[]): boolean {
  const v = String(s || "").trim().toLowerCase();
  return variants.some(x => v === x || v.includes(x));
}

// Common row-name variants you might have in the Income sheet
const ROWS = {
  totalRevenue: ["total revenue", "revenue total", "revenues", "total revenues"],
  cogs: ["cogs", "cost of goods", "cost of goods sold", "cost of sales"],
  rnd: ["r&d", "research and development", "research & development"],
  snm: ["sales and marketing", "sales & marketing", "s&m", "sales marketing", "salesmarketing"],
  ga: ["g&a", "general and administrative", "general & administrative"],
  hosting: ["hosting", "hosting costs", "infrastructure", "cloud"],
  
  // 👇 add these for recurring
  mrr: ["mrr", "monthly recurring revenue", "recurring mrr"],
  subscriptionRevenue: [
    "subscription revenue",
    "subscriptions revenue",
    "recurring revenue",
    "subscription",
    "subscriptions",
    "subscription income",
    "subscription sales",
  ],
  ebitda: ["ebitda"],
  burn: ["burn", "net burn"],
};

// ---- Income parser: returns { months: string[], byMonth: { [iso]: fields } } ----
export function parseIncomeStatementRows(rows: Array<Record<string, any>>) {
  if (!rows?.length) return null;

  // first col is the row label, others are months
  const headers = Object.keys(rows[0]);
  const labelKey = headers[0];
  const monthKeys = headers.slice(1)
    .map(h => ({ key: h, iso: toIsoMonth(String(h)) }))
    .filter(x => !!x.iso) as { key: string, iso: string }[];

  const byMonth: Record<string, any> = {};
  monthKeys.forEach(({ iso }) => { byMonth[iso] = byMonth[iso] || {}; });

  for (const r of rows) {
    const label = String(r[labelKey] ?? "").toLowerCase().trim();
    let which: keyof typeof ROWS | null = null;

    if (matchLabel(label, ROWS.totalRevenue)) which = "totalRevenue";
    else if (matchLabel(label, ROWS.cogs)) which = "cogs";
    else if (matchLabel(label, ROWS.rnd)) which = "rnd";
    else if (matchLabel(label, ROWS.snm)) which = "snm";
    else if (matchLabel(label, ROWS.ga)) which = "ga";
    else if (matchLabel(label, ROWS.hosting)) which = "hosting";
    else if (matchLabel(label, ROWS.ebitda)) which = "ebitda";
    else if (matchLabel(label, ROWS.mrr)) which = "mrr";
    else if (matchLabel(label, ROWS.subscriptionRevenue)) which = "subscriptionRevenue";
    else if (matchLabel(label, ROWS.burn)) which = "burn";

    // Skip unknown rows silently
    if (!which) continue;

    for (const { key, iso } of monthKeys) {
      const val = Number(r[key] ?? 0);
      byMonth[iso][which] = val;
    }
  }

  const months = Object.keys(byMonth).sort(sortIsoAsc);
  return { months, byMonth };
}

// ✅ EXPORT: Customer revenue parser (rows = customers, cols = months)
export function parseCustomerRevenue(rows: Array<Record<string, any>>) {
  if (!rows?.length) return null;

  // first column is a customer name (support common labels)
  const headers = Object.keys(rows[0]);
  const labelKey = headers[0]; // e.g., "Customer" / "Customer Name"

  // detect month columns and normalize to YYYY-MM
  const monthKeys = headers.slice(1)
    .map((h) => ({ key: h, iso: toIsoMonth(String(h)) }))
    .filter((x) => !!x.iso) as { key: string; iso: string }[];

  const byCustomer: Record<string, Record<string, number>> = {};
  const byMonthTotals: Record<string, number> = {};
  monthKeys.forEach(({ iso }) => (byMonthTotals[iso] = 0));

  for (const r of rows) {
    const customer = String(r[labelKey] ?? "").trim() || "(unknown)";
    if (!byCustomer[customer]) byCustomer[customer] = {};

    for (const { key, iso } of monthKeys) {
      const val = Number(r[key] ?? 0);
      byCustomer[customer][iso] = val;
      byMonthTotals[iso] = (byMonthTotals[iso] ?? 0) + val;
    }
  }

  const months = monthKeys.map((m) => m.iso).sort((a, b) => a.localeCompare(b));
  return { months, byCustomer, byMonthTotals };
}

// ✅ EXPORT: Balance sheet parser (rows = line items, cols = months)
export function parseBalanceSheetRows(rows: Array<Record<string, any>>) {
  if (!rows?.length) return null;

  const headers = Object.keys(rows[0]);
  const labelKey = headers[0];

  const monthKeys = headers.slice(1)
    .map((h) => ({ key: h, iso: toIsoMonth(String(h)) }))
    .filter((x) => !!x.iso) as { key: string; iso: string }[];

  const byMonth: Record<string, Record<string, number>> = {};
  monthKeys.forEach(({ iso }) => (byMonth[iso] = {}));

  for (const r of rows) {
    const label = String(r[labelKey] ?? "").trim().toLowerCase();
    for (const { key, iso } of monthKeys) {
      byMonth[iso][label] = Number(r[key] ?? 0);
    }
  }

  const months = monthKeys.map((m) => m.iso).sort((a, b) => a.localeCompare(b));
  return { months, byMonth };
}

// ---- Build a single aligned summary using ONLY observed months ----
export function buildSummary(
  income: any,
  balance: any,
  customers: any
): KPISummary {
  // 1) Decide month source: prefer Income months; else use Customers; else Balance
  let months: string[] = [];
  if (income?.months?.length) months = [...income.months].sort(sortIsoAsc);
  else if (customers?.months?.length) months = [...customers.months].sort(sortIsoAsc);
  else if (balance?.months?.length) months = [...balance.months].sort(sortIsoAsc);

  // 2) Aligned series: NEVER fabricate months
  const revenueByMonth = months.map(m => {
    if (income?.byMonth?.[m]?.totalRevenue != null) return Number(income.byMonth[m].totalRevenue);
    if (customers?.byMonthTotals?.[m] != null) return Number(customers.byMonthTotals[m]); // fallback
    return 0;
  });

  const cogsByMonth = months.map(m => Number(income?.byMonth?.[m]?.cogs ?? 0));

  const ebitdaByMonth = months.map((m, i) => {
    const direct = income?.byMonth?.[m]?.ebitda;
    if (direct != null) return Number(direct);

    const rev = revenueByMonth[i] || 0;
    const cogs = Number(income?.byMonth?.[m]?.cogs ?? 0);
    const rnd  = Number(income?.byMonth?.[m]?.rnd ?? 0);
    const snm  = Number(income?.byMonth?.[m]?.snm ?? 0);
    const ga   = Number(income?.byMonth?.[m]?.ga ?? 0);
    const host = Number(income?.byMonth?.[m]?.hosting ?? 0);
    return rev - cogs - (rnd + snm + ga + host);
  });

  // S&M expense per month (from income rows)
  const salesMarketingByMonth = months.map(m => Number(income?.byMonth?.[m]?.snm ?? 0));

  // MRR: prefer explicit MRR, else subscription revenue
  const mrrByMonth = months.map((m) => {
    const direct = income?.byMonth?.[m]?.mrr;
    if (direct != null) return Number(direct);
    const sub = income?.byMonth?.[m]?.subscriptionRevenue;
    if (sub != null) return Number(sub);
    return 0;
  });

  // ARR = 12 * MRR
  const arrByMonth = months.map((_, i) => (mrrByMonth[i] || 0) * 12);

  // Inferred new customers per month from Customer Revenue matrix:
  // Count a customer as "new" in the first month they show non-zero revenue.
  const newCustomersByMonth = months.map(() => 0);
  if (customers?.byCustomer && months.length) {
    for (const [cust, byMonthMap] of Object.entries<any>(customers.byCustomer)) {
      // find first iso month with > 0
      let firstIso: string | null = null;
      for (const m of months) {
        const val = Number(byMonthMap[m] ?? 0);
        if (val > 0) { firstIso = m; break; }
      }
      if (firstIso) {
        const idx = months.indexOf(firstIso);
        if (idx >= 0) newCustomersByMonth[idx] += 1;
      }
    }
  }

  // Burn: keep existing if you have it, but set latestBurn to null (we'll display blank)
  const burnByMonth = months.map(m => Number(income?.byMonth?.[m]?.burn ?? 0));
  const latestBurn = null; // ← per your request (leave blank in UI)

  // ---- One-time debug (remove after verifying) ----
  console.log("[SUMMARY] months:", months);
  console.log("[SUMMARY] revenueByMonth:", revenueByMonth);
  console.log("[SUMMARY] cogsByMonth:", cogsByMonth);
  console.log("[SUMMARY] ebitdaByMonth:", ebitdaByMonth);
  console.log("[SUMMARY] salesMarketingByMonth:", salesMarketingByMonth);
  console.log("[SUMMARY] newCustomersByMonth:", newCustomersByMonth);

  return {
    months,
    revenueByMonth,
    cogsByMonth,
    ebitdaByMonth,
    mrrByMonth,
    arrByMonth,
    burnByMonth,
    salesMarketingByMonth,
    newCustomersByMonth,
    latestBurn,
    latestCAC: null,
    approxNDR: null,
    arrPerEmployee: null,

    // back-compat
    costsByMonth: cogsByMonth,
  };
} 