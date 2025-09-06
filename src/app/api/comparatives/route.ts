// src/app/api/comparatives/route.ts
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

import { NextResponse } from "next/server";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY || "";
const ALPHA_VANTAGE_API_KEY = process.env.ALPHA_VANTAGE_API_KEY || "";
const USE_MOCK_COMPS = process.env.USE_MOCK_COMPS === "1";

console.log("FINNHUB_API_KEY loaded?", FINNHUB_API_KEY ? "yes" : "no");
console.log("ALPHA_VANTAGE_API_KEY loaded?", ALPHA_VANTAGE_API_KEY ? "yes" : "no");

type PeerRow = {
  name: string;
  ticker: string;
  exchange: string;
  enterpriseValue: number | null;
  revenue: number | null;
  ebitda: number | null;
  evToRevenue: number | null;
  evToEbitda: number | null;
  finBasis?: "TTM" | "ANNUAL";
  finLabel?: string;
  periodEnd?: string | null;
  debugFields?: any; // shown only when ?debug=1
};

function median(a: number[]) { if (!a.length) return null; const s=[...a].sort((x,y)=>x-y); const m=Math.floor(s.length/2); return a.length%2? s[m] : (s[m-1]+s[m])/2; }
function average(a: number[]) { if (!a.length) return null; return a.reduce((s,v)=>s+v,0)/a.length; }
function num(v: any) { if (v == null) return null; const x = Number(String(v).replace(/,/g,"").trim()); return Number.isFinite(x) ? x : null; }

/* ---------- Helpers ---------- */

async function fetchWebsiteText(url?: string): Promise<string> {
  if (!url) return "";
  try {
    const r = await fetch(url, { cache: "no-store" });
    if (!r.ok) return "";
    const html = await r.text();
    const text = html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return text.slice(0, 4000);
  } catch {
    return "";
  }
}

/** Ask Gemini for NA PUBLIC comps as strict JSON (US/Canada only). */
async function askGeminiForCompsJSON(input: {
  industry: string; region?: string; stage?: string; companyProfile?: string; websiteText?: string;
}) {
  if (!GEMINI_API_KEY) return [];
  const prompt = `
Return 8–12 PUBLIC comparable companies (United States or Canada only) as STRICT JSON.

Context:
- Industry: ${input.industry}
- Stage: ${input.stage || "Growth"}
- Region: ${input.region || "North America"}
- Company description: """${(input.companyProfile || "").slice(0, 800)}"""
- Website excerpt: """${(input.websiteText || "").slice(0, 1800)}"""

Rules:
- Only include companies that are actually public in US or Canada.
- Include the correct primary trading symbol and exchange short name.
- Use symbols as typically shown on US and Canadian exchanges (US tickers plain, TSX .TO, TSXV .V, CSE .CN).
- If uncertain, do not include the company.

Output JSON array only (no prose), each item must be:
{ "company_name": string, "symbol": string, "exchange_short": "NYSE"|"NASDAQ"|"TSX"|"TSXV"|"CSE", "rationale": string }
`.trim();

  const r = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" + GEMINI_API_KEY,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }]}],
        generationConfig: { temperature: 0.1, maxOutputTokens: 800 },
      }),
      cache: "no-store",
    }
  );
  const j = await r.json().catch(() => null);
  const text = j?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
  try {
    const arr = JSON.parse(text);
    if (Array.isArray(arr)) {
      return arr
        .filter((x: any) => x && x.company_name && x.symbol && x.exchange_short)
        .map((x: any) => ({
          name: String(x.company_name),
          ticker: String(x.symbol).toUpperCase().trim(),
          exchange: String(x.exchange_short).toUpperCase().trim(),
        }))
        .slice(0, 12);
    }
  } catch {}
  return [];
}

/** Normalize symbol (US stays plain; TSX/TSXV/CSE with suffix). */
function normalizeSymbol(ticker: string, exchangeHint?: string): string {
  let t = ticker.trim().toUpperCase().replace(/^(NASDAQ|NYSE|AMEX|TSX|TSXV|CSE):/i, "");
  if (/\.(TO|V|CN)$/i.test(t)) return t;
  const x = (exchangeHint || "").toUpperCase();
  if (x.includes("TSXV") || x.includes("VENTURE")) return `${t}.V`;
  if (x.includes("TSX")) return `${t}.TO`;
  if (x.includes("CSE")) return `${t}.CN`;
  t = t.replace(/\.TSXV?$/i, ".V").replace(/\.TSX$/i, ".TO").replace(/\.CSE$/i, ".CN");
  return t;
}

/* ---------- Finnhub (free) + Alpha Vantage (free) ---------- */

