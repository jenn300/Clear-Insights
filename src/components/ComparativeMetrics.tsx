"use client";
import { useState } from "react";

type Row = {
  name: string;
  ticker: string;
  exchange: string;
  enterpriseValue: number | null;
  revenue: number | null;    // renamed from revenueTTM
  ebitda: number | null;     // renamed from ebitdaTTM
  evToRevenue: number | null;
  evToEbitda: number | null;
  finBasis?: "TTM" | "ANNUAL";
  finLabel?: string;         // e.g., 'TTM' or 'FY2024'
  periodEnd?: string;        // e.g., "2024-12-31" for annual data
};

type ApiResp = {
  asOf: string; // YYYY-MM-DD
  peers: Row[];
  summary: {
    evToRevenue: { median: number | null; average: number | null };
    evToEbitda: { median: number | null; average: number | null };
  };
  version: string;
};

function money(v: number | null) {
  if (v == null) return "—";
  if (Math.abs(v) >= 1_000_000_000) return `$${(v / 1_000_000_000).toFixed(1)}B`;
  if (Math.abs(v) >= 1_000_000) return `$${(v / 1_000_000).toFixed(1)}M`;
  return `$${v.toLocaleString()}`;
}
function multiple(v: number | null) {
  return v == null ? "—" : `${v.toFixed(1)}x`;
}

export default function ComparativeMetrics({
  industry,
  companyProfile,
  region = "North America",
  stage = "Growth",
}: {
  industry: string;
  companyProfile: string;
  region?: string;
  stage?: string;
}) {
  const [data, setData] = useState<ApiResp | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function generate() {
    setLoading(true);
    setErr(null);
    try {
      const r = await fetch("/api/comparatives", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ industry, companyProfile, region, stage }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j?.detail || j?.error || "Failed");
      setData(j);
    } catch (e: any) {
      setErr(e.message || "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border bg-white shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b bg-gray-50">
        <div>
          <h3 className="text-sm font-semibold">Comparative Metrics</h3>
          <p className="text-xs text-gray-500">Industry: {industry}{region ? ` • ${region}` : ""}{stage ? ` • ${stage}` : ""}</p>
        </div>
        <div className="flex items-center gap-3">
          {data?.asOf && <span className="text-xs text-gray-600">As of {data.asOf}</span>}
          <button onClick={generate} disabled={loading} className="text-xs rounded-lg px-3 py-1.5 border hover:bg-gray-50 disabled:opacity-60">
            {loading ? "Generating..." : data ? "Regenerate" : "Generate"}
          </button>
        </div>
      </div>

      {err ? (
        <div className="p-4 text-sm text-red-600">{err}</div>
      ) : data ? (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
                    <thead className="bg-gray-50">
          <tr>
            <th className="px-3 py-2 text-left">Company Name</th>
            <th className="px-3 py-2 text-left">Market Data<br/><span className="text-xs text-gray-500">Enterprise Value</span></th>
            <th className="px-3 py-2 text-left">
              Financials<br/>
              <span className="text-xs text-gray-500">
                Revenue / EBITDA {data?.peers?.[0]?.finLabel ? `(${data.peers[0].finLabel})` : ""}
              </span>
            </th>
            <th className="px-3 py-2 text-left">Valuation<br/><span className="text-xs text-gray-500">EV/Revenue / EV/EBITDA</span></th>
            <th className="px-3 py-2 text-left">As of<br/><span className="text-xs text-gray-500">Fiscal Date</span></th>
          </tr>
        </thead>
            <tbody>
              {data.peers.map((p) => (
                <tr key={p.ticker} className="border-b last:border-0">
                  <td className="px-3 py-2">{p.name} ({p.exchange}:{p.ticker})</td>
                  <td className="px-3 py-2">{money(p.enterpriseValue)}</td>
                  <td className="px-3 py-2">{money(p.revenue)} / {money(p.ebitda)}</td>
                  <td className="px-3 py-2">{multiple(p.evToRevenue)} / {multiple(p.evToEbitda)}</td>
                  <td className="px-3 py-2">
                    {p.periodEnd ? new Date(p.periodEnd).toLocaleDateString() : "-"}
                  </td>
                </tr>
              ))}

              {/* Summary (multiples only) */}
              <tr className="bg-gray-50 font-semibold">
                <td className="px-3 py-2">Median</td>
                <td className="px-3 py-2">—</td>
                <td className="px-3 py-2">—</td>
                <td className="px-3 py-2">
                  {multiple(data.summary.evToRevenue.median)} / {multiple(data.summary.evToEbitda.median)}
                </td>
                <td className="px-3 py-2">—</td>
              </tr>
              <tr className="bg-gray-50 font-semibold">
                <td className="px-3 py-2">Average</td>
                <td className="px-3 py-2">—</td>
                <td className="px-3 py-2">—</td>
                <td className="px-3 py-2">
                  {multiple(data.summary.evToRevenue.average)} / {multiple(data.summary.evToEbitda.average)}
                </td>
                <td className="px-3 py-2">—</td>
              </tr>
            </tbody>
          </table>
          <div className="px-4 py-2 text-[11px] text-gray-500">v: {data.version}</div>
        </div>
      ) : (
        <div className="p-4 text-sm text-gray-500">Click Generate to fetch comps and benchmarks.</div>
      )}
    </div>
  );
} 