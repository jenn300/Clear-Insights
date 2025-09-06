export type RawRow = {
  Customer: string;
  Month: string; // YYYY-MM
  Revenue: number;
  Seats: number;
  MarketingSpend: number;
  FixedCosts: number;
  NewCustomers: number;
  Employees?: number;
};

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