async function fhGet(url: string) {
  try {
    const r = await fetch(url, { cache: "no-store" });
    const status = r.status;
    if (!r.ok) {
      const body = await r.text().catch(() => "");
      console.error("[FINNHUB ERR]", status, url, body.slice(0, 200));
      return { ok: false, status, url, json: null as any, body: body.slice(0,200) };
    }
    const json = await r.json();
    return { ok: true, status, url, json, body: "" };
  } catch (e) {
    console.error("[FINNHUB EXC]", url, e);
    return { ok: false, status: 0, url, json: null as any, body: "" };
  }
}

async function avGet(url: string) {
  try {
    const r = await fetch(url, { cache: "no-store" });
    const status = r.status;
    if (!r.ok) {
      const body = await r.text().catch(() => "");
      console.error("[ALPHAVANTAGE ERR]", status, url, body.slice(0, 200));
      return { ok: false, status, url, json: null as any, body: body.slice(0,200) };
    }
    const json = await r.json();
    return { ok: true, status, url, json, body: "" };
  } catch (e) {
    console.error("[ALPHAVANTAGE EXC]", url, e);
    return { ok: false, status: 0, url, json: null as any, body: "" };
  }
}

/** Pull TTM via Finnhub metrics (scaled to USD); fill gaps from Alpha Vantage OVERVIEW. */
async function fetchFromProviders(rawTicker: string, fallbackName?: string, fallbackExch?: string) {
  const symbol = normalizeSymbol(rawTicker, fallbackExch);

  // ---------- Finnhub (free): profile + metric ----------
  const baseFH = "https://finnhub.io/api/v1";
  const profUrl   = `${baseFH}/stock/profile2?symbol=${encodeURIComponent(symbol)}&token=${FINNHUB_API_KEY}`;
  const metricUrl = `${baseFH}/stock/metric?symbol=${encodeURIComponent(symbol)}&metric=all&token=${FINNHUB_API_KEY}`;

  const profResp   = await fhGet(profUrl);
  const metricResp = await fhGet(metricUrl);

  const profile = profResp.json || {};
  const metric  = metricResp.json?.metric || {};

  // Finnhub EV & MarketCap are often in *millions* USD → scale to USD
  const evFHm = num(metric.enterpriseValue);
  const mcFHm = num(metric.marketCapitalization ?? metric.marketCap);
  let enterpriseValue = evFHm != null ? evFHm * 1e6 : null;
  let marketCapUSD    = mcFHm != null ? mcFHm * 1e6 : null;

  // TTM figures if exposed by Finnhub (already USD)
  let revenueTTM  = num(metric.revenueTTM);
  let ebitdaTTM   = num(metric.ebitdaTTM);

  // Ratios (unitless)
  let evToSalesTTM   = num(metric.evToSalesTTM ?? metric.evToRevenueTTM);
  let evToEbitdaTTM  = num(metric.evToEbitdaTTM);

  // Back-solve if possible from Finnhub
  if (enterpriseValue != null && revenueTTM == null && evToSalesTTM != null && evToSalesTTM !== 0) {
    revenueTTM = enterpriseValue / evToSalesTTM;
  }
  if (enterpriseValue != null && ebitdaTTM == null && evToEbitdaTTM != null && evToEbitdaTTM !== 0) {
    ebitdaTTM = enterpriseValue / evToEbitdaTTM;
  }
  if (enterpriseValue == null && marketCapUSD != null) {
    enterpriseValue = marketCapUSD; // approx on free tier if EV missing
  }

  // ---------- Alpha Vantage (free): OVERVIEW fallback (US tickers only) ----------
  let avResp: any = null;
  if (ALPHA_VANTAGE_API_KEY && !symbol.includes(".")) {
    const baseAV = "https://www.alphavantage.co/query";
    const ovUrl  = `${baseAV}?function=OVERVIEW&symbol=${encodeURIComponent(symbol)}&apikey=${ALPHA_VANTAGE_API_KEY}`;
    avResp = await avGet(ovUrl);

    if (avResp.ok && avResp.json && Object.keys(avResp.json).length) {
      const ov = avResp.json;
      const evAV         = num(ov.EnterpriseValue);
      const revTTM_AV    = num(ov.RevenueTTM);
      const ebitdaTTM_AV = num(ov.EBITDA);
      const evRevTTM_AV  = num(ov.EVToRevenueTTM);
      const evEbdTTM_AV  = num(ov.EVToEBITDA);

      if (enterpriseValue == null && evAV != null) enterpriseValue = evAV;
      if (revenueTTM == null && revTTM_AV != null) revenueTTM = revTTM_AV;
      if (ebitdaTTM == null && ebitdaTTM_AV != null) ebitdaTTM = ebitdaTTM_AV;
      if (evToSalesTTM == null && evRevTTM_AV != null) evToSalesTTM = evRevTTM_AV;
      if (evToEbitdaTTM == null && evEbdTTM_AV != null) evToEbitdaTTM = evEbdTTM_AV;

      if (enterpriseValue == null && revenueTTM != null && evToSalesTTM != null) {
        enterpriseValue = revenueTTM * evToSalesTTM;
      }
      if (enterpriseValue == null && ebitdaTTM != null && evToEbitdaTTM != null) {
        enterpriseValue = ebitdaTTM * evToEbitdaTTM;
      }
    }
  }

  // Final outputs (TTM basis on free data)
  const finBasis: "TTM" | "ANNUAL" = "TTM";
  const finLabel = "TTM";
  const periodEnd = null;

  const revenue = revenueTTM ?? null;
  const ebitda  = ebitdaTTM ?? null;

  const evToRevenue = (enterpriseValue != null && revenue) ? enterpriseValue / revenue : (evToSalesTTM ?? null);
  const evToEbitda  = (enterpriseValue != null && ebitda && ebitda !== 0) ? enterpriseValue / ebitda : (evToEbitdaTTM ?? null);

  const name = profile?.name || fallbackName || rawTicker;
  const exchange = profile?.exchange || fallbackExch || "";

  const debugFields: any = {
    symbolUsed: symbol,
    requests: {
      profile: { status: profResp.status, url: profResp.url },
      metric:  { status: metricResp.status, url: metricResp.url },
    },
    sawMetric: {
      enterpriseValue_millions: num(metric.enterpriseValue),
      marketCap_millions: num(metric.marketCapitalization ?? metric.marketCap),
      evToSalesTTM: metric.evToSalesTTM ?? metric.evToRevenueTTM,
      evToEbitdaTTM: metric.evToEbitdaTTM,
      revenueTTM: metric.revenueTTM,
      ebitdaTTM: metric.ebitdaTTM,
    }
  };
  if (avResp) {
    debugFields.requests.alphaOverview = { status: avResp.status, url: avResp.url };
  }

  return { name, exchange, enterpriseValue, revenue, ebitda, evToRevenue, evToEbitda, finBasis, finLabel, periodEnd, debugFields };
}

