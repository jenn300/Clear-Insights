"use client";
import { useEffect, useState } from "react";
import { KPISummary } from "@/lib/normalize";

export default function InsightsPanel({ summary }: { summary: KPISummary }) {
  console.log("🔍 [InsightsPanel] summary months:", summary?.months?.length, summary?.months);

  const [loading, setLoading] = useState(false);
  const [bullets, setBullets] = useState<string[]>([]);
  const [recs, setRecs] = useState<string[]>([]);
  const [raw, setRaw] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  // ✅ Put diagnostic log here (NOT inside the JSX return)
  useEffect(() => {
    console.log("🚚 [CLIENT] sending to /api/insights:", {
      months: summary?.months?.length,
      sample: summary?.months?.slice(0, 3),
      summary,
      // include real context if you want to see it:
      context: JSON.parse(localStorage.getItem("onboarding:v1") || "{}"),
    });
  }, [summary]);

  async function fetchInsights() {
    setLoading(true);
    setError(null);
    setRaw(undefined);
    try {
      const context = JSON.parse(localStorage.getItem("onboarding:v1") || "{}");
      const res = await fetch("/api/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ summary, context }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to fetch insights");

      setBullets(data.bullets || []);
      setRecs(data.recommendations || []);
      setRaw(data.raw); // show if JSON parse failed on server
    } catch (e: any) {
      setError(e.message || "Error");
      console.error("Insights fetch error:", e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (summary?.months?.length) fetchInsights();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(summary?.months)]);

  return (
    <div className="bg-white rounded-xl shadow p-5 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h3 className="text-lg font-semibold">AI Insights</h3>
          <span className="text-xs rounded bg-slate-100 px-2 py-1">
            months: {summary?.months?.length ?? 0}
          </span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={fetchInsights}
            disabled={loading}
            className="px-3 py-1.5 rounded-lg bg-slate-900 text-white disabled:opacity-50"
          >
            {loading ? "Generating…" : "Regenerate"}
          </button>
          <button
            onClick={async () => {
              const fake = {
                months: ["2025-06","2025-07","2025-08"],
                revenueByMonth: [100000, 120000, 135000],
                costsByMonth: [90000, 95000, 100000],
                mrrByMonth: [80000, 82000, 85000],
                arrByMonth: [960000, 984000, 1020000],
                burnByMonth: [-10000, -25000, -35000],
                latestBurn: -35000,
                latestCAC: null,
                approxNDR: null,
                arrPerEmployee: null,
              };

              const res = await fetch("/api/insights", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ summary: fake, context: {} }),
              });
              const data = await res.json();
              console.log("🧪 [Test] /api/insights response:", data);
            }}
            className="px-3 py-1.5 rounded bg-emerald-600 text-white"
          >
            Test /api/insights
          </button>
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {bullets.length > 0 && (
        <ul className="list-disc pl-5 space-y-1">
          {bullets.map((b, i) => <li key={i}>{b}</li>)}
        </ul>
      )}

      {recs.length > 0 && (
        <>
          <h4 className="font-medium mt-2">Recommendations</h4>
          <ul className="list-disc pl-5 space-y-1">
            {recs.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        </>
      )}

      {/* Fallback display if JSON couldn’t be parsed */}
      {!error && !loading && bullets.length === 0 && recs.length === 0 && raw && (
        <pre className="text-sm whitespace-pre-wrap bg-slate-50 p-3 rounded-lg border">
{raw}
        </pre>
      )}

      {!error && !loading && bullets.length === 0 && recs.length === 0 && !raw && (
        <p className="text-sm text-slate-600">Upload data to generate insights.</p>
      )}
    </div>
  );
}
