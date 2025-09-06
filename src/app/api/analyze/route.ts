import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";

// Helper functions for parsing
function normMonth(h: any): string | null {
  const s = String(h || "").trim();
  // try YYYY-MM
  if (/^\d{4}-(0[1-9]|1[0-2])$/.test(s)) return s;
  // try "Mon YYYY"
  const m = s.match(/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{4})$/i);
  if (m) {
    const map: Record<string, string> = {
      jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06",
      jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12"
    };
    return `${m[2]}-${map[m[1].slice(0, 3).toLowerCase()]}`;
  }
  return null;
}

function uniqueSortedMonths(months: string[]) {
  return Array.from(new Set(months)).sort();
}

async function readWorkbook(file: File) {
  const data = await file.arrayBuffer();
  return XLSX.read(data, { type: "array" });
}

async function parseIncomeStatement(file: File, entityName: string) {
  try {
    const wb = await readWorkbook(file);
    const ws = wb.Sheets[wb.SheetNames[0]];
    const json = XLSX.utils.sheet_to_json<(Record<string, any>)>(ws, { header: 1 });

    const headers = (json[0] || []).map((h: any) => String(h || "").trim());
    const months = headers.slice(1).map(normMonth).filter(Boolean) as string[];

    const rows: { label: string; values: Record<string, number> }[] = [];
    for (let i = 1; i < json.length; i++) {
      const row = json[i] as any[];
      if (!row || !row.length) continue;
      const label = String(row[0] || "").trim();
      if (!label) continue;

      const values: Record<string, number> = {};
      for (let c = 1; c < headers.length; c++) {
        const m = normMonth(headers[c]);
        if (!m) continue;
        const vRaw = row[c];
        const v = Number(vRaw);
        values[m] = Number.isFinite(v) ? v : 0;
      }
      rows.push({ label, values });
    }

    return { entity: entityName, monthsOrdered: uniqueSortedMonths(months), rows };
  } catch (error) {
    console.error("Error parsing income statement:", error);
    return null;
  }
}

async function parseCustomerRevenue(file: File, entityName: string) {
  try {
    const wb = await readWorkbook(file);
    const ws = wb.Sheets[wb.SheetNames[0]];
    const json = XLSX.utils.sheet_to_json<(Record<string, any>)>(ws, { header: 1 });

    const headers = (json[0] || []).map((h: any) => String(h || "").trim());
    const months = headers.slice(1).map(normMonth).filter(Boolean) as string[];

    const totals: Record<string, number> = {};
    for (const m of months) totals[m] = 0;

    for (let i = 1; i < json.length; i++) {
      const row = json[i] as any[];
      if (!row?.length) continue;
      for (let c = 1; c < headers.length; c++) {
        const m = normMonth(headers[c]);
        if (!m) continue;
        const v = Number(row[c]);
        totals[m] += Number.isFinite(v) ? v : 0;
      }
    }

    return { entity: entityName, rows: [{ label: "Customer Revenue", values: totals }], monthsOrdered: uniqueSortedMonths(months) };
  } catch (error) {
    console.error("Error parsing customer revenue:", error);
    return null;
  }
}

async function parseBalanceSheet(file: File, entityName: string) {
  try {
    const wb = await readWorkbook(file);
    const ws = wb.Sheets[wb.SheetNames[0]];
    const json = XLSX.utils.sheet_to_json<(Record<string, any>)>(ws, { header: 1 });

    const headers = (json[0] || []).map((h: any) => String(h || "").trim());
    const months = headers.slice(1).map(normMonth).filter(Boolean) as string[];

    const rows: { label: string; values: Record<string, number> }[] = [];
    for (let i = 1; i < json.length; i++) {
      const row = json[i] as any[];
      if (!row?.length) continue;
      const label = String(row[0] || "").trim();
      if (!label) continue;

      const values: Record<string, number> = {};
      for (let c = 1; c < headers.length; c++) {
        const m = normMonth(headers[c]);
        if (!m) continue;
        const v = Number(row[c]);
        values[m] = Number.isFinite(v) ? v : 0;
      }
      rows.push({ label, values });
    }

    return { entity: entityName, rows, monthsOrdered: uniqueSortedMonths(months) };
  } catch (error) {
    console.error("Error parsing balance sheet:", error);
    return null;
  }
}

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();

    // entities: [{id, name}]
    const entitiesRaw = form.get("entities") as string | null;
    const entities: { id: string; name: string }[] = entitiesRaw ? JSON.parse(entitiesRaw) : [];

    if (entities.length === 0) {
      return NextResponse.json({ ok: false, message: "No entities provided" }, { status: 400 });
    }

    // Collect per-entity parsed data
    const perEntity: Record<string, any> = {};
    const allMonths = new Set<string>();

    for (const ent of entities) {
      const income = form.get(`${ent.id}:income`) as File | null;
      const customers = form.get(`${ent.id}:customers`) as File | null;
      const balance = form.get(`${ent.id}:balance`) as File | null;

      const parsed: any = {};

      if (income) {
        const result = await parseIncomeStatement(income, ent.name);
        if (result) {
          parsed.income = result;
          result.monthsOrdered.forEach(m => allMonths.add(m));
        }
      }
      if (customers) {
        const result = await parseCustomerRevenue(customers, ent.name);
        if (result) {
          parsed.customers = result;
          result.monthsOrdered.forEach(m => allMonths.add(m));
        }
      }
      if (balance) {
        const result = await parseBalanceSheet(balance, ent.name);
        if (result) {
          parsed.balance = result;
          result.monthsOrdered.forEach(m => allMonths.add(m));
        }
      }

      perEntity[ent.id] = parsed;
    }

    const monthsOrdered = Array.from(allMonths).sort();

    // Build consolidated data for insights
    const consolidated = {
      months: monthsOrdered,
      entities: entities.map(e => ({ id: e.id, name: e.name })),
      data: perEntity
    };

    // Call existing insights API
    let insights = null;
    try {
      const insightsRes = await fetch(`${req.nextUrl.origin}/api/insights`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          summary: { months: monthsOrdered }
        })
      });
      if (insightsRes.ok) {
        insights = await insightsRes.json();
      }
    } catch (e) {
      console.error("Insights API call failed:", e);
    }

    // Call existing comparatives API
    let comparatives = null;
    try {
      const onboarding = form.get("onboarding") as string;
      let onboardingData = {};
      if (onboarding) {
        try {
          onboardingData = JSON.parse(onboarding);
        } catch {}
      }

      const comparativesRes = await fetch(`${req.nextUrl.origin}/api/comparatives`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          industry: (onboardingData as any).industry || "",
          website: (onboardingData as any).website || "",
          companyName: (onboardingData as any).companyName || (onboardingData as any).companyDescription || ""
        })
      });
      if (comparativesRes.ok) {
        comparatives = await comparativesRes.json();
      }
    } catch (e) {
      console.error("Comparatives API call failed:", e);
    }

    return NextResponse.json({
      ok: true,
      kpis: consolidated,
      trends: consolidated,
      insights: insights || { bullets: [], recommendations: [], note: "Insights failed" },
      comparatives: comparatives || { peers: [], note: "Comparatives failed" }
    });
  } catch (e: any) {
    console.error("[/api/analyze] error", e);
    return NextResponse.json({ ok: false, message: e?.message || "Analyze failed" }, { status: 500 });
  }
} 