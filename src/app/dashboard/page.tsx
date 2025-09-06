// src/app/dashboard/page.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { EntitySelector } from "@/components/EntitySelector";
import UploadFinancialData from "@/components/UploadFinancialData";
import ComparativesContainer from "@/components/ComparativesContainer";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

export default function DashboardPage() {
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [insights, setInsights] = useState<any>(null);
  const [isConsolidated, setIsConsolidated] = useState<boolean>(false);

  const titleClass =
    "text-[15px] font-semibold text-slate-900 pl-3 border-l-4 border-sky-500";
  const cardClass =
    "rounded-xl border border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow p-6";

  function handleAnalyzed(data: any) {
    setAnalysisResult(data);
  }

  useEffect(() => {
    if (!analysisResult) return;
    const {
      summary,
      insights: analysisInsights,
      isConsolidated: analysisIsConsolidated,
    } = analysisResult;

    setIsConsolidated(!!analysisIsConsolidated);
    setInsights(analysisInsights || null);
  }, [analysisResult]);

  // Build chart data
  const chartData = useMemo(() => {
    if (!analysisResult?.summary?.months) return [];
    const s = analysisResult.summary;
    return s.months.map((m: string, i: number) => ({
      month: m,
      Revenue: s.revenueByMonth?.[i] ?? 0,
      Subscription: s.subscriptionByMonth?.[i] ?? 0,
      COGS: s.cogsByMonth?.[i] ?? 0,
      EBITDA: s.ebitdaByMonth?.[i] ?? 0,
    }));
  }, [analysisResult]);

  // Latest month label like "August 2025"
  const asOfLabel = useMemo(() => {
    const last = analysisResult?.summary?.months?.at(-1);
    if (!last) return null; // expecting "YYYY-MM"
    const [yy, mm] = last.split("-");
    const d = new Date(Number(yy), Number(mm) - 1, 1);
    return d.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  }, [analysisResult]);

  function fmt(n: any) {
    return Number.isFinite(n)
      ? n.toLocaleString(undefined, { maximumFractionDigits: 0 })
      : "-";
  }
  function fmtRatio(n: any) {
    return Number.isFinite(n) ? n.toFixed(2) : "-";
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-sky-50 border-b border-sky-100">
        <div className="mx-auto max-w-6xl px-6 py-8 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs tracking-wider uppercase text-sky-700/70 font-medium">
              CLEARINSIGHTS
            </p>
            <h1 className="mt-1 text-3xl font-semibold text-slate-900">
              Dashboard &amp; Analysis
            </h1>
            <p className="mt-2 text-slate-600">
              Upload, analyze, and benchmark performance in one place.
            </p>
          </div>
          <div className="shrink-0 flex items-center gap-3">
            <Link
              href="/onboarding"
              className="inline-flex items-center px-3 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-white bg-slate-50"
              title="Adjust company context"
            >
              Onboarding
            </Link>
            <Link
              href="/welcome"
              className="inline-flex items-center px-3 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800"
              title="Start over"
            >
              New Workspace
            </Link>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-6xl px-6 py-10 space-y-8">
        {/* Upload section */}
        <section className={cardClass}>
          <div className="flex items-start justify-between">
            <h2 className={titleClass}>Upload Financial Data</h2>
            <span className="text-xs text-slate-500">
              Income Statement, Customer Revenue, Balance Sheet
            </span>
          </div>

          <div className="mt-5 space-y-4">
            {/* Entity selector above uploads */}
            <EntitySelector />
            {/* Your existing upload component triggers handleAnalyzed when "Run Analysis" is clicked inside it */}
            <UploadFinancialData onAnalyzed={handleAnalyzed} />
          </div>
        </section>

        {/* KPI banner / debug */}
        {analysisResult && (
          <>
            <section className={cardClass}>
              <div className="flex items-center justify-between">
                <h2 className={titleClass}>
                  Key Performance Indicators{" "}
                  {isConsolidated ? "(Consolidated)" : ""}
                </h2>
                {asOfLabel && (
                  <span className="text-xs px-2 py-1 rounded bg-slate-100 text-slate-600">
                    As of {asOfLabel}
                  </span>
                )}
              </div>

              {process.env.NEXT_PUBLIC_DEBUG === "1" && (
                <div className="mt-4">
                  <h4 className="font-medium text-sm text-slate-600">
                    Debug: analysis result
                  </h4>
                  <pre className="text-xs bg-gray-50 p-2 rounded border overflow-auto">
                    {JSON.stringify(analysisResult, null, 2)}
                  </pre>
                </div>
              )}
            </section>
          </>
        )}

        {/* Performance Trends */}
        {analysisResult && (
          <section className={cardClass}>
            <div className="flex items-center justify-between">
              <h2 className={titleClass}>
                Performance Trends {isConsolidated ? "(Consolidated)" : ""}
              </h2>
              {asOfLabel && (
                <span className="text-xs text-slate-500">As of {asOfLabel}</span>
              )}
            </div>

            <div className="mt-5 h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip
                    formatter={(v: number) => v.toLocaleString()}
                    labelFormatter={(l) => `Month: ${l}`}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="Revenue" dot={false} stroke="#3b82f6" />
                  <Line type="monotone" dataKey="Subscription" dot={false} stroke="#10b981" />
                  <Line type="monotone" dataKey="COGS" dot={false} stroke="#ef4444" />
                  <Line type="monotone" dataKey="EBITDA" dot={false} stroke="#8b5cf6" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>
        )}

        {/* KPI Summary Cards */}
        {analysisResult?.summary && (
          <section className={cardClass}>
            <div className="flex items-center justify-between">
              <h2 className={titleClass}>
                KPI Summary {isConsolidated ? "(Consolidated)" : ""}
              </h2>
              {asOfLabel && (
                <span className="text-xs text-slate-500">As of {asOfLabel}</span>
              )}
            </div>

            <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-sky-50 rounded-lg border border-sky-100">
                <h4 className="text-sm font-medium text-sky-700">Latest MRR</h4>
                <p className="text-2xl font-bold text-sky-900">
                  $
                  {fmt(
                    analysisResult.summary.subscriptionByMonth?.[
                      analysisResult.summary.subscriptionByMonth.length - 1
                    ] || 0
                  )}
                </p>
                <p className="text-xs text-sky-600">Most recent month</p>
              </div>

              <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-100">
                <h4 className="text-sm font-medium text-emerald-700">
                  Latest EBITDA
                </h4>
                <p className="text-2xl font-bold text-emerald-900">
                  $
                  {fmt(
                    analysisResult.summary.ebitdaByMonth?.[
                      analysisResult.summary.ebitdaByMonth.length - 1
                    ] || 0
                  )}
                </p>
                <p className="text-xs text-emerald-600">Most recent month</p>
              </div>

              <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-100">
                <h4 className="text-sm font-medium text-indigo-700">Data Period</h4>
                <p className="text-lg font-bold text-indigo-900">
                  {analysisResult.summary.months?.length || 0} months
                </p>
                <p className="text-xs text-indigo-600">
                  {analysisResult.summary.months?.[0] || "-"} to{" "}
                  {analysisResult.summary.months?.[
                    analysisResult.summary.months.length - 1
                  ] || "-"}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* AI Insights */}
        <section className={cardClass}>
          <div className="flex items-center justify-between">
            <h2 className={titleClass}>AI Insights</h2>
            {insights?.version && (
              <span className="text-xs text-slate-500">{insights.version}</span>
            )}
          </div>

          {insights ? (
            <div className="mt-4 space-y-2 text-sm">
              {Array.isArray(insights.bullets) && insights.bullets.length > 0 && (
                <ul className="list-disc pl-5">
                  {insights.bullets.map((b: string, i: number) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              )}
              {Array.isArray(insights.recommendations) &&
                insights.recommendations.length > 0 && (
                  <>
                    <p className="mt-3 font-medium">Recommendations</p>
                    <ul className="list-disc pl-5">
                      {insights.recommendations.map((r: string, i: number) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </>
                )}
              {insights.note && (
                <p className="text-xs text-gray-500 mt-2">{insights.note}</p>
              )}
            </div>
          ) : (
            <p className="mt-4 text-sm text-gray-500">
              Upload and click “Run Analysis”.
            </p>
          )}
        </section>

        {/* Comparative Metrics */}
        <section className={cardClass}>
          <div className="flex items-center justify-between">
            <h2 className={titleClass}>Comparative Metrics</h2>
            <span className="text-xs text-slate-500">Sourced via FMP</span>
          </div>

          <div className="mt-5">
            <ComparativesContainer />
          </div>
        </section>
      </main>
    </div>
  );
}
