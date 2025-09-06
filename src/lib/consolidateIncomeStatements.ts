import * as XLSX from "xlsx";

type Metric = "revenue" | "subscription" | "cogs" | "ebitda";

export type ConsolidatedSeries = {
  months: string[];
  revenueByMonth: number[];
  subscriptionByMonth: number[];
  cogsByMonth: number[];
  ebitdaByMonth: number[];
  // NEW: vertical table shape
  table: {
    header: string[];          // ["Metric", ...months]
    rows: Array<(string|number)[]>; // e.g. ["Revenue", 12000, 14000, ...]
  };
};

const METRIC_ALIASES: Record<Metric, RegExp[]> = {
  // STRICT "total revenue / revenue / sales" (but NOT "subscription revenue")
  revenue: [
    /^(total\s*)?(net\s*)?(sales|revenue)s?$/i,
    /^total\s*revenue$/i, /^net\s*revenue$/i,
    /^operating\s*revenue$/i,
  ],
  // EXPLICIT "Subscription Revenue" captured separately for MRR
  subscription: [
    /^subscription.*revenue/i,
    /^recurring.*revenue/i,
    /^mrr\b/i,                 // if a sheet literally has MRR by month
  ],
  cogs: [
    /^(cogs|cost\s*of\s*(goods|sales)\s*sold?)\b/i,
    /^cost\s*of\s*sales/i, /^cost\s*of\s*revenue/i,
  ],
  ebitda: [/^ebitda$/i, /^adjusted\s*ebitda/i],
};

const MONTHY =
  /(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?|\b\d{4}[-/]\d{1,2}\b|\b\d{1,2}[-/]\d{1,2}[-/]\d{2,4}\b|\b\d{4}\s*(q[1-4])\b)/i;

const MONTHS: Record<string, string> = {
  jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06",
  jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12",
};

function toYYYYMM(input: unknown): string | null {
  if (input == null) return null;
  const s = String(input).trim().toLowerCase();

  let m = s.match(/(\d{4})[-/](\d{1,2})/);
  if (m) return `${m[1]}-${m[2].padStart(2, "0")}`;

  m = s.match(/(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})/);
  if (m) {
    const a = parseInt(m[1], 10), b = parseInt(m[2], 10);
    const year = m[3].length === 2 ? `20${m[3]}` : m[3];
    const mm = (a >= 1 && a <= 12 && (b < 1 || b > 12)) ? a : (b >= 1 && b <= 12 ? b : a);
    return `${year}-${String(mm).padStart(2, "0")}`;
  }

  m = s.match(/(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z\-]*[\s\-\/]?(\d{2,4})/);
  if (m) {
    const y = m[2].length === 2 ? `20${m[2]}` : m[2];
    return `${y}-${MONTHS[m[1]]}`;
  }

  m = s.match(/(\d{4})\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/);
  if (m) return `${m[1]}-${MONTHS[m[2]]}`;

  m = s.match(/(\d{4})\s*q([1-4])/);
  if (m) return `${m[1]}-0${m[2]}`;

  return null;
}

function norm(s: unknown): string {
  return String(s ?? "").replace(/\s+/g, " ").trim().toLowerCase();
}

function toNumber(v: unknown): number | null {
  if (v == null || v === "") return null;
  const s = String(v).trim();
  const neg = /^\(.*\)$/.test(s);
  const cleaned = s.replace(/[(),]/g, "");
  const n = Number(cleaned);
  if (!Number.isFinite(n)) return null;
  return neg ? -n : n;
}

function matchMetric(label: string): Metric | null {
  for (const [metric, patterns] of Object.entries(METRIC_ALIASES) as [Metric, RegExp[]][]) {
    if (patterns.some((rx) => rx.test(label))) return metric;
  }
  return null;
}

function findHeaderRow(rows: any[][]): number {
  return rows.findIndex((row) => {
    let hits = 0;
    for (const cell of row) {
      if (typeof cell === "string" && MONTHY.test(cell)) hits++;
    }
    return hits >= 2;
  });
}

function inferLabelColumn(rows: any[][], headerIdx: number): number {
  const width = Math.max(...rows.map(r => r.length));
  const scores = new Array(width).fill(0);
  const scanTo = Math.min(rows.length, headerIdx + 25);
  for (let r = headerIdx + 1; r < scanTo; r++) {
    const row = rows[r] || [];
    for (let c = 0; c < width; c++) {
      const v = row?.[c];
      if (typeof v === "string" && v.trim()) scores[c]++;
    }
  }
  let best = 0, bestIdx = 0;
  for (let i = 0; i < scores.length; i++) {
    if (scores[i] > best) { best = scores[i]; bestIdx = i; }
  }
  return bestIdx;
}