/* ---------- Route Handlers ---------- */

// Simple GET for quick sanity checks in a browser
export async function GET(req: Request) {
  const url = new URL(req.url);
  if (url.searchParams.get("mock") === "1") {
    return NextResponse.json({
      asOf: new Date().toISOString().slice(0,10),
      peers: [
        { name:"ServiceNow", ticker:"NOW", exchange:"NYSE",
          enterpriseValue: 160_000_000_000, revenue: 11_000_000_000, ebitda: 2_500_000_000,
          evToRevenue: 14.5, evToEbitda: 64.0, finBasis:"TTM", finLabel:"TTM", periodEnd:null }
      ],
      summary: { evToRevenue: { median: 14.5, average: 14.5 }, evToEbitda: { median: 64.0, average: 64.0 } },
      version: "cmp-health"
    });
  }
  return NextResponse.json({ error: "Use POST with JSON body." }, { status: 405 });
}

export async function POST(req: Request) {
  try {
    if (!FINNHUB_API_KEY) {
      console.error("[comparatives] FINNHUB_API_KEY missing");
      return NextResponse.json({ error: "Finnhub key missing" }, { status: 500 });
    }

    const body = await req.json().catch(()=> ({}));
    const industry       = body.industry || "Software";
    const companyProfile = body.companyProfile || body.companyName || "";
    const region         = body.region || "North America";
    const stage          = body.stage || "Growth";
    const website        = body.website || "";

    const textBlob = [industry, website, companyProfile].join(" ").toLowerCase();
    const isHCM = /human capital|hcm|payroll|hris|workforce|time|benefits|talent/.test(textBlob);

    const websiteText = await fetchWebsiteText(website);

    // 1) comps (Gemini or hardcoded HCM seed)
    let comps: Array<{ ticker: string; exchange?: string; name?: string }>;
    if (isHCM) {
      comps = [
        { name: "Workday",    ticker: "WDAY" },
        { name: "Paycom",     ticker: "PAYC" },
        { name: "Paylocity",  ticker: "PCTY" },
        { name: "ADP",        ticker: "ADP"  },
        { name: "Paychex",    ticker: "PAYX" },
      ];
    } else {
      const raw = GEMINI_API_KEY
        ? await askGeminiForCompsJSON({ industry, region, stage, companyProfile, websiteText })
        : [];
      comps = raw.length
        ? raw.map((c: any) => ({ name: c.name, ticker: normalizeSymbol(c.ticker, c.exchange), exchange: c.exchange }))
        : [
            { name: "ServiceNow",  ticker: "NOW"  },
            { name: "Salesforce",  ticker: "CRM"  },
            { name: "Appian",      ticker: "APPN" },
            { name: "UiPath",      ticker: "PATH" },
            { name: "Pegasystems", ticker: "PEGA" },
          ];
    }

    // 2) finance pulls (sequential to play nice with ~60/min rate limit)
    const peers: PeerRow[] = [];
    for (const { ticker, exchange, name } of comps.slice(0, 10)) {
      try {
        const f = await fetchFromProviders(ticker, name, exchange);
        peers.push({
          name: f.name,
          ticker,
          exchange: f.exchange,
          enterpriseValue: f.enterpriseValue,
          revenue: f.revenue,
          ebitda: f.ebitda,
          evToRevenue: f.evToRevenue,
          evToEbitda: f.evToEbitda,
          finBasis: f.finBasis,
          finLabel: f.finLabel,
          periodEnd: f.periodEnd,
          debugFields: f.debugFields,
        });
      } catch (e) {
        console.error("[comparatives] peer error", ticker, e);
      }
    }

    // 3) summary
    const evRev = peers.map(p => p.evToRevenue).filter((x): x is number => Number.isFinite(x as any));
    const evEbd = peers.map(p => p.evToEbitda ).filter((x): x is number => Number.isFinite(x as any));

    // Diagnostics hint
    const statusCounts = peers.reduce((acc:any, p:any) => {
      const s = p.debugFields?.requests?.metric?.status || p.debugFields?.requests?.profile?.status || 0;
      acc[s] = (acc[s] || 0) + 1;
      if (p.debugFields?.requests?.alphaOverview?.status) {
        const a = p.debugFields.requests.alphaOverview.status;
        acc[`AV${a}`] = (acc[`AV${a}`] || 0) + 1;
      }
      return acc;
    }, {});
    const hints: string[] = [];
    if ((statusCounts[401] || 0) > 0) hints.push("Finnhub 401 (check FINNHUB_API_KEY).");
    if ((statusCounts[429] || 0) > 0) hints.push("Finnhub 429 rate limit (free plan ~60 calls/min).");
    if ((statusCounts["AV200"] || 0) === 0 && ALPHA_VANTAGE_API_KEY === "") {
      hints.push("Add ALPHA_VANTAGE_API_KEY for Revenue/EBITDA/ratios fallback.");
    }

    // Optional mock if nothing usable
    if (USE_MOCK_COMPS) {
      const noMultiples = (!evRev.length && !evEbd.length);
      if (noMultiples) {
        const mockPeers: PeerRow[] = [
          { name: "ServiceNow", ticker: "NOW", exchange: "NYSE",
            enterpriseValue: 160_000_000_000, revenue: 11_000_000_000, ebitda: 2_500_000_000,
            evToRevenue: 14.5, evToEbitda: 64.0, finBasis: "TTM", finLabel: "TTM", periodEnd: null },
          { name: "Salesforce", ticker: "CRM", exchange: "NYSE",
            enterpriseValue: 250_000_000_000, revenue: 36_000_000_000, ebitda: 9_000_000_000,
            evToRevenue: 6.9, evToEbitda: 27.8, finBasis: "TTM", finLabel: "TTM", periodEnd: null },
        ];
        const evRevM = mockPeers.map(p => p.evToRevenue!).filter(Number.isFinite) as number[];
        const evEbdM = mockPeers.map(p => p.evToEbitda!).filter(Number.isFinite) as number[];
        return NextResponse.json({
          asOf: new Date().toISOString().slice(0,10),
          peers: (req.url?.includes("debug=1") ? mockPeers : mockPeers),
          summary: {
            evToRevenue: { median: median(evRevM), average: average(evRevM) },
            evToEbitda:  { median: median(evEbdM), average: average(evEbdM) },
          },
          diagnostics: { statusCounts, message: (hints[0] || "Using mock comps—add ALPHA_VANTAGE_API_KEY to enable real multiples.") },
          version: "cmp-2.1-mock"
        });
      }
    }

    const isDebug = req.url && req.url.includes("debug=1");
    const outPeers = isDebug ? peers : peers.map(({ debugFields, ...rest }) => rest);

    return NextResponse.json({
      asOf: new Date().toISOString().slice(0,10),
      peers: outPeers,
      summary: {
        evToRevenue: { median: median(evRev), average: average(evRev) },
        evToEbitda:  { median: median(evEbd), average: average(evEbd) },
      },
      diagnostics: { statusCounts, message: hints[0] || null },
      version: "cmp-2.1",
    });
  } catch (e) {
    console.error("[comparatives] fatal", e);
    return NextResponse.json({ error: "Failed to compute comparatives" }, { status: 500 });
  }
}