function findMonthColumn(rows: any[][]): number {
  const width = Math.max(...rows.map(r => r.length));
  const counts = new Array(width).fill(0);
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r] || [];
    for (let c = 0; c < width; c++) {
      const v = row[c];
      if (typeof v === "string" && toYYYYMM(v)) counts[c]++;
    }
  }
  let best = 0, bestIdx = -1;
  for (let i = 0; i < counts.length; i++) {
    if (counts[i] > best) { best = counts[i]; bestIdx = i; }
  }
  return best >= 3 ? bestIdx : -1;
}

export async function consolidateIncomeStatements(
  inputs: Array<{ entityId: string; file: File }>
): Promise<ConsolidatedSeries> {
  const totals: Record<Metric, Record<string, number>> = {
    revenue: {}, subscription: {}, cogs: {}, ebitda: {},
  };

  for (const { file } of inputs) {
    const buf = await file.arrayBuffer();
    const wb = XLSX.read(buf);

    for (const sheetName of wb.SheetNames) {
      const ws = wb.Sheets[sheetName];
      const rows: any[][] = XLSX.utils.sheet_to_json({ ...ws } as any, { header: 1, blankrows: false });
      if (!rows.length) continue;

      // Try horizontal
      const headerIdx = findHeaderRow(rows);
      if (headerIdx >= 0) {
        const header = rows[headerIdx];
        const labelCol = inferLabelColumn(rows, headerIdx);
        const monthCols = header
          .map((h, i) => ({ i, ym: toYYYYMM(h) }))
          .filter((x) => x.ym && x.i !== labelCol) as Array<{ i: number; ym: string }>;

        if (monthCols.length) {
          for (let r = headerIdx + 1; r < rows.length; r++) {
            const row = rows[r] || [];
            const label = norm(row[labelCol]);
            if (!label) continue;
            const metric = matchMetric(label);
            if (!metric) continue;

            for (const { i, ym } of monthCols) {
              const n = toNumber(row[i]);
              if (n == null) continue;
              totals[metric][ym] = (totals[metric][ym] ?? 0) + n;
            }
          }
          continue; // done with this sheet
        }
      }

      // Fallback: vertical (months down a column)
      const monthCol = findMonthColumn(rows);
      if (monthCol >= 0) {
        for (let r = 0; r < rows.length; r++) {
          const row = rows[r] || [];
          const ym = toYYYYMM(row[monthCol]);
          if (!ym) continue;

          const prev = rows[r - 1] || [];
          const next = rows[r + 1] || [];
          const labelsAround = [
            ...row.map(norm),
            ...prev.map(norm),
            ...next.map(norm),
          ].filter(Boolean);

          for (let c = 0; c < row.length; c++) {
            if (c === monthCol) continue;
            const n = toNumber(row[c]);
            if (n == null) continue;

            let metric: Metric | null = null;
            for (const text of labelsAround) {
              metric = matchMetric(text);
              if (metric) break;
            }
            if (!metric) continue;

            totals[metric][ym] = (totals[metric][ym] ?? 0) + n;
          }
        }
      }
    }
  }

  // Build ordered months
  const months = Array.from(
    new Set([
      ...Object.keys(totals.revenue),
      ...Object.keys(totals.subscription),
      ...Object.keys(totals.cogs),
      ...Object.keys(totals.ebitda),
    ])
  ).sort();

  const revenueByMonth = months.map((m) => totals.revenue[m] ?? 0);
  const subscriptionByMonth = months.map((m) => totals.subscription[m] ?? 0);
  const cogsByMonth    = months.map((m) => totals.cogs[m] ?? 0);
  const ebitdaByMonth  = months.map((m) => totals.ebitda[m] ?? 0);

  // NEW: vertical table => months are columns in header row, metrics vertical
  const table = {
    header: ["Metric", ...months],
    rows: [
      ["Revenue", ...revenueByMonth],
      ["Subscription", ...subscriptionByMonth],
      ["COGS", ...cogsByMonth],
      ["EBITDA", ...ebitdaByMonth],
    ],
  };

  return { months, revenueByMonth, subscriptionByMonth, cogsByMonth, ebitdaByMonth, table };
}
